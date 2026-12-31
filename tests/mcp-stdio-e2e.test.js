import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PassThrough } from 'node:stream';
import { startStdioServer } from '../src/server.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CLI_PATH = path.resolve(__dirname, '..', 'bin', 'cli.js');

function spawnMcpClient() {
    const child = spawn(process.execPath, [CLI_PATH], { stdio: ['pipe', 'pipe', 'pipe'] });
    const stderrChunks = [];
    child.stderr.on('data', (c) => stderrChunks.push(c.toString('utf8')));
    let buf = '';
    const queue = [];
    const waiters = [];
    child.stdout.setEncoding('utf8');
    child.stdout.on('data', (chunk) => {
        buf += chunk;
        let idx;
        while ((idx = buf.indexOf('\n')) !== -1) {
            const line = buf.slice(0, idx).replace(/\r$/, '');
            buf = buf.slice(idx + 1);
            if (!line.trim()) continue;
            const parsed = JSON.parse(line);
            if (waiters.length > 0) waiters.shift()(parsed);
            else queue.push(parsed);
        }
    });
    const readNext = (timeoutMs = 5000) => (queue.length > 0
        ? Promise.resolve(queue.shift())
        : new Promise((resolve, reject) => {
            const t = setTimeout(() => reject(new Error(`Timeout waiting stdout. stderr=${stderrChunks.join('')}`)), timeoutMs);
            waiters.push((m) => { clearTimeout(t); resolve(m); });
        }));
    const sendJson = (obj) => child.stdin.write(`${JSON.stringify(obj)}\n`);
    const request = async (obj) => { sendJson(obj); return readNext(); };
    const close = () => new Promise((resolve, reject) => {
        const t = setTimeout(() => { child.kill('SIGKILL'); reject(new Error('Did not exit cleanly')); }, 5000);
        child.once('exit', (code) => { clearTimeout(t); resolve({ code, stderr: stderrChunks.join('') }); });
        child.stdin.end();
    });
    return { child, sendJson, request, readNext, close };
}

test('us-tariff-audit-mcp E2E: initialize, tools/list, estimate_us_tariff_landed_cost, audit_shipping_invoice_fees, and error handling', async () => {
    const client = spawnMcpClient();
    try {
        const init = await client.request({
            jsonrpc: '2.0',
            id: 1,
            method: 'initialize',
            params: { protocolVersion: '2025-03-26', capabilities: {}, clientInfo: { name: 'test', version: '1.0' } },
        });
        assert.equal(init.result.protocolVersion, '2025-03-26');
        assert.equal(init.result.serverInfo.name, 'crisplo-us-tariff-audit-mcp');

        client.sendJson({ jsonrpc: '2.0', method: 'notifications/initialized' });
        const ping = await client.request({ jsonrpc: '2.0', id: 0, method: 'ping' });
        assert.equal(ping.id, 0);
        assert.deepEqual(ping.result, {});

        const list = await client.request({ jsonrpc: '2.0', id: 2, method: 'tools/list' });
        assert.deepEqual(
            list.result.tools.map((t) => t.name),
            ['estimate_us_tariff_landed_cost', 'audit_shipping_invoice_fees'],
        );
        for (const tool of list.result.tools) {
            assert.equal(tool.annotations.readOnlyHint, true);
            assert.equal(tool.annotations.openWorldHint, false);
        }

        // 1. Estimate post-$800 CN parcel landed cost with retail margin impact
        const estRes = await client.request({
            jsonrpc: '2.0',
            id: 3,
            method: 'tools/call',
            params: {
                name: 'estimate_us_tariff_landed_cost',
                arguments: {
                    category: 'apparel_cotton',
                    originCountry: 'CN',
                    declaredValueUsd: 120,
                    freightUsd: 18,
                    carrier: 'ups',
                    quantity: 4,
                    retailPriceUsd: 55,
                    tariffLineCount: 5,
                },
            },
        });
        assert.equal(estRes.result.isError, false);
        const est = JSON.parse(estRes.result.content[0].text);
        assert.equal(est.status, 'estimated');
        assert.equal(est.deMinimisStatus.section321Eligible, false);
        assert.equal(est.dutyBreakdown.baseMfnDutyUsd, 19.8);
        assert.equal(est.dutyBreakdown.additionalDutyUsd, 33);
        assert.equal(est.dutyBreakdown.mpfUsd, 2.62);
        assert.equal(est.carrierBrokerageEstimate.multiLineFeeUsd, 8);
        assert.ok(est.landedCostSummary.totalLandedCostUsd > 220);
        assert.equal(est.marginImpact.retailPriceUsd, 55);
        assert.equal(est.metadata.webCalculatorUrl, 'https://crisplo.com/free-us-tariff-audit');
        assert.match(est.metadata.companionNote, /free-us-tariff-audit/);
        assert.match(est.metadata.disclaimer, /does NOT file U\.S\. Customs/i);

        // 2. Formal ocean commercial shipment triggers HMF + formal MPF minimum/cap
        const oceanRes = await client.request({
            jsonrpc: '2.0',
            id: 4,
            method: 'tools/call',
            params: {
                name: 'estimate_us_tariff_landed_cost',
                arguments: {
                    category: 'consumer_electronics',
                    originCountry: 'VN',
                    declaredValueUsd: 20000,
                    carrier: 'ocean_lcl',
                    customMfnRatePct: 0,
                    customAdditionalDutyPct: 10,
                },
            },
        });
        const ocean = JSON.parse(oceanRes.result.content[0].text);
        assert.equal(ocean.assumptions.resolvedEntryType, 'formal_commercial');
        assert.equal(ocean.dutyBreakdown.hmfUsd, 25);
        assert.equal(ocean.dutyBreakdown.mpfUsd, 69.28);

        // 3. Audit invoice fees with duplicate charge, excessive disbursement, and storage fee
        const auditRes = await client.request({
            jsonrpc: '2.0',
            id: 5,
            method: 'tools/call',
            params: {
                name: 'audit_shipping_invoice_fees',
                arguments: {
                    carrier: 'ups',
                    declaredValueUsd: 300,
                    lineItems: [
                        { description: 'Import Customs Duty', amountUsd: 60 },
                        { description: 'Disbursement Fee', amountUsd: 35 },
                        { description: 'Entry Prep Brokerage', amountUsd: 14 },
                        { description: 'Entry Prep Brokerage', amountUsd: 14 },
                        { description: 'Bonded Warehouse Storage', amountUsd: 45 },
                    ],
                },
            },
        });
        assert.equal(auditRes.result.isError, false);
        const audit = JSON.parse(auditRes.result.content[0].text);
        const codes = audit.flags.map((f) => f.code);
        assert.ok(codes.includes('DUPLICATE_CHARGE_DETECTED'));
        assert.ok(codes.includes('EXCESSIVE_DISBURSEMENT_FEE'));
        assert.ok(codes.includes('STORAGE_OR_DEMURRAGE_BILLED'));
        assert.ok(codes.includes('CARRIER_BROKERAGE_EXCEEDS_15PCT_VALUE'));

        // 4. Audit via pasted CSV text
        const csvAuditRes = await client.request({
            jsonrpc: '2.0',
            id: 6,
            method: 'tools/call',
            params: {
                name: 'audit_shipping_invoice_fees',
                arguments: {
                    carrier: 'dhl',
                    csvText: 'Description,Amount\nCustoms Duty,42.50\nAdditional Tariff Lines,25.00\nAddress Correction,19.00',
                },
            },
        });
        const csvAudit = JSON.parse(csvAuditRes.result.content[0].text);
        assert.equal(csvAudit.summary.lineItemCount, 3);
        assert.ok(csvAudit.flags.some((f) => f.code === 'HIGH_MULTI_LINE_TARIFF_FEES'));
        assert.ok(csvAudit.flags.some((f) => f.code === 'ADDRESS_CORRECTION_SURCHARGE'));

        // 5. Reject unknown parameter and unknown tool
        const badKey = await client.request({
            jsonrpc: '2.0',
            id: 7,
            method: 'tools/call',
            params: { name: 'estimate_us_tariff_landed_cost', arguments: { declaredValueUsd: 100, rogueParam: true } },
        });
        assert.equal(badKey.result.isError, true);

        const unknownTool = await client.request({
            jsonrpc: '2.0',
            id: 8,
            method: 'tools/call',
            params: { name: 'not_a_tool', arguments: {} },
        });
        assert.equal(unknownTool.error.code, -32602);

        const exit = await client.close();
        assert.equal(exit.code, 0);
        assert.equal(exit.stderr, '');
    } finally {
        if (!client.child.killed) client.child.kill();
    }
});

test('us-tariff-audit-mcp protocol hardening: oversized frame recovery & --version flag', async () => {
    const input = new PassThrough();
    const output = new PassThrough();
    let out = '';
    output.on('data', (c) => { out += c.toString('utf8'); });
    const srv = startStdioServer({ input, output, maxMessageBytes: 512 });
    input.write(`${JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'ping', params: { pad: 'a'.repeat(1024) } })}\n`);
    input.write(`${JSON.stringify({ jsonrpc: '2.0', id: 2, method: 'ping' })}\n`);
    input.end();
    await srv.closed;
    const lines = out.trim().split('\n').map((l) => JSON.parse(l));
    assert.equal(lines[0].error.code, -32600);
    assert.equal(lines[1].id, 2);

    const ver = await new Promise((resolve, reject) => {
        const proc = spawn(process.execPath, [CLI_PATH, '--version'], { stdio: ['ignore', 'pipe', 'pipe'] });
        let s = '';
        proc.stdout.on('data', (d) => { s += d.toString('utf8'); });
        proc.once('exit', (code) => (code === 0 ? resolve(s.trim()) : reject(new Error(`exit ${code}`))));
    });
    assert.equal(ver, '1.0.1');
});

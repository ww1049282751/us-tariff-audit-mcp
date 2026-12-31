#!/usr/bin/env node
import { startStdioServer } from '../src/server.js';
import { SERVER_NAME, SERVER_VERSION, WEB_TOOL_URL } from '../src/tools.js';

function printHelp() {
    process.stdout.write(
        `${SERVER_NAME} v${SERVER_VERSION}\n\n`
        + 'Zero-dependency local MCP server (stdio JSON-RPC 2.0) for U.S. post-de-minimis tariff & DDP landed cost auditing:\n'
        + '  1. estimate_us_tariff_landed_cost  — Estimate MFN + additional tariffs, MPF/HMF, carrier brokerage & unit DDP landed cost\n'
        + '  2. audit_shipping_invoice_fees     — Audit carrier customs invoices for duplicate charges & excessive disbursement fees\n\n'
        + 'Usage:\n'
        + '  npx -y github:ww1049282751/us-tariff-audit-mcp\n\n'
        + 'Options:\n'
        + '  -v, --version   Print server version and exit\n'
        + '  -h, --help      Print this help message and exit\n\n'
        + `Free Web Calculator & Pro Batch Audit (browser-local, zero upload): ${WEB_TOOL_URL}\n`,
    );
}

const args = process.argv.slice(2);
if (args.includes('-h') || args.includes('--help')) {
    printHelp();
    process.exit(0);
}
if (args.includes('-v') || args.includes('--version')) {
    process.stdout.write(`${SERVER_VERSION}\n`);
    process.exit(0);
}

startStdioServer();

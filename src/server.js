import {
    SERVER_NAME,
    SERVER_VERSION,
    TOOL_DEFINITIONS,
    executeToolCall,
} from './tools.js';

export const SUPPORTED_PROTOCOL_VERSIONS = Object.freeze([
    '2025-06-18',
    '2025-03-26',
    '2024-11-05',
]);

export const MAX_JSONRPC_MESSAGE_BYTES = 4 * 1024 * 1024;
export const DEFAULT_MAX_PENDING_LINES = 64;
const BACKPRESSURE_PAUSE_HIGH_WATER = 16;

const SERVER_INSTRUCTIONS =
    'Deterministic, zero-dependency local U.S. post-de-minimis ($800 suspension) tariff, DDP landed cost, and carrier brokerage invoice audit MCP server. '
    + 'Runs 100% locally with zero network requests. Informational estimation only—not a CBP customs filing or legal/tax advice. '
    + 'For a free browser-local visual calculator or Pro multi-file CSV invoice batch audits (zero upload), see https://crisplo.com/free-us-tariff-audit.';

function hasRequestId(msg) {
    return Object.prototype.hasOwnProperty.call(msg, 'id') && msg.id !== undefined;
}

function isValidRequestId(id) {
    return typeof id === 'string' || (typeof id === 'number' && Number.isFinite(id));
}

function makeErrorResponse(id, code, message, data = undefined) {
    const error = { code, message };
    if (data !== undefined) error.data = data;
    return {
        jsonrpc: '2.0',
        id: isValidRequestId(id) ? id : null,
        error,
    };
}

function makeSuccessResponse(id, result) {
    return { jsonrpc: '2.0', id, result };
}

function negotiateProtocolVersion(clientVersion) {
    if (typeof clientVersion === 'string' && SUPPORTED_PROTOCOL_VERSIONS.includes(clientVersion)) {
        return clientVersion;
    }
    return SUPPORTED_PROTOCOL_VERSIONS[0];
}

function clampFiniteInt(raw, fallback, min, max) {
    const num = Number(raw);
    if (!Number.isFinite(num)) return fallback;
    return Math.min(Math.max(min, Math.trunc(num)), max);
}

export async function handleJsonRpcMessage(message) {
    if (!message || typeof message !== 'object' || Array.isArray(message)) {
        return makeErrorResponse(null, -32600, 'Invalid Request: expected a single JSON-RPC 2.0 object.');
    }

    const isRequest = hasRequestId(message);
    const id = isRequest ? message.id : undefined;

    if (isRequest && !isValidRequestId(id)) {
        return makeErrorResponse(null, -32600, 'Invalid Request: MCP request "id" must be a string or finite number (not null).');
    }

    if (message.jsonrpc !== '2.0' || typeof message.method !== 'string' || message.method.length === 0) {
        return makeErrorResponse(
            isRequest ? id : null,
            -32600,
            'Invalid Request: missing valid "jsonrpc": "2.0" or non-empty string "method".',
        );
    }

    const { method, params } = message;
    if (!isRequest) return null;

    switch (method) {
        case 'initialize': {
            if (params !== undefined && (typeof params !== 'object' || params === null || Array.isArray(params))) {
                return makeErrorResponse(id, -32602, 'Invalid params: "initialize" params must be an object.');
            }
            const protocolVersion = negotiateProtocolVersion(params?.protocolVersion);
            return makeSuccessResponse(id, {
                protocolVersion,
                capabilities: { tools: { listChanged: false } },
                serverInfo: {
                    name: SERVER_NAME,
                    version: SERVER_VERSION,
                    title: 'Crisplo U.S. Tariff & DDP Landed Cost Audit MCP',
                },
                instructions: SERVER_INSTRUCTIONS,
            });
        }

        case 'ping':
            return makeSuccessResponse(id, {});

        case 'tools/list':
            return makeSuccessResponse(id, { tools: TOOL_DEFINITIONS });

        case 'tools/call': {
            if (!params || typeof params !== 'object' || Array.isArray(params)) {
                return makeErrorResponse(id, -32602, 'Invalid params: "tools/call" requires an object with "name".');
            }
            if (typeof params.name !== 'string' || !params.name.trim()) {
                return makeErrorResponse(id, -32602, 'Invalid params: missing tool "name".');
            }
            if (
                params.arguments !== undefined
                && (typeof params.arguments !== 'object' || params.arguments === null || Array.isArray(params.arguments))
            ) {
                return makeErrorResponse(id, -32602, 'Invalid params: "arguments" must be an object.');
            }
            try {
                const toolResult = await executeToolCall(params.name.trim(), params.arguments ?? {});
                return makeSuccessResponse(id, toolResult);
            } catch (err) {
                if (typeof err?.message === 'string' && err.message.startsWith('UNKNOWN_TOOL:')) {
                    return makeErrorResponse(id, -32602, `Unknown tool: ${params.name.trim()}`);
                }
                return makeErrorResponse(id, -32603, `Internal tool execution error: ${err?.message || 'unknown error'}`);
            }
        }

        default:
            return makeErrorResponse(id, -32601, `Method not found: ${method}`);
    }
}

export function startStdioServer(options = {}) {
    const input = options.input || process.stdin;
    const output = options.output || process.stdout;
    const stderr = options.stderr || process.stderr;
    const maxMessageBytes = clampFiniteInt(options.maxMessageBytes, MAX_JSONRPC_MESSAGE_BYTES, 256, 16 * 1024 * 1024);
    const maxPendingLines = clampFiniteInt(options.maxPendingLines, DEFAULT_MAX_PENDING_LINES, 4, 1024);
    const pauseHighWater = Math.min(BACKPRESSURE_PAUSE_HIGH_WATER, maxPendingLines);

    let buffer = Buffer.alloc(0);
    let discardingOversizedLine = false;
    let outputBroken = false;
    let inputEnded = false;
    let inputPaused = false;
    let pumping = false;
    let finished = false;
    const pendingEntries = [];
    const idleWaiters = [];

    const resolveIdleWaiters = () => {
        while (idleWaiters.length > 0) idleWaiters.shift()();
    };

    const writeResponseAsync = (responseObj) => new Promise((resolve) => {
        if (!responseObj || outputBroken || output.destroyed || output.writableEnded) {
            resolve();
            return;
        }
        const serialized = `${JSON.stringify(responseObj)}\n`;
        let settled = false;
        const done = () => {
            if (settled) return;
            settled = true;
            output.off('drain', done);
            resolve();
        };
        try {
            const ok = output.write(serialized, 'utf8', (err) => {
                if (err) {
                    if (err.code === 'EPIPE') outputBroken = true;
                    else stderr?.write?.(`[${SERVER_NAME}] stdout write error: ${err.message}\n`);
                }
                done();
            });
            if (!ok && !output.destroyed && !output.writableEnded) output.once('drain', done);
        } catch (err) {
            if (err?.code === 'EPIPE') outputBroken = true;
            else stderr?.write?.(`[${SERVER_NAME}] stdout write error: ${err.message}\n`);
            done();
        }
    });

    const onOutputError = (err) => {
        if (err?.code === 'EPIPE') outputBroken = true;
        else stderr?.write?.(`[${SERVER_NAME}] output stream error: ${err.message}\n`);
    };
    output.on('error', onOutputError);

    const pumpQueue = async () => {
        if (pumping) return;
        pumping = true;
        try {
            while (pendingEntries.length > 0) {
                const entry = pendingEntries.shift();
                if (inputPaused && !inputEnded && pendingEntries.length <= Math.floor(pauseHighWater / 2)) {
                    inputPaused = false;
                    input.resume?.();
                }
                if (entry.kind === 'error') {
                    await writeResponseAsync(entry.response);
                    continue;
                }
                let parsed;
                try {
                    parsed = JSON.parse(entry.text);
                } catch {
                    await writeResponseAsync(makeErrorResponse(null, -32700, 'Parse error: malformed JSON payload.'));
                    continue;
                }
                const response = await handleJsonRpcMessage(parsed);
                await writeResponseAsync(response);
            }
        } catch (err) {
            stderr?.write?.(`[${SERVER_NAME}] unexpected dispatch error: ${err?.message}\n`);
        } finally {
            pumping = false;
            if (pendingEntries.length > 0) void pumpQueue();
            else resolveIdleWaiters();
        }
    };

    const enqueueEntry = (entry) => {
        if (pendingEntries.length >= maxPendingLines) {
            if (entry.kind === 'line') {
                let reqId = null;
                try {
                    const quick = JSON.parse(entry.text);
                    if (quick && typeof quick === 'object' && isValidRequestId(quick.id)) reqId = quick.id;
                } catch {
                    // ignore
                }
                void writeResponseAsync(
                    makeErrorResponse(reqId, -32000, `Server overloaded: pending stdin queue reached cap (${maxPendingLines}).`),
                );
            }
            return;
        }
        pendingEntries.push(entry);
        if (!inputPaused && !inputEnded && pendingEntries.length >= pauseHighWater) {
            inputPaused = true;
            input.pause?.();
        }
        void pumpQueue();
    };

    const enqueueLineBuffer = (rawLineBuf) => {
        let lineBuf = rawLineBuf;
        if (lineBuf.length > 0 && lineBuf[lineBuf.length - 1] === 0x0d) {
            lineBuf = lineBuf.subarray(0, lineBuf.length - 1);
        }
        const trimmed = lineBuf.toString('utf8').trim();
        if (!trimmed) return;
        enqueueEntry({ kind: 'line', text: trimmed });
    };

    const enqueueOversizedError = () => {
        enqueueEntry({
            kind: 'error',
            response: makeErrorResponse(null, -32600, `Invalid Request: JSON-RPC message exceeds ${maxMessageBytes} bytes limit.`),
        });
    };

    const onData = (chunk) => {
        const incoming = Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk), 'utf8');
        let start = 0;
        while (start < incoming.length) {
            const nlIdx = incoming.indexOf(0x0a, start);
            if (discardingOversizedLine) {
                if (nlIdx === -1) return;
                discardingOversizedLine = false;
                start = nlIdx + 1;
                continue;
            }
            if (nlIdx === -1) {
                const tail = incoming.subarray(start);
                if (buffer.length + tail.length > maxMessageBytes) {
                    buffer = Buffer.alloc(0);
                    discardingOversizedLine = true;
                    enqueueOversizedError();
                    return;
                }
                buffer = buffer.length === 0 ? Buffer.from(tail) : Buffer.concat([buffer, tail]);
                return;
            }
            const segment = incoming.subarray(start, nlIdx);
            if (buffer.length + segment.length > maxMessageBytes) {
                buffer = Buffer.alloc(0);
                enqueueOversizedError();
            } else {
                const fullLine = buffer.length === 0 ? segment : Buffer.concat([buffer, segment]);
                buffer = Buffer.alloc(0);
                enqueueLineBuffer(fullLine);
            }
            start = nlIdx + 1;
        }
    };

    const flush = () => (!pumping && pendingEntries.length === 0
        ? Promise.resolve()
        : new Promise((resolve) => idleWaiters.push(resolve)));

    const closed = new Promise((resolve) => {
        const finish = async () => {
            if (finished) return;
            finished = true;
            inputEnded = true;
            if (!discardingOversizedLine && buffer.length > 0) {
                const remaining = buffer;
                buffer = Buffer.alloc(0);
                enqueueLineBuffer(remaining);
            }
            await flush();
            input.off('data', onData);
            output.off('error', onOutputError);
            resolve();
        };
        input.once('end', finish);
        input.once('close', finish);
    });

    input.on('data', onData);
    input.resume?.();

    return { closed, flush };
}

import {
    estimateUsTariffLandedCost,
    auditShippingInvoiceFees,
    CATEGORY_PROFILES,
    ORIGIN_PROFILES,
    CARRIER_PROFILES,
} from './tariff-engine.js';

export const SERVER_NAME = 'crisplo-us-tariff-audit-mcp';
export const SERVER_VERSION = '1.0.1';

export const WEB_TOOL_URL = 'https://crisplo.com/free-us-tariff-audit';

export const LEGAL_DISCLAIMER =
    'Informational landed-cost and carrier-fee estimation aid only. This tool does NOT file U.S. Customs (CBP) entries, '
    + 'guarantee HTSUS classification or duty rates, or provide legal, customs-brokerage, or tax advice. '
    + 'Tariff schedules (MFN, Section 301, reciprocal/IEEPA duties, MPF/HMF, and carrier brokerage schedules) change frequently—'
    + 'always confirm binding rulings and final duties with a licensed U.S. customs broker or CBP.';

const COMMON_METADATA = Object.freeze({
    server: SERVER_NAME,
    version: SERVER_VERSION,
    executionMode: 'local_zero_cost_deterministic',
    externalNetworkCalls: 0,
    webCalculatorUrl: WEB_TOOL_URL,
    companionNote: `Free browser-local visual audit & Pro batch CSV exports (zero upload): ${WEB_TOOL_URL}`,
    disclaimer: LEGAL_DISCLAIMER,
});

export const TOOL_DEFINITIONS = Object.freeze([
    {
        name: 'estimate_us_tariff_landed_cost',
        title: 'Estimate U.S. Post-De-Minimis Tariff & DDP Landed Cost',
        description:
            'Estimates U.S. import duties, Merchandise Processing Fee (MPF), Harbor Maintenance Fee (HMF), carrier customs brokerage/disbursement surcharges, '
            + 'and DDP landed cost per unit after the $800 Section 321 de minimis suspension. Runs 100% locally with zero network requests. '
            + 'Informational planning aid only—not a customs filing or binding HTS classification.',
        inputSchema: {
            type: 'object',
            additionalProperties: false,
            required: ['declaredValueUsd'],
            properties: {
                category: {
                    type: 'string',
                    description: `Product category preset (${Object.keys(CATEGORY_PROFILES).join(', ')}). Defaults to "general_merchandise".`,
                },
                originCountry: {
                    type: 'string',
                    description: `ISO-2 country of origin (${Object.keys(ORIGIN_PROFILES).join(', ')}). Defaults to "CN".`,
                },
                declaredValueUsd: {
                    type: 'number',
                    minimum: 0,
                    maximum: 10000000,
                    description: 'Total customs declared merchandise value in USD (FOB / transaction value).',
                },
                freightUsd: {
                    type: 'number',
                    minimum: 0,
                    maximum: 1000000,
                    description: 'International shipping / freight cost in USD (default: 0).',
                },
                insuranceUsd: {
                    type: 'number',
                    minimum: 0,
                    maximum: 1000000,
                    description: 'Transit insurance cost in USD (default: 0).',
                },
                carrier: {
                    type: 'string',
                    enum: Object.keys(CARRIER_PROFILES),
                    description: 'Carrier or fulfillment channel used for entry brokerage estimation (default: "ups").',
                },
                entryType: {
                    type: 'string',
                    enum: ['auto', 'informal_parcel', 'formal_commercial'],
                    description: 'Customs entry mode: "auto" selects informal_parcel for <= $2,500 and formal_commercial above $2,500.',
                },
                quantity: {
                    type: 'integer',
                    minimum: 1,
                    maximum: 10000000,
                    description: 'Number of sellable units in the shipment for per-unit landed cost calculation (default: 1).',
                },
                retailPriceUsd: {
                    type: 'number',
                    minimum: 0.01,
                    maximum: 1000000,
                    description: 'Optional per-unit retail selling price in USD to estimate DDP gross margin impact.',
                },
                customMfnRatePct: {
                    type: 'number',
                    minimum: 0,
                    maximum: 200,
                    description: 'Optional exact base MFN duty percentage override (e.g., 16.5 for 16.5%).',
                },
                customAdditionalDutyPct: {
                    type: 'number',
                    minimum: 0,
                    maximum: 300,
                    description: 'Optional exact additional tariff percentage override (Section 301 / reciprocal / IEEPA).',
                },
                tariffLineCount: {
                    type: 'integer',
                    minimum: 1,
                    maximum: 500,
                    description: 'Number of distinct HTS lines in the shipment to estimate carrier multi-line fees (default: 1).',
                },
            },
        },
        annotations: {
            readOnlyHint: true,
            destructiveHint: false,
            idempotentHint: true,
            openWorldHint: false,
        },
    },
    {
        name: 'audit_shipping_invoice_fees',
        title: 'Audit Carrier Customs & Brokerage Invoice Fees',
        description:
            'Audits UPS, FedEx, DHL, USPS, or freight forwarder customs/brokerage invoice line items (structured array or pasted CSV text) '
            + 'to categorize duties vs. carrier surcharges, flag duplicate charges, excessive disbursement/advancement fees, multi-line surcharges, '
            + 'storage/demurrage, and generate a line-by-line verification checklist. 100% local, zero network requests.',
        inputSchema: {
            type: 'object',
            additionalProperties: false,
            properties: {
                carrier: {
                    type: 'string',
                    enum: ['ups', 'fedex', 'dhl', 'usps', 'other'],
                    description: 'Carrier or broker that issued the invoice (default: "ups").',
                },
                declaredValueUsd: {
                    type: 'number',
                    minimum: 0,
                    maximum: 10000000,
                    description: 'Optional shipment declared merchandise value in USD for fee-to-value ratio checks.',
                },
                dutyBilledUsd: {
                    type: 'number',
                    minimum: 0,
                    maximum: 10000000,
                    description: 'Optional explicit customs duty billed on the invoice (auto-summed from duty lines if omitted).',
                },
                lineItems: {
                    type: 'array',
                    maxItems: 200,
                    description: 'Structured invoice lines ({ description, amountUsd, quantity? }). Provide lineItems or csvText.',
                    items: {
                        type: 'object',
                        additionalProperties: false,
                        required: ['description', 'amountUsd'],
                        properties: {
                            description: { type: 'string', minLength: 1, maxLength: 300 },
                            amountUsd: { type: 'number', minimum: -1000000, maximum: 10000000 },
                            quantity: { type: 'integer', minimum: 1, maximum: 100000 },
                        },
                    },
                },
                csvText: {
                    type: 'string',
                    maxLength: 262144,
                    description: 'Optional raw CSV text with description and amount columns (e.g., "Description,Amount").',
                },
            },
        },
        annotations: {
            readOnlyHint: true,
            destructiveHint: false,
            idempotentHint: true,
            openWorldHint: false,
        },
    },
]);

function makeToolResult(payload, isError = false) {
    return {
        content: [
            {
                type: 'text',
                text: JSON.stringify(payload, null, 2),
            },
        ],
        isError,
    };
}

function rejectInvalid(message) {
    return makeToolResult(
        {
            status: 'invalid_input',
            errorCode: 'INVALID_INPUT',
            message,
            metadata: COMMON_METADATA,
        },
        true,
    );
}

function isPlainObject(value) {
    return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

const ESTIMATE_ALLOWED_KEYS = new Set([
    'category',
    'originCountry',
    'declaredValueUsd',
    'freightUsd',
    'insuranceUsd',
    'carrier',
    'entryType',
    'quantity',
    'retailPriceUsd',
    'customMfnRatePct',
    'customAdditionalDutyPct',
    'tariffLineCount',
]);

const AUDIT_ALLOWED_KEYS = new Set([
    'carrier',
    'declaredValueUsd',
    'dutyBilledUsd',
    'lineItems',
    'csvText',
]);

export async function executeToolCall(toolName, rawArgs = {}) {
    if (rawArgs !== undefined && !isPlainObject(rawArgs)) {
        return rejectInvalid('Tool arguments must be a JSON object.');
    }
    const args = rawArgs ?? {};

    if (toolName === 'estimate_us_tariff_landed_cost') {
        for (const key of Object.keys(args)) {
            if (!ESTIMATE_ALLOWED_KEYS.has(key)) {
                return rejectInvalid(`Unknown argument "${key}" for estimate_us_tariff_landed_cost.`);
            }
        }
        try {
            const result = estimateUsTariffLandedCost(args);
            return makeToolResult({ ...result, metadata: COMMON_METADATA }, false);
        } catch (err) {
            return rejectInvalid(err?.message || 'Invalid tariff estimation input.');
        }
    }

    if (toolName === 'audit_shipping_invoice_fees') {
        for (const key of Object.keys(args)) {
            if (!AUDIT_ALLOWED_KEYS.has(key)) {
                return rejectInvalid(`Unknown argument "${key}" for audit_shipping_invoice_fees.`);
            }
        }
        try {
            const result = auditShippingInvoiceFees(args);
            return makeToolResult({ ...result, metadata: COMMON_METADATA }, false);
        } catch (err) {
            return rejectInvalid(err?.message || 'Invalid invoice audit input.');
        }
    }

    throw new Error(`UNKNOWN_TOOL:${toolName}`);
}

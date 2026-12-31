# us-tariff-audit-mcp (`@crisplo/us-tariff-audit-mcp`)

[![MCP stdio](https://img.shields.io/badge/MCP-stdio%20JSON--RPC%202.0-111827)](https://modelcontextprotocol.io)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-0%20Runtime-059669)](#security-and-privacy)
[![Node.js >= 20](https://img.shields.io/badge/Node.js-%3E%3D20-339933)](https://nodejs.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Zero-dependency local **Model Context Protocol (MCP)** server (`stdio` JSON-RPC 2.0) for **post-`$800` de minimis (Section 321 suspension) U.S. import tariff estimation, DDP landed cost modeling, and carrier customs brokerage invoice auditing**.

Runs **100% locally** on Node.js 20+ with zero external network calls, zero third-party npm packages, and zero API keys.

---

## 10-Second Quick Start

Verify the server in one line (zero global install, zero API key):

```bash
npx -y github:ww1049282751/us-tariff-audit-mcp --version
```

### Claude Desktop (`claude_desktop_config.json`) & Antigravity (`mcp_config.json`)

```json
{
  "mcpServers": {
    "us-tariff-audit-mcp": {
      "command": "npx",
      "args": ["-y", "github:ww1049282751/us-tariff-audit-mcp"]
    }
  }
}
```

### Cursor (`.cursor/mcp.json`)

```json
{
  "mcpServers": {
    "us-tariff-audit-mcp": {
      "command": "npx",
      "args": ["-y", "github:ww1049282751/us-tariff-audit-mcp"]
    }
  }
}
```

### VS Code (`.vscode/mcp.json`)

```json
{
  "servers": {
    "us-tariff-audit-mcp": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "github:ww1049282751/us-tariff-audit-mcp"]
    }
  }
}
```

---

## Tools & Example I/O

Both tools are read-only (`readOnlyHint: true`, `destructiveHint: false`, `idempotentHint: true`, `openWorldHint: false`) and perform zero outbound network requests.

### 1. `estimate_us_tariff_landed_cost`

Estimates 2026–2027 U.S. import duties (base MFN + Section 301 / reciprocal reference bands or custom overrides), CBP **Merchandise Processing Fee (MPF)**, **Harbor Maintenance Fee (HMF)** for ocean LCL, carrier entry brokerage / disbursement / multi-line HTS fees, per-unit DDP landed cost, and optional retail gross margin compression.

**Input**

```json
{
  "category": "apparel_cotton",
  "originCountry": "CN",
  "declaredValueUsd": 120,
  "freightUsd": 18,
  "carrier": "ups",
  "quantity": 4,
  "retailPriceUsd": 55,
  "tariffLineCount": 5
}
```

**Output (abridged)**

```json
{
  "status": "estimated",
  "deMinimisStatus": {
    "section321Eligible": false,
    "historicalThresholdUsd": 800
  },
  "dutyBreakdown": {
    "declaredValueUsd": 120,
    "mfnRatePct": 16.5,
    "baseMfnDutyUsd": 19.8,
    "additionalDutyPct": 27.5,
    "additionalDutyUsd": 33,
    "totalCustomsDutyUsd": 52.8,
    "mpfUsd": 2.62,
    "hmfUsd": 0,
    "totalGovernmentChargesUsd": 55.42
  },
  "carrierBrokerageEstimate": {
    "entryBrokerageFeeUsd": 14,
    "disbursementFeeUsd": 14,
    "multiLineFeeUsd": 8,
    "totalCarrierBrokerageUsd": 36
  },
  "landedCostSummary": {
    "totalLandedCostUsd": 229.42,
    "unitLandedCostUsd": 57.36,
    "effectiveDutyAndFeePct": 76.18
  }
}
```

### 2. `audit_shipping_invoice_fees`

Audits UPS, FedEx, DHL, USPS, or broker customs invoice line items (structured JSON array or raw pasted CSV) to separate actual government duties from carrier surcharges and flag:
- Duplicate positive charges (`DUPLICATE_CHARGE_DETECTED`)
- Excessive disbursement / advancement fees (`EXCESSIVE_DISBURSEMENT_FEE`)
- High multi-line HTS fees (`HIGH_MULTI_LINE_TARIFF_FEES`)
- Bonded warehouse storage / demurrage (`STORAGE_OR_DEMURRAGE_BILLED`)
- Address correction surcharges (`ADDRESS_CORRECTION_SURCHARGE`)
- Carrier brokerage surcharges exceeding 15% of declared value (`CARRIER_BROKERAGE_EXCEEDS_15PCT_VALUE`)

**Input**

```json
{
  "carrier": "ups",
  "declaredValueUsd": 300,
  "csvText": "Description,Amount\nImport Customs Duty,60.00\nDisbursement Fee,35.00\nEntry Prep Brokerage,14.00\nEntry Prep Brokerage,14.00"
}
```

---

## Security and Privacy

- **Zero Runtime Dependencies**: Pure Node.js 20+ ESM (`dependencies: {}`).
- **Zero Outbound Network Calls**: Your unit costs, retail margins, and carrier invoices stay 100% local on your machine.
- **Hardened Stdio Protocol**: Bounded JSON-RPC frame cap (4 MiB), stdin backpressure queue, UTF-8 multibyte safe buffering, and non-root Alpine `Dockerfile`.

---

## Free Browser Calculator & Pro Batch Audit Tool

Prefer a visual interactive landed-cost calculator or multi-file CSV carrier invoice audit in the browser without installing Node.js?

- **Crisplo Free U.S. Tariff & DDP Landed Cost Audit** (browser-local, zero upload; optional Pro batch export pack): https://crisplo.com/free-us-tariff-audit

---

## Development & Verification

```bash
npm run check:syntax
npm test
```

## Legal & Customs Disclaimer

This server provides deterministic landed-cost and carrier-fee estimation aids for informational planning purposes only. It does **not** file U.S. Customs (CBP) entries, guarantee 10-digit HTSUS classification or final duty liability, or constitute legal, customs-brokerage, or tax advice. Tariff proclamations and carrier brokerage schedules change frequently—always verify binding rulings and final duties with a licensed U.S. customs broker or CBP.

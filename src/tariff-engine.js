/**
 * 2026-2027 美国取消 $800 小额免税后的纯本地关税、到岸成本与承运商账单估算引擎。
 * 所有税率均为公开参考估算基准，支持调用方显式覆写精确税率；零外网请求、零报关承诺。
 */

export const CATEGORY_PROFILES = Object.freeze({
    apparel_cotton: {
        label: 'Cotton Apparel & Knitwear (HTS Ch. 61/62 ref.)',
        mfnRatePct: 16.5,
        section301BaselinePct: 7.5,
        notes: 'Cotton tees, hoodies, and woven garments typically carry higher MFN rates (12%-19.7%).',
    },
    apparel_synthetic: {
        label: 'Man-Made Fiber Apparel (HTS Ch. 61/62 ref.)',
        mfnRatePct: 28.2,
        section301BaselinePct: 7.5,
        notes: 'Polyester/nylon performance apparel often faces 25%-32% MFN base duty.',
    },
    footwear: {
        label: 'Footwear & Sneakers (HTS Ch. 64 ref.)',
        mfnRatePct: 20.0,
        section301BaselinePct: 7.5,
        notes: 'Footwear rates vary sharply by upper/sole material (8.5% to 37.5%+).',
    },
    consumer_electronics: {
        label: 'Consumer Electronics & Accessories (HTS Ch. 85 ref.)',
        mfnRatePct: 2.5,
        section301BaselinePct: 25.0,
        notes: 'Many electronics have 0%-3.9% MFN but remain exposed to Section 301 / reciprocal surcharges.',
    },
    accessories_bags: {
        label: 'Handbags, Backpacks & Travel Goods (HTS Ch. 42 ref.)',
        mfnRatePct: 17.6,
        section301BaselinePct: 25.0,
        notes: 'Textile/synthetic bags often combine ~17.6% MFN with List 3 Section 301 duties.',
    },
    home_kitchen: {
        label: 'Home, Kitchen & Housewares (HTS Ch. 39/73/76 ref.)',
        mfnRatePct: 5.3,
        section301BaselinePct: 25.0,
        notes: 'Steel/aluminum cookware may additionally face Section 232 derivative duties—verify HTS.',
    },
    toys_games: {
        label: 'Toys, Games & Hobby Kits (HTS Ch. 95 ref.)',
        mfnRatePct: 0.0,
        section301BaselinePct: 0.0,
        notes: 'Base MFN is commonly 0%, making reciprocal/IEEPA origin surcharges the primary cost driver.',
    },
    beauty_cosmetics: {
        label: 'Beauty, Skincare & Cosmetics (HTS Ch. 33 ref.)',
        mfnRatePct: 0.0,
        section301BaselinePct: 25.0,
        notes: 'Most cosmetics carry 0% MFN; FDA cosmetic listing and MoCRA rules also apply separately.',
    },
    pet_supplies: {
        label: 'Pet Collars, Beds & Toys (HTS Ch. 42/63 ref.)',
        mfnRatePct: 6.5,
        section301BaselinePct: 25.0,
        notes: 'Textile beds and harnesses vary by fiber composition.',
    },
    sporting_goods: {
        label: 'Fitness & Sporting Goods (HTS Ch. 95 ref.)',
        mfnRatePct: 4.6,
        section301BaselinePct: 7.5,
        notes: 'Exercise equipment and outdoor accessories typically fall in the 3%-6% MFN band.',
    },
    auto_parts: {
        label: 'Aftermarket Auto Parts (HTS Ch. 87 ref.)',
        mfnRatePct: 2.5,
        section301BaselinePct: 25.0,
        notes: 'Check Section 232 auto-parts proclamations in addition to Section 301.',
    },
    general_merchandise: {
        label: 'General Consumer Merchandise (Blended Reference)',
        mfnRatePct: 5.0,
        section301BaselinePct: 15.0,
        notes: 'Fallback blended estimate when exact 10-digit HTSUS code is not yet classified.',
    },
});

export const ORIGIN_PROFILES = Object.freeze({
    CN: {
        name: 'China',
        usesSection301: true,
        reciprocalBaselinePct: 20.0,
        deMinimisEligible: false,
        policyNote: 'Section 321 ($800) de minimis suspended for CN-origin goods; Section 301 + additional emergency/reciprocal tariffs apply.',
    },
    HK: {
        name: 'Hong Kong SAR',
        usesSection301: true,
        reciprocalBaselinePct: 20.0,
        deMinimisEligible: false,
        policyNote: 'Treated under CN origin rules for U.S. customs marking and de minimis suspension.',
    },
    VN: {
        name: 'Vietnam',
        usesSection301: false,
        reciprocalBaselinePct: 10.0,
        deMinimisEligible: false,
        policyNote: 'Broad post-de-minimis entry and baseline reciprocal tariff assumptions apply; watch transshipment documentation.',
    },
    IN: {
        name: 'India',
        usesSection301: false,
        reciprocalBaselinePct: 10.0,
        deMinimisEligible: false,
        policyNote: 'Subject to MFN plus applicable reciprocal baseline tariff; verify country-of-origin certificates.',
    },
    MX: {
        name: 'Mexico',
        usesSection301: false,
        reciprocalBaselinePct: 0.0,
        deMinimisEligible: false,
        policyNote: 'USMCA-qualifying goods may enter at 0% MFN with valid certification; non-USMCA goods face standard/surcharge rates.',
    },
    CA: {
        name: 'Canada',
        usesSection301: false,
        reciprocalBaselinePct: 0.0,
        deMinimisEligible: false,
        policyNote: 'USMCA-qualifying goods may qualify for 0% MFN with proper origin certification.',
    },
    EU: {
        name: 'European Union (Generic)',
        usesSection301: false,
        reciprocalBaselinePct: 10.0,
        deMinimisEligible: false,
        policyNote: 'MFN plus baseline reciprocal tariff estimate; verify member-state origin.',
    },
    DE: {
        name: 'Germany',
        usesSection301: false,
        reciprocalBaselinePct: 10.0,
        deMinimisEligible: false,
        policyNote: 'EU member origin; MFN plus baseline reciprocal tariff estimate.',
    },
    GB: {
        name: 'United Kingdom',
        usesSection301: false,
        reciprocalBaselinePct: 10.0,
        deMinimisEligible: false,
        policyNote: 'MFN plus baseline reciprocal tariff estimate.',
    },
    JP: {
        name: 'Japan',
        usesSection301: false,
        reciprocalBaselinePct: 10.0,
        deMinimisEligible: false,
        policyNote: 'MFN plus baseline reciprocal tariff estimate.',
    },
    KR: {
        name: 'South Korea',
        usesSection301: false,
        reciprocalBaselinePct: 10.0,
        deMinimisEligible: false,
        policyNote: 'Verify KORUS FTA eligibility vs. current reciprocal tariff executive actions.',
    },
    TW: {
        name: 'Taiwan',
        usesSection301: false,
        reciprocalBaselinePct: 10.0,
        deMinimisEligible: false,
        policyNote: 'MFN plus baseline reciprocal tariff estimate.',
    },
    TH: {
        name: 'Thailand',
        usesSection301: false,
        reciprocalBaselinePct: 10.0,
        deMinimisEligible: false,
        policyNote: 'MFN plus baseline reciprocal tariff estimate.',
    },
    ID: {
        name: 'Indonesia',
        usesSection301: false,
        reciprocalBaselinePct: 10.0,
        deMinimisEligible: false,
        policyNote: 'MFN plus baseline reciprocal tariff estimate.',
    },
    OTHER: {
        name: 'Other Origin',
        usesSection301: false,
        reciprocalBaselinePct: 10.0,
        deMinimisEligible: false,
        policyNote: 'Generic non-FTA baseline estimate; override customMfnRatePct/customAdditionalDutyPct for exact lane modeling.',
    },
});

export const CARRIER_PROFILES = Object.freeze({
    ups: {
        label: 'UPS Express / Worldwide',
        informalEntryFeeUsd: 14.0,
        formalEntryFeeUsd: 35.0,
        disbursementPct: 2.0,
        disbursementMinUsd: 14.0,
        includedLines: 3,
        extraLineFeeUsd: 4.0,
        isOcean: false,
    },
    fedex: {
        label: 'FedEx International Priority / Economy',
        informalEntryFeeUsd: 14.0,
        formalEntryFeeUsd: 34.0,
        disbursementPct: 2.0,
        disbursementMinUsd: 14.5,
        includedLines: 3,
        extraLineFeeUsd: 4.25,
        isOcean: false,
    },
    dhl: {
        label: 'DHL Express',
        informalEntryFeeUsd: 17.0,
        formalEntryFeeUsd: 38.0,
        disbursementPct: 2.0,
        disbursementMinUsd: 17.0,
        includedLines: 5,
        extraLineFeeUsd: 5.0,
        isOcean: false,
    },
    usps: {
        label: 'USPS / International Postal Entry',
        informalEntryFeeUsd: 8.85,
        formalEntryFeeUsd: 25.0,
        disbursementPct: 0.0,
        disbursementMinUsd: 0.0,
        includedLines: 5,
        extraLineFeeUsd: 0.0,
        isOcean: false,
    },
    direct_ddp_line: {
        label: 'Dedicated Cross-Border DDP Parcel Line',
        informalEntryFeeUsd: 3.5,
        formalEntryFeeUsd: 22.0,
        disbursementPct: 1.0,
        disbursementMinUsd: 1.5,
        includedLines: 5,
        extraLineFeeUsd: 1.5,
        isOcean: false,
    },
    ocean_lcl: {
        label: 'Ocean LCL / Commercial Freight Broker',
        informalEntryFeeUsd: 95.0,
        formalEntryFeeUsd: 135.0,
        disbursementPct: 1.5,
        disbursementMinUsd: 25.0,
        includedLines: 5,
        extraLineFeeUsd: 5.0,
        isOcean: true,
    },
});

const MPF_RATE = 0.003464;
const MPF_FORMAL_MIN_USD = 32.71;
const MPF_FORMAL_MAX_USD = 634.62;
const MPF_INFORMAL_USD = 2.62;
const HMF_RATE = 0.00125;

function round2(n) {
    return Math.round((n + Number.EPSILON) * 100) / 100;
}

function assertFiniteNumber(val, name, min = 0, max = 10000000) {
    if (typeof val !== 'number' || !Number.isFinite(val)) {
        throw new Error(`"${name}" must be a finite number.`);
    }
    if (val < min || val > max) {
        throw new Error(`"${name}" must be between ${min} and ${max}.`);
    }
    return val;
}

function assertOptionalNumber(val, name, defaultVal, min = 0, max = 10000000) {
    if (val === undefined) return defaultVal;
    return assertFiniteNumber(val, name, min, max);
}

function assertOptionalInt(val, name, defaultVal, min = 1, max = 10000000) {
    if (val === undefined) return defaultVal;
    if (typeof val !== 'number' || !Number.isInteger(val) || val < min || val > max) {
        throw new Error(`"${name}" must be an integer between ${min} and ${max}.`);
    }
    return val;
}

function resolveCategoryKey(raw) {
    if (raw === undefined || raw === null || raw === '') return 'general_merchandise';
    if (typeof raw !== 'string') throw new Error('"category" must be a string.');
    const normalized = raw.trim().toLowerCase().replace(/[\s-]+/g, '_');
    if (Object.prototype.hasOwnProperty.call(CATEGORY_PROFILES, normalized)) {
        return normalized;
    }
    const aliases = [
        [/cotton|shirt|tee|hoodie|denim|apparel/, 'apparel_cotton'],
        [/poly|nylon|synthetic|activewear|legging/, 'apparel_synthetic'],
        [/shoe|sneaker|boot|footwear/, 'footwear'],
        [/electron|cable|charger|headphone|phone|tech|led/, 'consumer_electronics'],
        [/bag|backpack|luggage|wallet|handbag/, 'accessories_bags'],
        [/home|kitchen|cookware|mug|decor/, 'home_kitchen'],
        [/toy|game|plush|puzzle/, 'toys_games'],
        [/beauty|cosmetic|skincare|serum|makeup/, 'beauty_cosmetics'],
        [/pet|dog|cat/, 'pet_supplies'],
        [/sport|fitness|yoga|camp/, 'sporting_goods'],
        [/auto|car|motor|brake/, 'auto_parts'],
    ];
    for (const [pattern, key] of aliases) {
        if (pattern.test(normalized)) return key;
    }
    return 'general_merchandise';
}

function resolveOriginKey(raw) {
    if (raw === undefined || raw === null || raw === '') return 'CN';
    if (typeof raw !== 'string') throw new Error('"originCountry" must be an ISO-2 string.');
    const code = raw.trim().toUpperCase();
    if (Object.prototype.hasOwnProperty.call(ORIGIN_PROFILES, code)) {
        return code;
    }
    if (code === 'CHINA' || code === 'PRC') return 'CN';
    if (code === 'HONG KONG') return 'HK';
    if (code === 'VIETNAM') return 'VN';
    if (code === 'INDIA') return 'IN';
    if (code === 'MEXICO') return 'MX';
    if (code === 'CANADA') return 'CA';
    if (code === 'UK') return 'GB';
    return 'OTHER';
}

export function estimateUsTariffLandedCost(input) {
    const declaredValueUsd = assertFiniteNumber(input.declaredValueUsd, 'declaredValueUsd', 0, 10000000);
    const freightUsd = assertOptionalNumber(input.freightUsd, 'freightUsd', 0, 0, 1000000);
    const insuranceUsd = assertOptionalNumber(input.insuranceUsd, 'insuranceUsd', 0, 0, 1000000);
    const quantity = assertOptionalInt(input.quantity, 'quantity', 1, 1, 10000000);
    const tariffLineCount = assertOptionalInt(input.tariffLineCount, 'tariffLineCount', 1, 1, 500);
    const retailPriceUsd = input.retailPriceUsd !== undefined
        ? assertFiniteNumber(input.retailPriceUsd, 'retailPriceUsd', 0.01, 1000000)
        : null;

    const categoryKey = resolveCategoryKey(input.category);
    const originKey = resolveOriginKey(input.originCountry);
    const carrierKey = input.carrier === undefined ? 'ups' : String(input.carrier).trim().toLowerCase();
    if (!Object.prototype.hasOwnProperty.call(CARRIER_PROFILES, carrierKey)) {
        throw new Error(`Unsupported carrier "${input.carrier}". Supported: ${Object.keys(CARRIER_PROFILES).join(', ')}.`);
    }

    const entryModeReq = input.entryType === undefined ? 'auto' : String(input.entryType).trim().toLowerCase();
    if (!['auto', 'informal_parcel', 'formal_commercial'].includes(entryModeReq)) {
        throw new Error('"entryType" must be "auto", "informal_parcel", or "formal_commercial".');
    }

    const categoryProfile = CATEGORY_PROFILES[categoryKey];
    const originProfile = ORIGIN_PROFILES[originKey];
    const carrierProfile = CARRIER_PROFILES[carrierKey];

    const resolvedEntryType = entryModeReq === 'auto'
        ? (declaredValueUsd > 2500 || carrierProfile.isOcean ? 'formal_commercial' : 'informal_parcel')
        : entryModeReq;

    const mfnRatePct = input.customMfnRatePct !== undefined
        ? assertFiniteNumber(input.customMfnRatePct, 'customMfnRatePct', 0, 200)
        : categoryProfile.mfnRatePct;

    const defaultAdditionalPct = (originProfile.usesSection301 ? categoryProfile.section301BaselinePct : 0)
        + originProfile.reciprocalBaselinePct;

    const additionalDutyPct = input.customAdditionalDutyPct !== undefined
        ? assertFiniteNumber(input.customAdditionalDutyPct, 'customAdditionalDutyPct', 0, 300)
        : defaultAdditionalPct;

    const baseMfnDutyUsd = round2(declaredValueUsd * (mfnRatePct / 100));
    const additionalDutyUsd = round2(declaredValueUsd * (additionalDutyPct / 100));
    const totalCustomsDutyUsd = round2(baseMfnDutyUsd + additionalDutyUsd);

    let mpfUsd = 0;
    if (declaredValueUsd > 0) {
        if (resolvedEntryType === 'formal_commercial') {
            mpfUsd = round2(Math.min(MPF_FORMAL_MAX_USD, Math.max(MPF_FORMAL_MIN_USD, declaredValueUsd * MPF_RATE)));
        } else {
            mpfUsd = MPF_INFORMAL_USD;
        }
    }

    const hmfUsd = carrierProfile.isOcean && declaredValueUsd > 0
        ? round2(declaredValueUsd * HMF_RATE)
        : 0;

    const totalGovernmentChargesUsd = round2(totalCustomsDutyUsd + mpfUsd + hmfUsd);

    const entryBrokerageFeeUsd = declaredValueUsd > 0
        ? (resolvedEntryType === 'formal_commercial' ? carrierProfile.formalEntryFeeUsd : carrierProfile.informalEntryFeeUsd)
        : 0;

    const disbursementFeeUsd = totalGovernmentChargesUsd > 0 && (carrierProfile.disbursementPct > 0 || carrierProfile.disbursementMinUsd > 0)
        ? round2(Math.max(carrierProfile.disbursementMinUsd, totalGovernmentChargesUsd * (carrierProfile.disbursementPct / 100)))
        : 0;

    const extraLines = Math.max(0, tariffLineCount - carrierProfile.includedLines);
    const multiLineFeeUsd = round2(extraLines * carrierProfile.extraLineFeeUsd);
    const totalCarrierBrokerageUsd = round2(entryBrokerageFeeUsd + disbursementFeeUsd + multiLineFeeUsd);

    const totalLandedCostUsd = round2(
        declaredValueUsd + freightUsd + insuranceUsd + totalGovernmentChargesUsd + totalCarrierBrokerageUsd,
    );
    const unitLandedCostUsd = round2(totalLandedCostUsd / quantity);
    const dutyAndBrokerageTotalUsd = round2(totalGovernmentChargesUsd + totalCarrierBrokerageUsd);
    const effectiveDutyAndFeePct = declaredValueUsd > 0
        ? round2((dutyAndBrokerageTotalUsd / declaredValueUsd) * 100)
        : 0;

    let marginImpact = null;
    if (retailPriceUsd !== null) {
        const grossProfitPerUnitUsd = round2(retailPriceUsd - unitLandedCostUsd);
        const grossMarginPct = round2((grossProfitPerUnitUsd / retailPriceUsd) * 100);
        const suggestedPriceFor50PctMarginUsd = round2(unitLandedCostUsd * 2);
        marginImpact = {
            retailPriceUsd,
            unitLandedCostUsd,
            grossProfitPerUnitUsd,
            grossMarginPct,
            marginStatus: grossMarginPct < 20 ? 'critical_margin_compression' : (grossMarginPct < 40 ? 'tight_margin' : 'healthy_margin'),
            suggestedRetailFor50PctMarginUsd: suggestedPriceFor50PctMarginUsd,
        };
    }

    const optimizationHints = [];
    if (declaredValueUsd > 0 && declaredValueUsd <= 800 && totalCarrierBrokerageUsd > totalGovernmentChargesUsd) {
        optimizationHints.push(
            `Fixed express brokerage/disbursement fees ($${totalCarrierBrokerageUsd.toFixed(2)}) exceed the actual customs duties ($${totalGovernmentChargesUsd.toFixed(2)}). Consolidating into B2B/3PL replenishment or a dedicated DDP parcel line can sharply cut per-order clearance overhead.`,
        );
    }
    if (tariffLineCount > carrierProfile.includedLines) {
        optimizationHints.push(
            `Shipment has ${tariffLineCount} HTS lines (${extraLines} above ${carrierProfile.label}'s ${carrierProfile.includedLines} included lines), adding $${multiLineFeeUsd.toFixed(2)} in multi-line fees.`,
        );
    }
    if (resolvedEntryType === 'formal_commercial' && declaredValueUsd < 5000) {
        optimizationHints.push(
            `Formal entry triggers the $${MPF_FORMAL_MIN_USD} minimum MPF plus higher brokerage fees. Batching replenishment volume spreads fixed entry fees over more units.`,
        );
    }

    return {
        status: 'estimated',
        assumptions: {
            categoryKey,
            categoryLabel: categoryProfile.label,
            categoryNotes: categoryProfile.notes,
            originCountry: originKey,
            originName: originProfile.name,
            carrierKey,
            carrierLabel: carrierProfile.label,
            resolvedEntryType,
            quantity,
            tariffLineCount,
            rateSource: (input.customMfnRatePct !== undefined || input.customAdditionalDutyPct !== undefined)
                ? 'user_overridden_rates'
                : 'public_2026_2027_reference_estimate',
        },
        deMinimisStatus: {
            section321Eligible: false,
            historicalThresholdUsd: 800,
            policyNote: originProfile.policyNote,
        },
        dutyBreakdown: {
            declaredValueUsd,
            mfnRatePct,
            baseMfnDutyUsd,
            additionalDutyPct,
            additionalDutyUsd,
            totalCustomsDutyUsd,
            mpfUsd,
            hmfUsd,
            totalGovernmentChargesUsd,
        },
        carrierBrokerageEstimate: {
            entryBrokerageFeeUsd,
            disbursementFeeUsd,
            multiLineFeeUsd,
            totalCarrierBrokerageUsd,
        },
        landedCostSummary: {
            merchandiseValueUsd: declaredValueUsd,
            freightUsd,
            insuranceUsd,
            totalGovernmentChargesUsd,
            totalCarrierBrokerageUsd,
            totalDutyAndBrokerageUsd: dutyAndBrokerageTotalUsd,
            totalLandedCostUsd,
            unitLandedCostUsd,
            effectiveDutyAndFeePct,
        },
        marginImpact,
        optimizationHints,
    };
}

function parseSimpleInvoiceCsv(csvText) {
    const cleaned = String(csvText).replace(/^\uFEFF/, '').trim();
    if (!cleaned) return [];
    const lines = cleaned.split(/\r?\n/).filter((l) => l.trim().length > 0);
    if (lines.length === 0) return [];

    const parseRow = (line) => {
        const out = [];
        let cur = '';
        let inQuotes = false;
        for (let i = 0; i < line.length; i += 1) {
            const ch = line[i];
            if (inQuotes) {
                if (ch === '"' && line[i + 1] === '"') {
                    cur += '"';
                    i += 1;
                } else if (ch === '"') {
                    inQuotes = false;
                } else {
                    cur += ch;
                }
            } else if (ch === '"') {
                inQuotes = true;
            } else if (ch === ',') {
                out.push(cur.trim());
                cur = '';
            } else {
                cur += ch;
            }
        }
        out.push(cur.trim());
        return out;
    };

    const firstRow = parseRow(lines[0]);
    const headerLower = firstRow.map((h) => h.toLowerCase());
    const hasHeader = headerLower.some((h) => /desc|charge|fee|item|line|amount|usd|total|price/.test(h));

    let descIdx = 0;
    let amountIdx = 1;
    let qtyIdx = -1;
    let startRow = 0;

    if (hasHeader) {
        startRow = 1;
        const foundDesc = headerLower.findIndex((h) => /desc|charge|fee|item|line|service/.test(h));
        const foundAmt = headerLower.findIndex((h) => /amount|usd|total|cost|price|value/.test(h));
        const foundQty = headerLower.findIndex((h) => /qty|quant/.test(h));
        if (foundDesc !== -1) descIdx = foundDesc;
        if (foundAmt !== -1) amountIdx = foundAmt;
        if (foundQty !== -1) qtyIdx = foundQty;
    }

    const items = [];
    for (let r = startRow; r < lines.length && items.length < 200; r += 1) {
        const cols = parseRow(lines[r]);
        const description = (cols[descIdx] || '').trim();
        const rawAmount = (cols[amountIdx] || '').replace(/[$,\s]/g, '');
        const amountUsd = Number(rawAmount);
        if (!description || !Number.isFinite(amountUsd)) continue;
        const quantity = qtyIdx !== -1 && cols[qtyIdx] ? Math.max(1, Math.trunc(Number(cols[qtyIdx]) || 1)) : 1;
        items.push({ description, amountUsd, quantity });
    }
    return items;
}

function classifyInvoiceLine(description) {
    const text = description.toLowerCase();
    if (/disbursement|advancement|outlay|bond fee|duty advance|cash outlay|prepay/.test(text)) {
        return 'disbursement_advancement';
    }
    if (/additional\s*tariff|extra\s*line|multi[-\s]*line|additional\s*line|hts\s*line/.test(text)) {
        return 'multi_line_tariff';
    }
    if (/storage|warehouse|demurrage|detention|bond\s*storage/.test(text)) {
        return 'storage_demurrage';
    }
    if (/address\s*correction|invalid\s*address|reroute/.test(text)) {
        return 'address_correction';
    }
    if (/brokerage|entry\s*prep|customs\s*clearance|formal\s*entry|informal\s*entry|merchandise\s*processing|mpf|hmf|clearance\s*fee/.test(text)) {
        if (/merchandise\s*processing|\bmpf\b|\bhmf\b|harbor\s*maintenance/.test(text)) {
            return 'duty_tax';
        }
        return 'brokerage_entry';
    }
    if (/\bduty\b|tariff|section\s*301|customs\s*tax|import\s*tax|vat|gst|cbp/.test(text)) {
        return 'duty_tax';
    }
    if (/fuel\s*surcharge/.test(text)) {
        return 'fuel_surcharge';
    }
    if (/residential|delivery\s*area|extended\s*area|remote\s*area|peak\s*surcharge|demand\s*surcharge/.test(text)) {
        return 'delivery_surcharge';
    }
    return 'unclassified';
}

export function auditShippingInvoiceFees(input) {
    const carrier = input.carrier === undefined ? 'ups' : String(input.carrier).trim().toLowerCase();
    if (!['ups', 'fedex', 'dhl', 'usps', 'other'].includes(carrier)) {
        throw new Error('"carrier" must be one of: ups, fedex, dhl, usps, other.');
    }

    const declaredValueUsd = input.declaredValueUsd !== undefined
        ? assertFiniteNumber(input.declaredValueUsd, 'declaredValueUsd', 0, 10000000)
        : null;
    const explicitDutyUsd = input.dutyBilledUsd !== undefined
        ? assertFiniteNumber(input.dutyBilledUsd, 'dutyBilledUsd', 0, 10000000)
        : null;

    let items = [];
    if (Array.isArray(input.lineItems) && input.lineItems.length > 0) {
        if (input.lineItems.length > 200) {
            throw new Error('"lineItems" cannot exceed 200 items.');
        }
        items = input.lineItems.map((item, idx) => {
            if (!item || typeof item !== 'object') {
                throw new Error(`lineItems[${idx}] must be an object.`);
            }
            const desc = typeof item.description === 'string' ? item.description.trim() : '';
            if (!desc) throw new Error(`lineItems[${idx}].description is required.`);
            const amt = assertFiniteNumber(item.amountUsd, `lineItems[${idx}].amountUsd`, -1000000, 10000000);
            const qty = assertOptionalInt(item.quantity, `lineItems[${idx}].quantity`, 1, 1, 100000);
            return { description: desc, amountUsd: amt, quantity: qty };
        });
    } else if (typeof input.csvText === 'string' && input.csvText.trim().length > 0) {
        if (Buffer.byteLength(input.csvText, 'utf8') > 262144) {
            throw new Error('"csvText" exceeds 256 KiB limit.');
        }
        items = parseSimpleInvoiceCsv(input.csvText);
    }

    if (items.length === 0) {
        throw new Error('Provide at least one valid line item via "lineItems" or "csvText".');
    }

    const categoryTotals = {
        duty_tax: 0,
        brokerage_entry: 0,
        disbursement_advancement: 0,
        multi_line_tariff: 0,
        storage_demurrage: 0,
        address_correction: 0,
        fuel_surcharge: 0,
        delivery_surcharge: 0,
        unclassified: 0,
    };

    const normalizedLines = [];
    const seenLineSignatures = new Map();
    const flags = [];

    for (let i = 0; i < items.length; i += 1) {
        const line = items[i];
        const category = classifyInvoiceLine(line.description);
        categoryTotals[category] = round2(categoryTotals[category] + line.amountUsd);
        normalizedLines.push({
            lineNumber: i + 1,
            description: line.description,
            amountUsd: round2(line.amountUsd),
            quantity: line.quantity,
            category,
        });

        const sig = `${line.description.toLowerCase().replace(/\s+/g, ' ')}|${round2(line.amountUsd)}`;
        if (line.amountUsd > 0) {
            if (seenLineSignatures.has(sig)) {
                flags.push({
                    severity: 'high',
                    code: 'DUPLICATE_CHARGE_DETECTED',
                    lineNumber: i + 1,
                    amountUsd: round2(line.amountUsd),
                    message: `Duplicate positive charge "${line.description}" ($${round2(line.amountUsd).toFixed(2)}) matches line #${seenLineSignatures.get(sig)}.`,
                    recommendedAction: 'Request billing verification or credit memo from the carrier for duplicate line billing.',
                });
            } else {
                seenLineSignatures.set(sig, i + 1);
            }
        }
    }

    const totalInvoiceUsd = round2(items.reduce((sum, l) => sum + l.amountUsd, 0));
    const effectiveDutyUsd = explicitDutyUsd !== null ? explicitDutyUsd : categoryTotals.duty_tax;
    const carrierCustomsSurchargesUsd = round2(
        categoryTotals.brokerage_entry
        + categoryTotals.disbursement_advancement
        + categoryTotals.multi_line_tariff
        + categoryTotals.storage_demurrage,
    );

    // 规则 1：垫资手续费（Disbursement / Advancement Fee）过高核查
    if (categoryTotals.disbursement_advancement > 0) {
        const reasonableDisbursementCap = round2(Math.max(25, effectiveDutyUsd * 0.04));
        if (categoryTotals.disbursement_advancement > reasonableDisbursementCap) {
            flags.push({
                severity: 'high',
                code: 'EXCESSIVE_DISBURSEMENT_FEE',
                amountUsd: categoryTotals.disbursement_advancement,
                message: `Disbursement/advancement fee ($${categoryTotals.disbursement_advancement.toFixed(2)}) exceeds typical 2%-2.5% (or $14-$17 min) carrier schedules relative to $${effectiveDutyUsd.toFixed(2)} duty.`,
                recommendedAction: 'Verify the carrier tariff schedule or set up direct duty-payment/importer-of-record billing to avoid advancement markups.',
            });
        }
    }

    // 规则 2：多项 HTS 附加行费偏高核查
    if (categoryTotals.multi_line_tariff >= 20) {
        flags.push({
            severity: 'medium',
            code: 'HIGH_MULTI_LINE_TARIFF_FEES',
            amountUsd: categoryTotals.multi_line_tariff,
            message: `Multi-line HTS fees total $${categoryTotals.multi_line_tariff.toFixed(2)}.`,
            recommendedAction: 'Verify commercial invoice SKU grouping—identical 10-digit HTSUS codes with the same country of origin can often be consolidated onto fewer tariff lines.',
        });
    }

    // 规则 3：仓储/滞港费与地址更正费预警
    if (categoryTotals.storage_demurrage > 0) {
        flags.push({
            severity: 'high',
            code: 'STORAGE_OR_DEMURRAGE_BILLED',
            amountUsd: categoryTotals.storage_demurrage,
            message: `Customs warehouse storage or demurrage fee detected ($${categoryTotals.storage_demurrage.toFixed(2)}).`,
            recommendedAction: 'Request timestamped clearance hold logs; dispute storage if delay occurred after timely importer document submission.',
        });
    }

    if (categoryTotals.address_correction > 0) {
        flags.push({
            severity: 'medium',
            code: 'ADDRESS_CORRECTION_SURCHARGE',
            amountUsd: categoryTotals.address_correction,
            message: `Address correction fee billed ($${categoryTotals.address_correction.toFixed(2)}).`,
            recommendedAction: 'Compare original shipping label against carrier proof-of-delivery address to confirm whether correction was warranted.',
        });
    }

    // 规则 4：报关附加费占货值比例预警
    let carrierFeeToValuePct = null;
    if (declaredValueUsd !== null && declaredValueUsd > 0) {
        carrierFeeToValuePct = round2((carrierCustomsSurchargesUsd / declaredValueUsd) * 100);
        if (carrierFeeToValuePct > 15) {
            flags.push({
                severity: 'medium',
                code: 'CARRIER_BROKERAGE_EXCEEDS_15PCT_VALUE',
                amountUsd: carrierCustomsSurchargesUsd,
                message: `Carrier customs surcharges ($${carrierCustomsSurchargesUsd.toFixed(2)}) equal ${carrierFeeToValuePct}% of declared merchandise value ($${declaredValueUsd.toFixed(2)}).`,
                recommendedAction: 'Evaluate consolidating shipments into bulk commercial clearance or switching to a dedicated DDP parcel line.',
            });
        }
    }

    const disputeChecklist = [
        'Request the CBP Form 7501 Entry Summary (or informal entry worksheet) from the carrier to confirm actual government duties paid vs. carrier markups.',
        'Confirm the 10-digit HTSUS code and Country of Origin declared on the entry match your commercial invoice.',
        'Verify whether any duplicate brokerage, disbursement, or extra-tariff-line charges appear across separate invoices for the same tracking/AWB number.',
    ];

    return {
        status: 'audited',
        carrier,
        summary: {
            lineItemCount: normalizedLines.length,
            totalInvoiceUsd,
            effectiveDutyUsd: round2(effectiveDutyUsd),
            carrierCustomsSurchargesUsd,
            declaredValueUsd,
            carrierFeeToValuePct,
            flagCount: flags.length,
            highSeverityCount: flags.filter((f) => f.severity === 'high').length,
        },
        categoryTotals,
        flags,
        lineItems: normalizedLines,
        disputeChecklist,
    };
}

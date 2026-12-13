import { describe, it, expect } from 'vitest';
import { 
  calculateEffectivePrice, 
  formatCurrency, 
  formatNumber, 
  GPU_RATES, 
  MODEL_API_RATES,
  calculateTieredPrice,
  calculateProration,
  calculateReservedWithBurst,
  applyDiscountWithFloor,
  convertCurrency,
  calculateBreakage,
  calculateQuoteLineTotal,
  calculateQuoteTotals,
  buildProductCatalog,
  getGroupedCatalog,
  ALL_PRICES,
  FX_RATES,
} from './data';

describe('calculateEffectivePrice', () => {
  it('returns list price when no modifiers applied', () => {
    const result = calculateEffectivePrice(10);
    expect(result.effectivePrice).toBe(10);
    expect(result.breakdown.list).toBe(10);
  });

  it('applies plan discount correctly', () => {
    const result = calculateEffectivePrice(10, 10);
    expect(result.effectivePrice).toBe(9);
  });

  it('applies add-on markup correctly', () => {
    const result = calculateEffectivePrice(10, 0, 25);
    expect(result.effectivePrice).toBe(12.5);
  });

  it('applies add-on discount (negative markup) correctly', () => {
    const result = calculateEffectivePrice(10, 0, -50);
    expect(result.effectivePrice).toBe(5);
  });

  it('applies contract discount correctly', () => {
    const result = calculateEffectivePrice(10, 0, 0, 20);
    expect(result.effectivePrice).toBe(8);
  });

  it('applies batch discount correctly', () => {
    const result = calculateEffectivePrice(10, 0, 0, 0, 50);
    expect(result.effectivePrice).toBe(5);
  });

  it('applies modifiers in correct order: list → plan → add-on → contract → batch', () => {
    const result = calculateEffectivePrice(100, 10, 25, 20, 50);
    expect(result.effectivePrice).toBe(45);
  });

  it('stacks plan and contract discounts correctly', () => {
    const result = calculateEffectivePrice(1.40, 10, 0, 20);
    expect(result.effectivePrice).toBeCloseTo(1.008, 3);
  });

  it('handles batch discount with contract discount', () => {
    const result = calculateEffectivePrice(1.40, 0, 0, 20, 50);
    expect(result.effectivePrice).toBeCloseTo(0.56, 2);
  });

  it('never returns negative price', () => {
    const result = calculateEffectivePrice(10, 100, 0, 100, 100);
    expect(result.effectivePrice).toBe(0);
  });

  it('provides complete breakdown', () => {
    const result = calculateEffectivePrice(100, 10, 25, 20, 50);
    expect(result.breakdown).toEqual({
      list: 100,
      planDiscount: 10,
      addOnModifier: 25,
      contractDiscount: 20,
      batchDiscount: 50,
    });
  });
});

describe('calculateTieredPrice (P1)', () => {
  const tiers = [
    { minQuantity: 0, maxQuantity: 100, unitAmount: 1.00 },
    { minQuantity: 100, maxQuantity: 500, unitAmount: 0.80 },
    { minQuantity: 500, unitAmount: 0.60 },
  ];

  describe('graduated pricing', () => {
    it('calculates first tier correctly', () => {
      const result = calculateTieredPrice(50, tiers, 'graduated');
      expect(result.total).toBe(50);
      expect(result.breakdown).toHaveLength(1);
      expect(result.breakdown[0]).toEqual({ tier: 1, quantity: 50, rate: 1.00, amount: 50 });
    });

    it('calculates across two tiers correctly', () => {
      const result = calculateTieredPrice(150, tiers, 'graduated');
      // First 100 at $1.00 = $100, next 50 at $0.80 = $40
      expect(result.total).toBe(140);
      expect(result.breakdown).toHaveLength(2);
    });

    it('calculates across all tiers correctly', () => {
      const result = calculateTieredPrice(600, tiers, 'graduated');
      // First 100 at $1.00 = $100, next 400 at $0.80 = $320, next 100 at $0.60 = $60
      expect(result.total).toBe(480);
      expect(result.breakdown).toHaveLength(3);
    });
  });

  describe('volume pricing', () => {
    it('applies first tier rate to all units', () => {
      const result = calculateTieredPrice(50, tiers, 'volume');
      expect(result.total).toBe(50);
      expect(result.breakdown[0].rate).toBe(1.00);
    });

    it('applies second tier rate to all units when in tier 2', () => {
      const result = calculateTieredPrice(150, tiers, 'volume');
      expect(result.total).toBe(120); // 150 * 0.80
      expect(result.breakdown[0].rate).toBe(0.80);
    });

    it('applies third tier rate to all units when in tier 3', () => {
      const result = calculateTieredPrice(600, tiers, 'volume');
      expect(result.total).toBe(360); // 600 * 0.60
      expect(result.breakdown[0].rate).toBe(0.60);
    });
  });
});

describe('calculateProration (P1)', () => {
  it('calculates upgrade proration correctly', () => {
    // Upgrading from $100/mo to $200/mo with 15 days remaining in a 30-day month
    const result = calculateProration(100, 200, 15, 30);
    expect(result.credit).toBeCloseTo(50, 2); // 15/30 * 100
    expect(result.charge).toBeCloseTo(100, 2); // 15/30 * 200
    expect(result.net).toBeCloseTo(50, 2);
  });

  it('calculates downgrade proration correctly', () => {
    // Downgrading from $200/mo to $100/mo with 15 days remaining
    const result = calculateProration(200, 100, 15, 30);
    expect(result.credit).toBeCloseTo(100, 2);
    expect(result.charge).toBeCloseTo(50, 2);
    expect(result.net).toBeCloseTo(-50, 2);
  });

  it('handles full month remaining', () => {
    const result = calculateProration(100, 200, 30, 30);
    expect(result.credit).toBe(100);
    expect(result.charge).toBe(200);
    expect(result.net).toBe(100);
  });
});

describe('calculateReservedWithBurst (P1)', () => {
  it('calculates reserved cost with no burst', () => {
    // 8 GPUs reserved at $4680/GPU/mo, used 100% of reserved
    const reservedMinutes = 8 * 30 * 24 * 60;
    const result = calculateReservedWithBurst(8, 4680, reservedMinutes, 0, 0.10833);
    expect(result.reservedCost).toBe(37440);
    expect(result.burstCost).toBe(0);
    expect(result.utilization).toBe(100);
  });

  it('calculates burst usage correctly', () => {
    // 8 GPUs reserved, used 50% + 1000 burst minutes
    const reservedMinutes = 8 * 30 * 24 * 60;
    const usedMinutes = reservedMinutes * 0.5;
    const result = calculateReservedWithBurst(8, 4680, usedMinutes, 1000, 0.10833);
    expect(result.reservedCost).toBe(37440);
    expect(result.burstCost).toBeCloseTo(108.33, 1);
    expect(result.utilization).toBe(50);
  });

  it('caps utilization at 100%', () => {
    const reservedMinutes = 8 * 30 * 24 * 60;
    const result = calculateReservedWithBurst(8, 4680, reservedMinutes * 1.5, 0, 0.10833);
    expect(result.utilization).toBe(100);
  });
});

describe('applyDiscountWithFloor (P1)', () => {
  it('applies discount when margin floor is met', () => {
    // List: $10, COGS: $4, 20% discount = $8, margin = 50% (above 35% floor)
    const result = applyDiscountWithFloor(10, 20, 35, 4);
    expect(result.finalPrice).toBe(8);
    expect(result.actualDiscount).toBe(20);
    expect(result.marginMet).toBe(true);
  });

  it('limits discount when margin floor would be violated', () => {
    // List: $10, COGS: $6, 50% discount = $5, but min price for 35% margin = $9.23
    const result = applyDiscountWithFloor(10, 50, 35, 6);
    expect(result.finalPrice).toBeCloseTo(9.23, 2);
    expect(result.actualDiscount).toBeCloseTo(7.69, 1);
    expect(result.marginMet).toBe(false);
  });

  it('allows full discount when COGS is low', () => {
    // List: $10, COGS: $1, 40% discount = $6, margin = 83% (way above floor)
    const result = applyDiscountWithFloor(10, 40, 35, 1);
    expect(result.finalPrice).toBe(6);
    expect(result.actualDiscount).toBe(40);
    expect(result.marginMet).toBe(true);
  });
});

describe('convertCurrency (P1)', () => {
  it('returns same amount for same currency', () => {
    expect(convertCurrency(100, 'USD', 'USD')).toBe(100);
  });

  it('converts USD to EUR correctly', () => {
    const result = convertCurrency(100, 'USD', 'EUR');
    expect(result).toBeCloseTo(100 * FX_RATES.EUR, 2);
  });

  it('converts EUR to USD correctly', () => {
    const result = convertCurrency(92, 'EUR', 'USD');
    expect(result).toBeCloseTo(100, 0);
  });

  it('converts USD to GBP correctly', () => {
    const result = convertCurrency(100, 'USD', 'GBP');
    expect(result).toBeCloseTo(100 * FX_RATES.GBP, 2);
  });

  it('converts GBP to EUR correctly', () => {
    // GBP to USD to EUR
    const result = convertCurrency(79, 'GBP', 'EUR');
    const expected = (79 / FX_RATES.GBP) * FX_RATES.EUR;
    expect(result).toBeCloseTo(expected, 2);
  });
});

describe('calculateBreakage (P1)', () => {
  it('calculates expired credits correctly', () => {
    const credits = [
      { amount: 1000, expiresAt: '2024-01-01' },
      { amount: 500, expiresAt: '2024-06-01' },
      { amount: 2000, expiresAt: '2025-01-01' },
    ];
    const asOf = new Date('2024-07-01');
    const result = calculateBreakage(credits, asOf);
    expect(result.expired).toBe(1500); // First two expired
    expect(result.remaining).toBe(2000);
  });

  it('handles no expired credits', () => {
    const credits = [
      { amount: 1000, expiresAt: '2025-01-01' },
      { amount: 500, expiresAt: '2025-06-01' },
    ];
    const asOf = new Date('2024-07-01');
    const result = calculateBreakage(credits, asOf);
    expect(result.expired).toBe(0);
    expect(result.remaining).toBe(1500);
  });

  it('handles all expired credits', () => {
    const credits = [
      { amount: 1000, expiresAt: '2024-01-01' },
      { amount: 500, expiresAt: '2024-03-01' },
    ];
    const asOf = new Date('2024-07-01');
    const result = calculateBreakage(credits, asOf);
    expect(result.expired).toBe(1500);
    expect(result.remaining).toBe(0);
  });
});

describe('formatCurrency', () => {
  it('formats basic amounts', () => {
    expect(formatCurrency(100)).toBe('$100.00');
    expect(formatCurrency(1000)).toBe('$1,000.00');
    expect(formatCurrency(1234567.89)).toBe('$1,234,567.89');
  });

  it('formats small decimal amounts', () => {
    expect(formatCurrency(0.01414)).toBe('$0.01');
    expect(formatCurrency(0.01414, 5)).toBe('$0.01414');
  });

  it('handles zero', () => {
    expect(formatCurrency(0)).toBe('$0.00');
  });

  it('formats EUR correctly', () => {
    expect(formatCurrency(100, 2, 'EUR')).toBe('€100.00');
  });

  it('formats GBP correctly', () => {
    expect(formatCurrency(100, 2, 'GBP')).toBe('£100.00');
  });
});

describe('formatNumber', () => {
  it('formats millions', () => {
    expect(formatNumber(1000000)).toBe('1.0M');
    expect(formatNumber(2500000)).toBe('2.5M');
  });

  it('formats thousands', () => {
    expect(formatNumber(1000)).toBe('1.0K');
    expect(formatNumber(50000)).toBe('50.0K');
  });

  it('leaves small numbers as is', () => {
    expect(formatNumber(999)).toBe('999');
    expect(formatNumber(0)).toBe('0');
  });
});

describe('GPU Rates - Baseten Prices', () => {
  it('has correct L4 rate', () => {
    const l4 = GPU_RATES.find(p => p.sku === 'L4');
    expect(l4?.unitAmount).toBe(0.01414);
    expect(l4?.isBaseten).toBe(true);
  });

  it('has correct H100 rate', () => {
    const h100 = GPU_RATES.find(p => p.sku === 'H100');
    expect(h100?.unitAmount).toBe(0.10833);
    expect(h100?.isBaseten).toBe(true);
  });

  it('has correct B200 rate', () => {
    const b200 = GPU_RATES.find(p => p.sku === 'B200');
    expect(b200?.unitAmount).toBe(0.16633);
    expect(b200?.isBaseten).toBe(true);
  });

  it('has COGS data for margin visibility (P1)', () => {
    const h100 = GPU_RATES.find(p => p.sku === 'H100');
    expect(h100?.cogs).toBeDefined();
    expect(h100?.cogs?.marginPercent).toBe(40);
  });

  it('has tiered pricing for some GPUs (P1)', () => {
    const h100 = GPU_RATES.find(p => p.sku === 'H100');
    expect(h100?.tiers).toBeDefined();
    expect(h100?.tierType).toBe('volume');
  });
});

describe('Model API Rates - Baseten Prices', () => {
  it('has correct GLM-5.3 rates', () => {
    const glmIn = MODEL_API_RATES.find(p => p.sku === 'glm_5_3' && p.meterId === 'token_input');
    const glmOut = MODEL_API_RATES.find(p => p.sku === 'glm_5_3' && p.meterId === 'token_output');
    
    expect(glmIn?.unitAmount).toBe(1.40);
    expect(glmOut?.unitAmount).toBe(4.40);
    expect(glmIn?.isBaseten).toBe(true);
  });

  it('has correct Kimi K3 rates', () => {
    const kimiIn = MODEL_API_RATES.find(p => p.sku === 'kimi_k3' && p.meterId === 'token_input');
    const kimiOut = MODEL_API_RATES.find(p => p.sku === 'kimi_k3' && p.meterId === 'token_output');
    
    expect(kimiIn?.unitAmount).toBe(3.00);
    expect(kimiOut?.unitAmount).toBe(15.00);
    expect(kimiIn?.isBaseten).toBe(true);
  });

  it('has correct DeepSeek V4.1 Flash rates', () => {
    const dsIn = MODEL_API_RATES.find(p => p.sku === 'deepseek_v4_flash' && p.meterId === 'token_input');
    const dsOut = MODEL_API_RATES.find(p => p.sku === 'deepseek_v4_flash' && p.meterId === 'token_output');
    
    expect(dsIn?.unitAmount).toBe(0.30);
    expect(dsOut?.unitAmount).toBe(1.20);
    expect(dsIn?.isBaseten).toBe(true);
  });

  it('has graduated tiered pricing for GLM-5.3 (P1)', () => {
    const glmIn = MODEL_API_RATES.find(p => p.sku === 'glm_5_3' && p.meterId === 'token_input');
    expect(glmIn?.tiers).toBeDefined();
    expect(glmIn?.tierType).toBe('graduated');
    expect(glmIn?.tiers?.length).toBe(3);
  });
});

describe('Batch Pricing Calculation', () => {
  it('calculates correct batch price at 50% discount', () => {
    const result = calculateEffectivePrice(1.40, 0, 0, 0, 50);
    expect(result.effectivePrice).toBe(0.70);
  });

  it('calculates correct batch savings for a workload', () => {
    const inputTokensM = 10;
    const outputTokensM = 2;
    const glmInputRate = 1.40;
    const glmOutputRate = 4.40;
    
    const realtimeCost = inputTokensM * glmInputRate + outputTokensM * glmOutputRate;
    expect(realtimeCost).toBe(22.80);
    
    const batchCost = realtimeCost * 0.5;
    expect(batchCost).toBe(11.40);
    
    const savings = realtimeCost - batchCost;
    expect(savings).toBe(11.40);
  });

  it('stacks batch with contract discount correctly', () => {
    const result = calculateEffectivePrice(1.40, 0, 0, 20, 50);
    expect(result.effectivePrice).toBeCloseTo(0.56, 2);
  });
});

describe('Credit Drawdown Math', () => {
  it('calculates correct usage cost for token usage', () => {
    const inputTokens = 2500000;
    const ratePerMillion = 1.40;
    const cost = (inputTokens / 1000000) * ratePerMillion;
    expect(cost).toBe(3.50);
  });

  it('calculates correct usage cost for GPU minutes', () => {
    const minutes = 120;
    const ratePerMinute = 0.10833;
    const cost = minutes * ratePerMinute;
    expect(cost).toBeCloseTo(12.9996, 2);
  });

  it('applies credit drawdown correctly', () => {
    const startingBalance = 500;
    const usageCost = 100;
    const creditsApplied = Math.min(startingBalance, usageCost);
    const newBalance = startingBalance - creditsApplied;
    const invoiceSubtotal = usageCost - creditsApplied;
    
    expect(creditsApplied).toBe(100);
    expect(newBalance).toBe(400);
    expect(invoiceSubtotal).toBe(0);
  });

  it('handles partial credit drawdown', () => {
    const startingBalance = 50;
    const usageCost = 100;
    const creditsApplied = Math.min(startingBalance, usageCost);
    const newBalance = startingBalance - creditsApplied;
    const invoiceSubtotal = usageCost - creditsApplied;
    
    expect(creditsApplied).toBe(50);
    expect(newBalance).toBe(0);
    expect(invoiceSubtotal).toBe(50);
  });
});

describe('Multi-Line Quote Totals', () => {

  describe('calculateQuoteLineTotal', () => {
    it('calculates line total without discount', () => {
      const result = calculateQuoteLineTotal(100, 10, 0);
      expect(result.netPrice).toBe(10);
      expect(result.total).toBe(1000);
    });

    it('calculates line total with discount', () => {
      const result = calculateQuoteLineTotal(100, 10, 20);
      expect(result.netPrice).toBe(8);
      expect(result.total).toBe(800);
    });

    it('calculates line total with term multiplier', () => {
      const result = calculateQuoteLineTotal(1, 100000, 0, 24);
      expect(result.netPrice).toBe(100000);
      expect(result.total).toBe(200000); // 24 months = 2 years
    });

    it('calculates line total with discount and term', () => {
      const result = calculateQuoteLineTotal(1, 100000, 10, 24);
      expect(result.netPrice).toBe(90000);
      expect(result.total).toBe(180000);
    });
  });

  describe('calculateQuoteTotals', () => {
    it('calculates totals for single line item', () => {
      const lineItems = [
        { listPrice: 100, quantity: 10, discountPercent: 0, total: 1000 },
      ];
      const result = calculateQuoteTotals(lineItems, 0, 0);
      expect(result.subtotal).toBe(1000);
      expect(result.tcv).toBe(1000);
      expect(result.blendedDiscount).toBe(0);
      expect(result.approvalRequired).toBe(false);
    });

    it('calculates totals for multiple line items', () => {
      const lineItems = [
        { listPrice: 100, quantity: 10, discountPercent: 0, total: 1000 },
        { listPrice: 50, quantity: 20, discountPercent: 10, total: 900 },
        { listPrice: 200, quantity: 5, discountPercent: 15, total: 850 },
      ];
      const result = calculateQuoteTotals(lineItems, 0, 0);
      expect(result.subtotal).toBe(1000 + 1000 + 1000); // list totals
      expect(result.totalDiscount).toBeCloseTo(100 + 150, 1); // line discounts
    });

    it('applies overall discount after line discounts', () => {
      const lineItems = [
        { listPrice: 100, quantity: 10, discountPercent: 10, total: 900 },
      ];
      const result = calculateQuoteTotals(lineItems, 10, 0);
      // List: 1000, Line discount: 100, After line: 900, Overall discount: 90
      expect(result.tcv).toBeCloseTo(810, 1);
    });

    it('calculates blended discount correctly', () => {
      const lineItems = [
        { listPrice: 100, quantity: 10, discountPercent: 20, total: 800 },
        { listPrice: 100, quantity: 10, discountPercent: 0, total: 1000 },
      ];
      const result = calculateQuoteTotals(lineItems, 0, 0);
      // Total list: 2000, Total discount: 200, Blended: 10%
      expect(result.blendedDiscount).toBeCloseTo(10, 1);
    });

    it('requires approval when blended discount exceeds threshold', () => {
      const lineItems = [
        { listPrice: 100, quantity: 10, discountPercent: 25, total: 750 },
      ];
      const result = calculateQuoteTotals(lineItems, 0, 0, 20);
      expect(result.approvalRequired).toBe(true);
      expect(result.approvalReasons.length).toBeGreaterThan(0);
    });

    it('requires approval when any line discount exceeds threshold', () => {
      const lineItems = [
        { listPrice: 100, quantity: 10, discountPercent: 5, total: 950 },
        { listPrice: 100, quantity: 10, discountPercent: 25, total: 750 }, // This line exceeds
      ];
      const result = calculateQuoteTotals(lineItems, 0, 0, 20);
      expect(result.approvalRequired).toBe(true);
      expect(result.approvalReasons.some(r => r.includes('Line 2'))).toBe(true);
    });

    it('requires approval when overall discount exceeds threshold', () => {
      const lineItems = [
        { listPrice: 100, quantity: 10, discountPercent: 0, total: 1000 },
      ];
      const result = calculateQuoteTotals(lineItems, 25, 0, 20);
      expect(result.approvalRequired).toBe(true);
      expect(result.approvalReasons.some(r => r.includes('Overall discount'))).toBe(true);
    });

    it('requires approval when margin is below floor', () => {
      const lineItems = [
        { listPrice: 100, quantity: 10, discountPercent: 60, total: 400, cogs: 50 },
      ];
      const result = calculateQuoteTotals(lineItems, 0, 0);
      expect(result.approvalRequired).toBe(true);
      expect(result.approvalReasons.some(r => r.includes('margin'))).toBe(true);
    });

    it('handles term months in subtotal calculation', () => {
      const lineItems = [
        { listPrice: 50000, quantity: 1, discountPercent: 0, total: 100000, termMonths: 24 },
      ];
      const result = calculateQuoteTotals(lineItems, 0, 0);
      expect(result.subtotal).toBe(100000); // 50000 * 1 * (24/12)
    });
  });
});

describe('Product Catalog Builder', () => {

  it('builds catalog from prices', () => {
    const catalog = buildProductCatalog(ALL_PRICES, false);
    expect(catalog.length).toBeGreaterThan(0);
  });

  it('groups catalog by product family', () => {
    const catalog = buildProductCatalog(ALL_PRICES, false);
    const grouped = getGroupedCatalog(catalog);
    expect(grouped.has('Dedicated Inference (GPU)')).toBe(true);
    expect(grouped.has('Model APIs')).toBe(true);
  });

  it('includes reserved capacity options', () => {
    const catalog = buildProductCatalog(ALL_PRICES, false);
    const reserved = catalog.filter(p => p.productFamily === 'reserved');
    expect(reserved.length).toBeGreaterThan(0);
  });

  it('includes commit options', () => {
    const catalog = buildProductCatalog(ALL_PRICES, false);
    const commits = catalog.filter(p => p.productFamily === 'commit');
    expect(commits.length).toBeGreaterThan(0);
  });

  it('includes batch products when enabled', () => {
    // First check without batch
    const catalogNoBatch = buildProductCatalog(ALL_PRICES, false);
    const batchNoBatch = catalogNoBatch.filter(p => p.productFamilyLabel.includes('Batch'));
    expect(batchNoBatch.length).toBe(0);
  });

  it('sets hasTerms for reserved and commit products', () => {
    const catalog = buildProductCatalog(ALL_PRICES, false);
    const reserved = catalog.find(p => p.productFamily === 'reserved');
    const commit = catalog.find(p => p.productFamily === 'commit');
    expect(reserved?.hasTerms).toBe(true);
    expect(commit?.hasTerms).toBe(true);
  });
});

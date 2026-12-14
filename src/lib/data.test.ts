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
  applyCommitDrawdown,
  convertCurrency,
  calculateBreakage,
  calculateQuoteLineTotal,
  calculateQuoteTotals,
  buildProductCatalog,
  getGroupedCatalog,
  ALL_PRICES,
  FX_RATES,
  calculateEffectiveDiscount,
  calculateGrossMargin,
  calculateDiscountLeakage,
  getApprovalTier,
  checkDiscountFloor,
  generateMarginWaterfall,
  DEFAULT_APPROVAL_THRESHOLDS,
  DEFAULT_DISCOUNT_FLOORS,
  maxDiscountForMarginFloor,
  discountBreachesMarginFloor,
  getCommitTierDiscount,
  DISCOUNT_SCHEDULES,
  isPromotionActive,
  PROMOTIONS,
  effectiveGpuCogsPerHour,
  marginAtUtilization,
  commitBreakeven,
  GPU_HOURS_PER_MONTH,
} from './data';

describe('effectiveGpuCogsPerHour (P2)', () => {
  it('divides cost by utilization fraction', () => {
    expect(effectiveGpuCogsPerHour(3.9, 78)).toBeCloseTo(3.9 / 0.78, 6);
  });

  it('doubles COGS at 50% utilization', () => {
    expect(effectiveGpuCogsPerHour(2.4, 50)).toBeCloseTo(4.8, 6);
  });

  it('clamps utilization to at least 1%', () => {
    expect(effectiveGpuCogsPerHour(1, 0)).toBeCloseTo(100, 6);
  });

  it('matches monthlyLease / (hours × util) when costPerHour = monthly / hours', () => {
    const monthlyLease = 3.9 * GPU_HOURS_PER_MONTH;
    const costPerHour = monthlyLease / GPU_HOURS_PER_MONTH;
    const util = 80;
    expect(effectiveGpuCogsPerHour(costPerHour, util)).toBeCloseTo(
      monthlyLease / (GPU_HOURS_PER_MONTH * (util / 100)),
      6
    );
  });
});

describe('marginAtUtilization (P2)', () => {
  it('computes margin from list and effective COGS', () => {
    // list 6.5/hr, cost 3.9, util 78% → cogs ≈ 5.0 → margin ≈ 23.08%
    const margin = marginAtUtilization(6.5, 3.9, 78);
    const cogs = effectiveGpuCogsPerHour(3.9, 78);
    expect(margin).toBeCloseTo(((6.5 - cogs) / 6.5) * 100, 5);
  });

  it('returns 0 when list is 0', () => {
    expect(marginAtUtilization(0, 3.9, 70)).toBe(0);
  });

  it('improves margin as utilization rises', () => {
    const low = marginAtUtilization(6.5, 3.9, 40);
    const high = marginAtUtilization(6.5, 3.9, 95);
    expect(high).toBeGreaterThan(low);
  });
});

describe('commitBreakeven (P2)', () => {
  it('computes monthly commit, savings, and breakeven months', () => {
    const result = commitBreakeven(10000, 100000, 10);
    expect(result.monthlyCommitCost).toBeCloseTo(100000 / 12, 5);
    expect(result.savesPerMonth).toBeCloseTo(1000, 5);
    expect(result.breakevenMonths).toBeCloseTo(10, 5);
    expect(result.worthIt).toBe(true);
  });

  it('flags not worth it when commit dwarfs PAYG spend', () => {
    // $2k/mo PAYG vs $500k commit: annual PAYG $24k << $500k commit
    const result = commitBreakeven(2000, 500000, 20);
    expect(result.monthlyCommitCost).toBeCloseTo(500000 / 12, 2);
    expect(result.savesPerMonth).toBeCloseTo(400, 5);
    expect(result.breakevenMonths).toBeCloseTo(250, 5);
    expect(result.worthIt).toBe(false);
  });

  it('handles zero PAYG without throwing', () => {
    const result = commitBreakeven(0, 100000, 10);
    expect(result.savesPerMonth).toBe(0);
    expect(result.breakevenMonths).toBe(Number.POSITIVE_INFINITY);
    expect(result.worthIt).toBe(false);
  });
});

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

  it('applies modifiers in correct order: list → plan → promo → bundle → add-on → contract → batch', () => {
    // Without promo/bundle: 100 → 90 → 112.5 → 90 → 45
    const result = calculateEffectivePrice(100, 10, 25, 20, 50);
    expect(result.effectivePrice).toBe(45);
    // With 10% promo then 10% bundle before add-on:
    // 100 → 90 (plan) → 81 (promo) → 72.9 (bundle) → 91.125 (addon+25%) → 72.9 (contract) → 36.45 (batch)
    const withPromoBundle = calculateEffectivePrice(100, 10, 25, 20, 50, 10, 10);
    expect(withPromoBundle.effectivePrice).toBeCloseTo(36.45, 2);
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
    const result = calculateEffectivePrice(100, 10, 25, 20, 50, 5, 2);
    expect(result.breakdown).toEqual({
      list: 100,
      planDiscount: 10,
      promoDiscount: 5,
      bundleDiscount: 2,
      addOnModifier: 25,
      contractDiscount: 20,
      batchDiscount: 50,
    });
  });
});

describe('margin floor vs commit discounts', () => {
  it('L4 at 15% commit discount breaches the 35% margin floor', () => {
    const list = 0.01414;
    const cogs = 0.008;
    expect(discountBreachesMarginFloor(list, 15, cogs, 35)).toBe(true);
    const max = maxDiscountForMarginFloor(list, cogs, 35);
    expect(max).toBeLessThan(15);
    expect(max).toBeGreaterThan(12);
    expect(discountBreachesMarginFloor(list, max, cogs, 35)).toBe(false);
  });

  it('applyDiscountWithFloor caps L4 to the 35% floor', () => {
    const result = applyDiscountWithFloor(0.01414, 15, 35, 0.008);
    expect(result.marginMet).toBe(false);
    expect(result.actualDiscount).toBeLessThan(15);
    const margin = (result.finalPrice - 0.008) / result.finalPrice;
    expect(margin).toBeGreaterThanOrEqual(0.35 - 1e-9);
  });
});

describe('commit tier boundaries (half-open)', () => {
  it('assigns each boundary amount to exactly one tier', () => {
    const tiers = DISCOUNT_SCHEDULES[0].tiers;
    expect(getCommitTierDiscountAlias(0, tiers)).toBe(0);
    expect(getCommitTierDiscountAlias(50000, tiers)).toBe(5);
    expect(getCommitTierDiscountAlias(99999.99, tiers)).toBe(5);
    expect(getCommitTierDiscountAlias(100000, tiers)).toBe(10);
    expect(getCommitTierDiscountAlias(250000, tiers)).toBe(15);
    expect(getCommitTierDiscountAlias(1000000, tiers)).toBe(25);
  });
});

// local alias to avoid import churn if rename
function getCommitTierDiscountAlias(
  amount: number,
  tiers: { minCommit?: number; maxCommit?: number; discountPercent: number }[]
) {
  return getCommitTierDiscount(amount, tiers);
}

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
    const catalogNoBatch = buildProductCatalog(ALL_PRICES, false);
    const batchNoBatch = catalogNoBatch.filter(p => p.productFamilyLabel.includes('Batch'));
    expect(batchNoBatch.length).toBe(0);

    // Simulate addBatchPricing: attach mode=batch prices at 50% off
    const withBatch = [
      ...ALL_PRICES,
      ...ALL_PRICES.filter((p) => p.meterId === 'token_input' || p.meterId === 'token_output').map(
        (p) => ({
          ...p,
          id: `${p.id}-batch`,
          unitAmount: p.unitAmount * 0.5,
          dimensions: { ...p.dimensions, mode: 'batch' },
        })
      ),
    ];
    const catalogBatch = buildProductCatalog(withBatch, true);
    const batchItems = catalogBatch.filter((p) => p.productFamilyLabel === 'Model APIs (Batch)');
    expect(batchItems.length).toBeGreaterThan(0);
  });

  it('sets hasTerms for reserved and commit products', () => {
    const catalog = buildProductCatalog(ALL_PRICES, false);
    const reserved = catalog.find(p => p.productFamily === 'reserved');
    const commit = catalog.find(p => p.productFamily === 'commit');
    expect(reserved?.hasTerms).toBe(true);
    expect(commit?.hasTerms).toBe(true);
  });
});

describe('Pricing Admin Math', () => {
  describe('calculateEffectiveDiscount', () => {
    it('returns 0 when list equals realized', () => {
      expect(calculateEffectiveDiscount(1000, 1000)).toBe(0);
    });

    it('calculates discount percent correctly', () => {
      expect(calculateEffectiveDiscount(1000, 800)).toBeCloseTo(20, 5);
    });

    it('returns 0 when list revenue is 0', () => {
      expect(calculateEffectiveDiscount(0, 0)).toBe(0);
    });

    it('handles full discount', () => {
      expect(calculateEffectiveDiscount(500, 0)).toBe(100);
    });
  });

  describe('calculateGrossMargin', () => {
    it('computes margin dollars and percent', () => {
      const result = calculateGrossMargin(1000, 400);
      expect(result.margin).toBe(600);
      expect(result.marginPercent).toBeCloseTo(60, 5);
    });

    it('handles zero revenue', () => {
      const result = calculateGrossMargin(0, 0);
      expect(result.margin).toBe(0);
      expect(result.marginPercent).toBe(0);
    });

    it('handles negative margin', () => {
      const result = calculateGrossMargin(100, 150);
      expect(result.margin).toBe(-50);
      expect(result.marginPercent).toBeCloseTo(-50, 5);
    });
  });

  describe('calculateDiscountLeakage', () => {
    it('returns 0 when discount is within policy', () => {
      expect(calculateDiscountLeakage(15, 20, 100000)).toBe(0);
    });

    it('returns 0 when discount equals policy max', () => {
      expect(calculateDiscountLeakage(20, 20, 100000)).toBe(0);
    });

    it('calculates excess discount dollars', () => {
      // 25% actual vs 20% policy on $100k = 5% excess = $5,000
      expect(calculateDiscountLeakage(25, 20, 100000)).toBeCloseTo(5000, 5);
    });

    it('scales with deal size', () => {
      expect(calculateDiscountLeakage(30, 20, 50000)).toBeCloseTo(5000, 5);
    });
  });

  describe('getApprovalTier', () => {
    it('returns rep tier for low discounts', () => {
      const result = getApprovalTier(5, 10000, DEFAULT_APPROVAL_THRESHOLDS);
      expect(result?.tier).toBe('rep');
      expect(result?.requiresSecondary).toBe(false);
    });

    it('returns manager tier for mid discounts with sufficient TCV', () => {
      const result = getApprovalTier(15, 60000, DEFAULT_APPROVAL_THRESHOLDS);
      expect(result?.tier).toBe('manager');
    });

    it('returns deal desk for higher discounts', () => {
      const result = getApprovalTier(25, 150000, DEFAULT_APPROVAL_THRESHOLDS);
      expect(result?.tier).toBe('deal_desk');
      expect(result?.requiresSecondary).toBe(true);
    });

    it('returns CFO for discounts above all thresholds', () => {
      const result = getApprovalTier(45, 600000, DEFAULT_APPROVAL_THRESHOLDS);
      expect(result?.tier).toBe('cfo');
    });

    it('skips tiers whose TCV floor is not met', () => {
      // 15% would be manager, but TCV of 10k is below manager's 50k floor
      // Should fall through — rep max is 10, so 15 exceeds rep; manager needs TCV floor
      const result = getApprovalTier(15, 10000, DEFAULT_APPROVAL_THRESHOLDS);
      // With TCV too low for manager, it continues searching higher tiers
      // deal_desk needs 100k TCV, cfo needs 500k — none match, falls to CFO fallback
      expect(result?.tier).toBe('cfo');
    });
  });

  describe('checkDiscountFloor', () => {
    it('passes when price meets global margin floor', () => {
      const result = checkDiscountFloor('H100', 'dedicated_inference', 0.10833, 0.10, 0.065, DEFAULT_DISCOUNT_FLOORS);
      // margin = (0.10 - 0.065) / 0.10 = 35% — at global floor; family floor is 30%
      // SKU H100 has min_price floor of 0.065, proposed is 0.10 so OK
      expect(result.violated).toBe(false);
    });

    it('flags SKU min_price violations', () => {
      const result = checkDiscountFloor('H100', 'dedicated_inference', 0.10833, 0.05, 0.065, DEFAULT_DISCOUNT_FLOORS);
      expect(result.violated).toBe(true);
      expect(result.reason).toMatch(/below minimum/i);
    });

    it('flags family margin floor violations', () => {
      // model_apis floor is 45% min margin
      // proposed 1.00 with cogs 0.56 → margin 44%
      const result = checkDiscountFloor('glm_5_3', 'model_apis', 1.40, 1.00, 0.56, DEFAULT_DISCOUNT_FLOORS);
      // glm_5_3 has SKU floor of 50% min margin — 44% violates
      expect(result.violated).toBe(true);
      expect(result.reason).toMatch(/margin/i);
    });

    it('respects disabled floors', () => {
      const floors = DEFAULT_DISCOUNT_FLOORS.map(f =>
        f.scopeId === 'H100' ? { ...f, enabled: false } : f
      );
      // Below H100 min_price but floor disabled — should pass SKU check
      // Family floor 30%: (0.05 - 0.065)/0.05 = negative → still violates family
      const result = checkDiscountFloor('H100', 'dedicated_inference', 0.10833, 0.05, 0.065, floors);
      expect(result.violated).toBe(true); // family/global still apply
    });
  });

  describe('generateMarginWaterfall', () => {
    it('builds waterfall from list to gross margin', () => {
      const waterfall = generateMarginWaterfall(100000, 15000, 10, 40000);
      expect(waterfall[0].label).toBe('List Revenue');
      expect(waterfall[0].cumulative).toBe(100000);
      expect(waterfall[waterfall.length - 1].label).toBe('Gross Margin');
      // After line discounts: 85000; overall 10%: 76500; COGS 40000 → GM 36500
      expect(waterfall[waterfall.length - 1].cumulative).toBeCloseTo(36500, 0);
    });

    it('includes deduction steps', () => {
      const waterfall = generateMarginWaterfall(50000, 5000, 0, 20000);
      const labels = waterfall.map(w => w.label);
      expect(labels).toContain('Line Discounts');
      expect(labels).toContain('COGS');
      expect(labels).toContain('Net Revenue');
    });
  });

  describe('calculateQuoteTotals with custom margin floor', () => {
    it('uses custom margin floor from pricing admin', () => {
      const lineItems = [
        { listPrice: 100, quantity: 10, discountPercent: 50, total: 500, cogs: 40 },
      ];
      // Margin: (500 - 400) / 500 = 20%
      const result = calculateQuoteTotals(lineItems, 0, 0, 20, 40);
      expect(result.approvalRequired).toBe(true);
      expect(result.approvalReasons.some(r => r.includes('40% floor'))).toBe(true);
    });

    it('does not flag margin when above custom floor', () => {
      const lineItems = [
        { listPrice: 100, quantity: 10, discountPercent: 10, total: 900, cogs: 20 },
      ];
      // Margin: (900 - 200) / 900 ≈ 78%
      const result = calculateQuoteTotals(lineItems, 0, 0, 20, 35);
      expect(result.approvalReasons.some(r => r.includes('margin'))).toBe(false);
    });
  });

  describe('applyCommitDrawdown', () => {
    it('applies full charge when remaining commit covers it', () => {
      const result = applyCommitDrawdown(100000, 20000, 15000);
      expect(result.applied).toBe(15000);
      expect(result.overage).toBe(0);
      expect(result.newUsed).toBe(35000);
    });

    it('splits applied and overage when charge exceeds remaining', () => {
      const result = applyCommitDrawdown(100000, 95000, 10000);
      expect(result.applied).toBe(5000);
      expect(result.overage).toBe(5000);
      expect(result.newUsed).toBe(100000);
    });

    it('treats exhausted commit as all overage', () => {
      const result = applyCommitDrawdown(50000, 50000, 1200);
      expect(result.applied).toBe(0);
      expect(result.overage).toBe(1200);
      expect(result.newUsed).toBe(50000);
    });

    it('caps newUsed at commitAmount', () => {
      const result = applyCommitDrawdown(1000, 900, 500);
      expect(result.newUsed).toBe(1000);
      expect(result.applied + result.overage).toBe(500);
    });
  });
});

import { describe, it, expect } from 'vitest';
import { calculateEffectivePrice, formatCurrency, formatNumber, GPU_RATES, MODEL_API_RATES } from './data';

describe('calculateEffectivePrice', () => {
  it('returns list price when no modifiers applied', () => {
    const result = calculateEffectivePrice(10);
    expect(result.effectivePrice).toBe(10);
    expect(result.breakdown.list).toBe(10);
  });

  it('applies plan discount correctly', () => {
    // 10% plan discount on $10 list = $9
    const result = calculateEffectivePrice(10, 10);
    expect(result.effectivePrice).toBe(9);
  });

  it('applies add-on markup correctly', () => {
    // $10 list with 25% markup = $12.50
    const result = calculateEffectivePrice(10, 0, 25);
    expect(result.effectivePrice).toBe(12.5);
  });

  it('applies add-on discount (negative markup) correctly', () => {
    // $10 list with -50% (batch discount as add-on) = $5
    const result = calculateEffectivePrice(10, 0, -50);
    expect(result.effectivePrice).toBe(5);
  });

  it('applies contract discount correctly', () => {
    // $10 list with 20% contract discount = $8
    const result = calculateEffectivePrice(10, 0, 0, 20);
    expect(result.effectivePrice).toBe(8);
  });

  it('applies batch discount correctly', () => {
    // $10 list with 50% batch discount = $5
    const result = calculateEffectivePrice(10, 0, 0, 0, 50);
    expect(result.effectivePrice).toBe(5);
  });

  it('applies modifiers in correct order: list → plan → add-on → contract → batch', () => {
    // List: $100
    // Plan discount 10%: $100 * 0.9 = $90
    // Add-on markup 25%: $90 * 1.25 = $112.50
    // Contract discount 20%: $112.50 * 0.8 = $90
    // Batch discount 50%: $90 * 0.5 = $45
    const result = calculateEffectivePrice(100, 10, 25, 20, 50);
    expect(result.effectivePrice).toBe(45);
  });

  it('stacks plan and contract discounts correctly', () => {
    // List: $1.40 (GLM-5.3 input)
    // Plan discount 10% (Pro): $1.40 * 0.9 = $1.26
    // Contract discount 20% (Enterprise): $1.26 * 0.8 = $1.008
    const result = calculateEffectivePrice(1.40, 10, 0, 20);
    expect(result.effectivePrice).toBeCloseTo(1.008, 3);
  });

  it('handles batch discount with contract discount', () => {
    // List: $1.40 (GLM-5.3 input)
    // Contract discount 20%: $1.40 * 0.8 = $1.12
    // Batch discount 50%: $1.12 * 0.5 = $0.56
    const result = calculateEffectivePrice(1.40, 0, 0, 20, 50);
    expect(result.effectivePrice).toBeCloseTo(0.56, 2);
  });

  it('never returns negative price', () => {
    // Even with excessive discounts, should return 0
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
});

describe('Batch Pricing Calculation', () => {
  it('calculates correct batch price at 50% discount', () => {
    // GLM-5.3 input: $1.40 at 50% off = $0.70
    const result = calculateEffectivePrice(1.40, 0, 0, 0, 50);
    expect(result.effectivePrice).toBe(0.70);
  });

  it('calculates correct batch savings for a workload', () => {
    // 10M input tokens + 2M output tokens on GLM-5.3
    // Real-time: 10 * $1.40 + 2 * $4.40 = $14 + $8.80 = $22.80
    // Batch (50% off): $22.80 * 0.5 = $11.40
    // Savings: $11.40
    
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
    // Enterprise customer with 20% contract discount using batch
    // GLM-5.3 input: $1.40
    // After contract discount: $1.40 * 0.8 = $1.12
    // After batch discount: $1.12 * 0.5 = $0.56
    
    const result = calculateEffectivePrice(1.40, 0, 0, 20, 50);
    expect(result.effectivePrice).toBeCloseTo(0.56, 2);
  });
});

describe('Credit Drawdown Math', () => {
  it('calculates correct usage cost for token usage', () => {
    // 2.5M input tokens at $1.40/1M = $3.50
    const inputTokens = 2500000;
    const ratePerMillion = 1.40;
    const cost = (inputTokens / 1000000) * ratePerMillion;
    expect(cost).toBe(3.50);
  });

  it('calculates correct usage cost for GPU minutes', () => {
    // 120 minutes of H100 at $0.10833/min = $12.9996
    const minutes = 120;
    const ratePerMinute = 0.10833;
    const cost = minutes * ratePerMinute;
    expect(cost).toBeCloseTo(12.9996, 2);
  });

  it('applies credit drawdown correctly', () => {
    // Starting balance: $500
    // Usage cost: $100
    // Credits applied: $100
    // New balance: $400
    // Invoice total (before tax): $0
    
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
    // Starting balance: $50
    // Usage cost: $100
    // Credits applied: $50
    // New balance: $0
    // Invoice subtotal: $50
    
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

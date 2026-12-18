import { describe, expect, it } from 'vitest';
import {
  MARGIN_FLOOR,
  applyServiceTier,
  cognitionWorkedExample,
  computeQuoteEconomics,
  isBelowMarginFloor,
  perplexityWorkedExample,
  simulateOverage,
} from './pricing';

describe('AI Apps service tiers', () => {
  it('applies flex 0.5x and priority 2x', () => {
    expect(applyServiceTier(2, 'flex').effective).toBe(1);
    expect(applyServiceTier(2, 'standard').effective).toBe(2);
    expect(applyServiceTier(2, 'priority').effective).toBe(4);
  });
});

describe('AI Apps hybrid worked economics (PRD §5)', () => {
  it('matches Perplexity 50-seat example (~$2,220 and ~85% GM with routing)', () => {
    const e = perplexityWorkedExample();
    expect(e.monthlyRevenue).toBe(2220);
    expect(e.overageUnits).toBe(220);
    expect(e.gmWithRouting).toBeCloseTo(0.851, 2);
    expect(e.gmWithoutRouting).toBeCloseTo(0.685, 2);
    expect(e.seatInvertedWithoutRouting).toBe(true);
  });

  it('matches Cognition 50-seat example (~$2,300 and ~78% GM with routing)', () => {
    const e = cognitionWorkedExample();
    expect(e.monthlyRevenue).toBe(2300);
    expect(e.overageUnits).toBe(150);
    expect(e.gmWithRouting).toBeCloseTo(0.78, 2);
    expect(e.gmWithoutRouting).toBeCloseTo(0.582, 2);
    expect(e.seatInvertedWithoutRouting).toBe(true);
  });
});

describe('AI Apps margin floor & overage', () => {
  it('uses 65% deal-desk floor', () => {
    expect(MARGIN_FLOOR).toBe(0.65);
    expect(isBelowMarginFloor(100, 40)).toBe(true);
    expect(isBelowMarginFloor(100, 30)).toBe(false);
  });

  it('simulates pool then overage drawdown', () => {
    const r = simulateOverage({
      capacity: 1000,
      spent: 900,
      request: 250,
      overageUnitPrice: 1,
    });
    expect(r.fromPool).toBe(100);
    expect(r.overageUnits).toBe(150);
    expect(r.overageUsd).toBe(150);
  });

  it('flags quote below margin floor', () => {
    const econ = computeQuoteEconomics({
      seatLines: [{ quantity: 10, unitPrice: 20 }],
      poolCommitMonthly: 0,
      overageEstimateMonthly: 0,
      usageCogsRatio: 0.5,
      seatCogsRatio: 0.8,
    });
    expect(econ.belowFloor).toBe(true);
  });
});

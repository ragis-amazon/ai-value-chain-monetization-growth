import { describe, expect, it } from 'vitest';
import {
  COMMIT_LADDER,
  HOURS_PER_MONTH,
  MARGIN_FLOOR,
  ON_DEMAND,
  SPOT_FLOORS,
  STORAGE_RATES,
  TOKEN_FACTORY_RATES,
  computeQuoteEconomics,
  grossMargin,
  isBelowMarginFloor,
  simulateBurst,
  unifiedCommitWorkedExample,
} from './pricing';

describe('Nebius published GPU rates', () => {
  it('prices H200 on-demand at $5.40', () => {
    expect(ON_DEMAND.H200).toBe(5.4);
    expect(ON_DEMAND.H100).toBe(4.5);
    expect(ON_DEMAND.B200).toBe(8.5);
    expect(ON_DEMAND.B300).toBe(9.5);
    expect(ON_DEMAND.L40S).toBe(1.55);
    expect(ON_DEMAND.RTX_PRO_6000).toBe(1.8);
  });

  it('sets spot floors and storage list rates', () => {
    expect(SPOT_FLOORS.H100).toBe(0.79);
    expect(SPOT_FLOORS.H200).toBe(0.79);
    expect(SPOT_FLOORS.B200).toBe(0.99);
    expect(SPOT_FLOORS.B300).toBe(0.99);
    expect(STORAGE_RATES.sharedFs).toBe(0.08);
    expect(STORAGE_RATES.weka).toBe(0.1);
    expect(TOKEN_FACTORY_RATES['nemotron-3-nano'].input).toBe(0.06);
    expect(TOKEN_FACTORY_RATES['kimi-k3'].output).toBe(15);
  });

  it('uses the 20/30/35 commit ladder and 730-hour month', () => {
    expect(COMMIT_LADDER[0]?.discount).toBe(0.2);
    expect(COMMIT_LADDER[1]?.discount).toBe(0.3);
    expect(COMMIT_LADDER[2]?.discount).toBe(0.35);
    expect(HOURS_PER_MONTH).toBe(730);
  });
});

describe('Nebius unified commit worked example (PRD §5.4)', () => {
  it('matches ~$830,381 monthly unified commit total', () => {
    const e = unifiedCommitWorkedExample();
    expect(e.reservedRate).toBe(4.05);
    expect(e.reservedFee).toBe(756_864);
    expect(e.spotBurst).toBe(18_000);
    expect(e.onDemandBurst).toBe(38_880);
    expect(e.storage).toBe(9_437);
    expect(e.tokenFactory).toBe(7_200);
    expect(e.monthlyTotal).toBeCloseTo(830_381, 0);
    expect(e.baseline).toBeCloseTo(1_034_723, 0);
    expect(e.savings).toBeCloseTo(204_342, 0);
  });
});

describe('Nebius margin floor', () => {
  it('uses 40% hyperscaler GPU deal floor', () => {
    expect(MARGIN_FLOOR).toBe(0.4);
    expect(isBelowMarginFloor(100, 65)).toBe(true);
    expect(isBelowMarginFloor(100, 50)).toBe(false);
    expect(grossMargin(100, 60)).toBeCloseTo(0.4, 5);
  });

  it('flags a deep discount quote below the floor', () => {
    const econ = computeQuoteEconomics({
      reservedGpus: 64,
      onDemandRate: 5.4,
      commitDiscount: 0.72,
      reservationUtilization: 0.5,
      burstHoursMonthly: 2_000,
      spotShare: 0.8,
      spotPrice: 0.79,
      burstDiscount: 0.1,
      storageListMonthly: 1_000,
      tokenFactoryListMonthly: 500,
      crossProductDiscount: 0.1,
      prepaymentShare: 0.25,
      termMonths: 12,
      gpuCogsPerHour: 2.4,
    });
    expect(econ.belowFloor).toBe(true);
    expect(econ.projectedGm).toBeLessThan(MARGIN_FLOOR);
  });

  it('simulates burst above leftover reserved hours', () => {
    const r = simulateBurst({
      reservedGpuHours: 1000,
      usedReservedHours: 900,
      extraHours: 250,
      spotShare: 0.6,
      spotPrice: 1.5,
      onDemandRate: 5.4,
      burstDiscount: 0.1,
    });
    expect(r.absorbedByReservation).toBe(100);
    expect(r.spotHours).toBeCloseTo(90, 5);
    expect(r.onDemandHours).toBeCloseTo(60, 5);
  });
});

import { describe, expect, it } from 'vitest';
import { accountGrossMarginPct, simulateModelSwap, PEPM_MARGIN_BREAKPOINT_PCT } from './pricing';
import { marginAccountsFor } from './data';

describe('hybrid transition pricing helpers', () => {
  it('computes account gross margin', () => {
    const gm = accountGrossMarginPct({
      id: 'x',
      name: 'Test',
      segment: 'enterprise',
      monthlyRevenue: 100,
      attributedCogs: 40,
      feature: 'x',
      risk: 'healthy',
    });
    expect(gm).toBe(60);
  });

  it('reduces COGS when open-weight share increases', () => {
    const rows = marginAccountsFor('atlassian');
    const none = simulateModelSwap(rows, 0);
    const some = simulateModelSwap(rows, 40);
    expect(some.recoveredUsd).toBeGreaterThan(none.recoveredUsd);
    expect(some.blendedMarginPct).toBeGreaterThanOrEqual(none.blendedMarginPct);
    expect(PEPM_MARGIN_BREAKPOINT_PCT).toBe(48);
  });
});

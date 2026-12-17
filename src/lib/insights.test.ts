import { describe, expect, it } from 'vitest';
import { SAMPLE_CUSTOMERS } from './data';
import {
  HIGH_GROWTH_MIN_MONTHLY_REVENUE,
  HIGH_GROWTH_QOQ_THRESHOLD_PCT,
  SHARE_OF_WALLET_THRESHOLD,
  buildCrossSellOpportunities,
  buildCustomerProductSpend,
  buildHighGrowthCustomers,
  buildLifecycleView,
  buildNrrCohorts,
  buildSegmentCohorts,
  buildVolumeGrowthOpportunities,
  getSalesOpportunityHighlightSummary,
  stableHash,
} from './insights';

describe('insights demo data', () => {
  it('stableHash is deterministic', () => {
    expect(stableHash('cust-3')).toBe(stableHash('cust-3'));
    expect(stableHash('a')).not.toBe(stableHash('b'));
  });

  it('builds product spend for every sample customer', () => {
    const rows = buildCustomerProductSpend();
    expect(rows.length).toBe(SAMPLE_CUSTOMERS.length);
    for (const r of rows) {
      expect(r.totalMonthlySpend).toBeGreaterThan(0);
      expect(SAMPLE_CUSTOMERS.some((c) => c.id === r.customerId)).toBe(true);
    }
  });

  it('cross-sell opportunities sort by incremental revenue and name real customers', () => {
    const opps = buildCrossSellOpportunities();
    expect(opps.length).toBeGreaterThan(0);
    for (let i = 1; i < opps.length; i++) {
      expect(opps[i - 1]!.estimatedIncrementalMonthly).toBeGreaterThanOrEqual(
        opps[i]!.estimatedIncrementalMonthly
      );
    }
    expect(opps[0]!.unusedProducts.length).toBeGreaterThan(0);
    expect(opps[0]!.recommended.length).toBeGreaterThan(0);
  });

  it('volume growth uses share-of-wallet formula and labels headroom', () => {
    const opps = buildVolumeGrowthOpportunities();
    expect(opps.length).toBeGreaterThan(0);
    for (const o of opps) {
      const computed = Math.round((o.spendWithUs / o.estimatedTotalInferenceSpend) * 100);
      expect(Math.abs(computed - o.shareOfWalletPct)).toBeLessThanOrEqual(1);
      expect(o.headroomTo50).toBe(
        Math.max(0, Math.round(o.estimatedTotalInferenceSpend * 0.5 - o.spendWithUs))
      );
      expect(o.headroomTo75).toBe(
        Math.max(0, Math.round(o.estimatedTotalInferenceSpend * 0.75 - o.spendWithUs))
      );
    }
    expect(SHARE_OF_WALLET_THRESHOLD).toBe(50);
  });

  it('cohorts and lifecycle are populated', () => {
    expect(buildNrrCohorts().length).toBeGreaterThan(3);
    expect(buildSegmentCohorts().length).toBeGreaterThan(3);
    const life = buildLifecycleView();
    expect(life.map((l) => l.stage)).toEqual([
      'new',
      'expanding',
      'steady',
      'contracting',
      'at_risk',
    ]);
    expect(life.reduce((s, l) => s + l.customerCount, 0)).toBe(SAMPLE_CUSTOMERS.length);
  });

  it('high-growth customers meet QoQ and revenue-floor thresholds', () => {
    const list = buildHighGrowthCustomers();
    expect(list.length).toBeGreaterThan(0);
    for (const row of list) {
      expect(row.qoqGrowthPct).toBeGreaterThanOrEqual(HIGH_GROWTH_QOQ_THRESHOLD_PCT);
      expect(row.currentMonthlyRevenue).toBeGreaterThanOrEqual(HIGH_GROWTH_MIN_MONTHLY_REVENUE);
      expect(row.monthlyTrend).toHaveLength(6);
      expect(row.monthlyTrend[5]).toBe(row.currentMonthlyRevenue);
      expect(row.absoluteGrowth6Mo).toBe(row.currentMonthlyRevenue - row.revenue6MoAgo);
    }
    for (let i = 1; i < list.length; i++) {
      expect(list[i - 1]!.qoqGrowthPct).toBeGreaterThanOrEqual(list[i]!.qoqGrowthPct);
    }
  });

  it('dashboard highlight summary matches panel aggregates', () => {
    const summary = getSalesOpportunityHighlightSummary(3);
    const cross = buildCrossSellOpportunities();
    const volume = buildVolumeGrowthOpportunities().filter(
      (v) => v.shareOfWalletPct < SHARE_OF_WALLET_THRESHOLD
    );
    const growth = buildHighGrowthCustomers();
    expect(summary.crossSellCustomerCount).toBe(cross.length);
    expect(summary.crossSellIncrementalTotal).toBe(
      cross.reduce((s, o) => s + o.estimatedIncrementalMonthly, 0)
    );
    expect(summary.volumeCustomerCount).toBe(volume.length);
    expect(summary.highGrowthCustomerCount).toBe(growth.length);
    expect(summary.topOpportunities.length).toBeGreaterThan(0);
    expect(summary.topOpportunities.length).toBeLessThanOrEqual(3);
  });
});

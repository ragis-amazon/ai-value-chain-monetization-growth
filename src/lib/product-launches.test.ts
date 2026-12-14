import { describe, expect, it } from 'vitest';
import {
  PRODUCT_LAUNCH_PRESETS,
  calculateLaunchMargin,
  createBlankLaunch,
  buildLaunchPrices,
} from './product-launches';

describe('product launches', () => {
  it('ships three presets including Batch Inference', () => {
    expect(PRODUCT_LAUNCH_PRESETS.length).toBeGreaterThanOrEqual(3);
    const keys = PRODUCT_LAUNCH_PRESETS.map((p) => p.presetKey);
    expect(keys).toContain('batch');
    expect(keys).toContain('fine_tuning');
    expect(keys).toContain('reserved_capacity');
  });

  it('each preset has the six stage data bags and a checklist', () => {
    for (const launch of PRODUCT_LAUNCH_PRESETS) {
      expect(launch.definition.meterName.length).toBeGreaterThan(0);
      expect(launch.pricing.modelType).toBeTruthy();
      expect(launch.packaging.planIntegrations.length).toBeGreaterThan(0);
      expect(launch.rollout.length).toBe(3);
      expect(launch.gtm.targetSegments.length).toBeGreaterThan(0);
      expect(launch.metrics.marginFloor).toBeGreaterThan(0);
      expect(launch.checklist.length).toBeGreaterThan(0);
    }
  });

  it('calculateLaunchMargin matches Net = List × (1 − modifier%)', () => {
    const { netPrice, margin, marginPercent } = calculateLaunchMargin(1.4, 50, 0.28);
    expect(netPrice).toBeCloseTo(0.7, 6);
    expect(margin).toBeCloseTo(0.42, 6);
    expect(marginPercent).toBeCloseTo(60, 5);
  });

  it('createBlankLaunch returns an unpublished custom draft', () => {
    const blank = createBlankLaunch('launch-test');
    expect(blank.presetKey).toBe('custom');
    expect(blank.isPreset).toBe(false);
    expect(blank.publishedToPriceBook).toBe(false);
    expect(blank.status).toBe('draft');
  });

  it('buildLaunchPrices skips batch (handled by addBatchPricing) and emits tagged SKUs otherwise', () => {
    const batch = PRODUCT_LAUNCH_PRESETS.find((p) => p.presetKey === 'batch')!;
    expect(buildLaunchPrices(blankish(batch))).toEqual([]);

    const ft = PRODUCT_LAUNCH_PRESETS.find((p) => p.presetKey === 'fine_tuning')!;
    const prices = buildLaunchPrices(ft);
    expect(prices.length).toBe(1);
    expect(prices[0].dimensions?.source).toBe('product_launch');
    expect(prices[0].dimensions?.launchId).toBe(ft.id);
    expect(prices[0].name).toBe(ft.name);
  });
});

function blankish<T>(x: T): T {
  return x;
}

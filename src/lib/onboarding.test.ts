import { describe, expect, it } from 'vitest';
import {
  parseCsv,
  suggestPriceListMapping,
  parsePriceListCsv,
  priceRowsToCatalog,
  parseCustomerCsv,
  compareShadowInvoices,
  computeTrackProgress,
  computeOnboardingReadiness,
  formatTimeToFirstInvoice,
  validateMeterEvent,
  emptyOnboardingProgress,
  ONBOARDING_TRACKS,
  INFERENCE_PRICING_TEMPLATES,
  sampleInferencePriceListCsv,
  SAMPLE_CUSTOMER_IMPORT_CSV,
  SAMPLE_SHADOW_LEGACY,
  SAMPLE_SHADOW_PLATFORM,
  SAMPLE_SHADOW_PLATFORM_DRIFT,
} from './onboarding';

describe('parseCsv', () => {
  it('splits quoted commas', () => {
    const rows = parseCsv('a,"b,c",d\n1,"2,3",4');
    expect(rows[0]).toEqual(['a', 'b,c', 'd']);
    expect(rows[1]).toEqual(['1', '2,3', '4']);
  });
});

describe('inference pricing templates', () => {
  it('provides at least three inference business-model templates', () => {
    expect(INFERENCE_PRICING_TEMPLATES.length).toBeGreaterThanOrEqual(3);
  });

  it('sample CSV from template parses cleanly', () => {
    const csv = sampleInferencePriceListCsv('tpl-gpu-dedicated');
    const result = parsePriceListCsv(csv);
    expect(result.errors).toEqual([]);
    expect(result.rows.length).toBeGreaterThanOrEqual(3);
    expect(result.rows[0].meterId).toBe('gpu_minute');
  });
});

describe('price list CSV import', () => {
  it('suggests mapping from common headers', () => {
    const mapping = suggestPriceListMapping([
      'SKU',
      'Product Name',
      'meter',
      'unit',
      'list_price',
      'currency',
    ]);
    expect(mapping.sku).toBe('SKU');
    expect(mapping.name).toBe('Product Name');
    expect(mapping.meter_id).toBe('meter');
    expect(mapping.unit_amount).toBe('list_price');
  });

  it('flags missing required mapping', () => {
    const result = parsePriceListCsv('foo,bar\n1,2', {
      sku: null,
      name: null,
      meter_id: null,
      unit: null,
      unit_amount: null,
      currency: null,
      cogs_per_unit: null,
      margin_percent: null,
    });
    expect(result.errors.some((e) => e.field === 'sku')).toBe(true);
    expect(result.rows).toHaveLength(0);
  });

  it('validates bad unit amounts', () => {
    const csv = `sku,name,meter_id,unit,unit_amount,currency
X,Bad,gpu_minute,min,not-a-number,USD`;
    const result = parsePriceListCsv(csv);
    expect(result.errors.some((e) => e.field === 'unit_amount')).toBe(true);
  });

  it('converts rows to catalog prices with COGS', () => {
    const csv = sampleInferencePriceListCsv('tpl-model-apis');
    const { rows } = parsePriceListCsv(csv);
    const prices = priceRowsToCatalog(rows, '2026-01-01');
    expect(prices[0].effectiveFrom).toBe('2026-01-01');
    expect(prices[0].cogs?.cogsPerUnit).toBeGreaterThan(0);
    expect(prices[0].isBaseten).toBe(false);
  });
});

describe('customer CSV import', () => {
  it('parses valid rows and reports duplicate email', () => {
    const result = parseCustomerCsv(SAMPLE_CUSTOMER_IMPORT_CSV);
    expect(result.rows.length).toBe(3);
    expect(result.errors.some((e) => e.message.includes('Duplicate email'))).toBe(true);
  });

  it('rejects invalid segment', () => {
    const csv = `customer_id,name,email,segment,plan_id,commit_amount,discount_percent,contract_start,contract_end
x,Acme,a@b.com,hobby,payg,0,0,2026-01-01,2027-01-01`;
    const result = parseCustomerCsv(csv);
    expect(result.rows).toHaveLength(0);
    expect(result.errors.some((e) => e.field === 'segment')).toBe(true);
  });
});

describe('shadow billing', () => {
  it('matches when totals equal', () => {
    const result = compareShadowInvoices(SAMPLE_SHADOW_LEGACY, SAMPLE_SHADOW_PLATFORM);
    expect(result.withinThreshold).toBe(true);
    expect(result.variancePct).toBe(0);
  });

  it('flags drift above 1%', () => {
    const result = compareShadowInvoices(SAMPLE_SHADOW_LEGACY, SAMPLE_SHADOW_PLATFORM_DRIFT);
    expect(result.withinThreshold).toBe(false);
    expect(Math.abs(result.variancePct)).toBeGreaterThan(0.5);
    expect(result.lineFlags.length).toBeGreaterThan(0);
  });
});

describe('onboarding readiness', () => {
  it('starts empty with remaining steps and multi-day estimate', () => {
    const readiness = computeOnboardingReadiness(emptyOnboardingProgress());
    expect(readiness.score).toBe(0);
    expect(readiness.tracksComplete).toBe(0);
    expect(readiness.blockers.length).toBeGreaterThan(0);
    expect(readiness.remainingFocusedHours).toBeGreaterThanOrEqual(1);
    expect(readiness.timeToFirstInvoiceDays).toBeGreaterThanOrEqual(1);
    expect(formatTimeToFirstInvoice(readiness)).toMatch(/focused hour/);
    expect(formatTimeToFirstInvoice(readiness)).toMatch(/working day/);
  });

  it('reaches 100% when all items complete', () => {
    const progress = emptyOnboardingProgress();
    for (const track of ONBOARDING_TRACKS) {
      progress[track.id] = { completedItemIds: track.items.map((i) => i.id) };
    }
    const readiness = computeOnboardingReadiness(progress);
    expect(readiness.score).toBe(100);
    expect(readiness.tracksComplete).toBe(ONBOARDING_TRACKS.length);
    expect(readiness.blockers).toHaveLength(0);
    expect(readiness.remainingMinutes).toBe(0);
    expect(formatTimeToFirstInvoice(readiness)).toMatch(/Ready/);
  });

  it('computes track progress percent', () => {
    const track = ONBOARDING_TRACKS[0];
    const half = track.items.slice(0, Math.ceil(track.items.length / 2)).map((i) => i.id);
    const p = computeTrackProgress(track, half);
    expect(p.done).toBe(half.length);
    expect(p.percent).toBeGreaterThan(0);
    expect(p.percent).toBeLessThan(100);
  });
});

describe('meter event validation', () => {
  it('requires transaction_id for dedupe', () => {
    const result = validateMeterEvent({
      event_type: 'gpu_usage',
      customer_id: 'c1',
      timestamp: '2026-12-13T12:00:00Z',
    });
    expect(result.ok).toBe(false);
    expect(result.errors.some((e) => e.includes('transaction_id'))).toBe(true);
  });

  it('passes a well-formed event with required properties', () => {
    const result = validateMeterEvent(
      {
        transaction_id: 'txn_1',
        event_type: 'gpu_usage',
        customer_id: 'c1',
        timestamp: '2026-12-13T12:00:00Z',
        properties: { gpu: 'H100', minutes: 10 },
      },
      ['gpu', 'minutes']
    );
    expect(result.ok).toBe(true);
  });
});

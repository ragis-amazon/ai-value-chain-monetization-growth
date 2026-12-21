/**
 * Deterministic Products & Customer Insights demo data.
 * Reuses SAMPLE_CUSTOMERS names/ids so figures align with Billing / margin views.
 */

import { SAMPLE_CUSTOMERS, SAMPLE_MARGIN_ANALYTICS } from '@/lib/data';
import type { Customer } from '@/lib/types';

/** Catalog products used in the adoption matrix and cross-sell logic. */
export const INSIGHT_PRODUCTS = [
  { id: 'dedicated_inference', label: 'Dedicated Inference (GPU)', short: 'GPU' },
  { id: 'model_apis', label: 'Model APIs', short: 'APIs' },
  { id: 'training', label: 'Training', short: 'Train' },
  { id: 'sandboxes', label: 'Sandboxes', short: 'Sand' },
  { id: 'grid', label: 'Dedicated Deployments', short: 'Dedicated Deployments' },
] as const;

export type InsightProductId = (typeof INSIGHT_PRODUCTS)[number]['id'];

export const SHARE_OF_WALLET_THRESHOLD = 50;

/** High-growth list: QoQ revenue growth ≥ this % and current MRR ≥ floor. */
export const HIGH_GROWTH_QOQ_THRESHOLD_PCT = 25;
export const HIGH_GROWTH_MIN_MONTHLY_REVENUE = 2500;

const ALT_PROVIDERS = [
  'AWS Bedrock',
  'Together AI',
  'Fireworks',
  'In-house GPUs',
  'Azure OpenAI',
  'Google Vertex',
] as const;

/** Stable string hash → non-negative int (no Math.random). */
export function stableHash(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function pick<T>(arr: readonly T[], seed: number): T {
  return arr[seed % arr.length]!;
}

function spendFor(customer: Customer, productId: InsightProductId): number {
  const h = stableHash(`${customer.id}:${productId}:spend`);
  const segmentBase =
    customer.segment === 'enterprise' ? 42000 : customer.segment === 'startup' ? 9000 : 1200;
  // Deterministic “adoption”: some products zeroed for whitespace opportunities
  const adoptRoll = stableHash(`${customer.id}:${productId}:adopt`) % 100;
  const thresholds: Record<InsightProductId, number> = {
    dedicated_inference: customer.segment === 'enterprise' ? 15 : 45,
    model_apis: 25,
    training: 55,
    sandboxes: 60,
    grid: 70,
  };
  if (adoptRoll < thresholds[productId]) return 0;
  const intensity = 0.35 + (h % 65) / 100;
  return Math.round(segmentBase * intensity * (productId === 'dedicated_inference' ? 1.4 : 1));
}

export interface CustomerProductSpend {
  customerId: string;
  customerName: string;
  segment: Customer['segment'];
  byProduct: Record<InsightProductId, number>;
  totalMonthlySpend: number;
}

export function buildCustomerProductSpend(
  customers: Customer[] = SAMPLE_CUSTOMERS
): CustomerProductSpend[] {
  return customers.map((c) => {
    const byProduct = {} as Record<InsightProductId, number>;
    let total = 0;
    for (const p of INSIGHT_PRODUCTS) {
      const s = spendFor(c, p.id);
      byProduct[p.id] = s;
      total += s;
    }
    // Ensure every customer has at least some spend on their "primary" line
    if (total === 0) {
      byProduct.model_apis = c.segment === 'self_serve' ? 180 : 2400;
      total = byProduct.model_apis;
    }
    return {
      customerId: c.id,
      customerName: c.name,
      segment: c.segment,
      byProduct,
      totalMonthlySpend: total,
    };
  });
}

export interface CrossSellOpportunity {
  customerId: string;
  customerName: string;
  totalMonthlySpend: number;
  primaryProducts: { id: InsightProductId; label: string; spend: number }[];
  unusedProducts: { id: InsightProductId; label: string }[];
  recommended: { id: InsightProductId; label: string }[];
  rationale: string;
  estimatedIncrementalMonthly: number;
}

const PITCH: Partial<Record<InsightProductId, string>> = {
  training: 'pitch Training for fine-tuning / continued pretrain',
  model_apis: 'pitch Model APIs for burst / secondary models',
  dedicated_inference: 'pitch reserved GPUs for steady high-QPS workloads',
  sandboxes: 'pitch Sandboxes for eval / agent loops',
  grid: 'pitch dedicated deployments for multi-model routing',
};

export function buildCrossSellOpportunities(
  rows: CustomerProductSpend[] = buildCustomerProductSpend()
): CrossSellOpportunity[] {
  const out: CrossSellOpportunity[] = [];
  for (const row of rows) {
    const used = INSIGHT_PRODUCTS.filter((p) => row.byProduct[p.id] > 0).map((p) => ({
      id: p.id,
      label: p.label,
      spend: row.byProduct[p.id],
    }));
    const unused = INSIGHT_PRODUCTS.filter((p) => row.byProduct[p.id] === 0).map((p) => ({
      id: p.id,
      label: p.label,
    }));
    if (used.length === 0 || unused.length === 0) continue;
    used.sort((a, b) => b.spend - a.spend);
    const primary = used.slice(0, 2);
    // Recommend up to 2 unused with highest strategic fit
    const recommended = unused.slice(0, Math.min(2, unused.length));
    const primaryLabel = primary.map((p) => p.label).join(' + ');
    const recLabel = recommended.map((p) => p.label).join(' and ');
    const pitchBits = recommended.map((r) => PITCH[r.id] ?? `pitch ${r.label}`).join('; ');
    const est =
      Math.round(
        primary.reduce((s, p) => s + p.spend, 0) *
          (0.12 + (stableHash(row.customerId + ':xsell') % 20) / 100)
      ) || 500;
    out.push({
      customerId: row.customerId,
      customerName: row.customerName,
      totalMonthlySpend: row.totalMonthlySpend,
      primaryProducts: primary,
      unusedProducts: unused,
      recommended,
      rationale: `Heavy ${primaryLabel} ($${primary[0]!.spend.toLocaleString('en-US')}/mo), no ${recLabel} → ${pitchBits}`,
      estimatedIncrementalMonthly: est,
    });
  }
  return out.sort((a, b) => b.estimatedIncrementalMonthly - a.estimatedIncrementalMonthly);
}

export interface VolumeGrowthOpportunity {
  customerId: string;
  customerName: string;
  /** Estimated total inference spend across all providers (demo). */
  estimatedTotalInferenceSpend: number;
  spendWithUs: number;
  shareOfWalletPct: number;
  restGoesTo: string;
  headroomTo50: number;
  headroomTo75: number;
  suggestedPlay: string;
}

export function buildVolumeGrowthOpportunities(
  rows: CustomerProductSpend[] = buildCustomerProductSpend()
): VolumeGrowthOpportunity[] {
  const out: VolumeGrowthOpportunity[] = [];
  for (const row of rows) {
    const spendWithUs = row.totalMonthlySpend;
    // Share of wallet under 50% for opportunities — inflate total estimate deterministically
    const h = stableHash(row.customerId + ':wallet');
    const shareRaw = 18 + (h % 45); // 18–62%
    // Force under-50% for enterprises/startups with meaningful spend; allow some above for filter demos
    const shareOfWalletPct =
      spendWithUs >= 5000 ? Math.min(shareRaw, 48) : Math.min(shareRaw, 62);
    if (shareOfWalletPct >= 50 && spendWithUs < 8000) continue;
    const estimatedTotalInferenceSpend = Math.round(spendWithUs / (shareOfWalletPct / 100));
    const headroomTo50 = Math.max(0, Math.round(estimatedTotalInferenceSpend * 0.5 - spendWithUs));
    const headroomTo75 = Math.max(0, Math.round(estimatedTotalInferenceSpend * 0.75 - spendWithUs));
    const restGoesTo = pick(ALT_PROVIDERS, h);
    const suggestedPlay =
      headroomTo50 > 0
        ? `Compete vs ${restGoesTo}: commit + migration credits to capture $${headroomTo50.toLocaleString('en-US')}/mo to 50% share`
        : `Defend share vs ${restGoesTo}; expand with multi-product bundle toward 75%`;
    if (shareOfWalletPct >= SHARE_OF_WALLET_THRESHOLD && headroomTo50 === 0) {
      // Still include high-spend accounts with room to 75%
      if (headroomTo75 < 2000) continue;
    }
    out.push({
      customerId: row.customerId,
      customerName: row.customerName,
      estimatedTotalInferenceSpend,
      spendWithUs,
      shareOfWalletPct,
      restGoesTo,
      headroomTo50,
      headroomTo75,
      suggestedPlay,
    });
  }
  return out
    .filter((o) => o.shareOfWalletPct < SHARE_OF_WALLET_THRESHOLD || o.headroomTo75 > 0)
    .sort((a, b) => b.headroomTo50 - a.headroomTo50 || b.spendWithUs - a.spendWithUs);
}

export interface NrrCohortCell {
  monthsSinceStart: number;
  nrrPct: number;
}

export interface NrrCohortRow {
  cohortMonth: string; // YYYY-MM
  label: string;
  cells: NrrCohortCell[];
}

/** Signup-month NRR heatmap — rows = cohort, columns = months since start. */
export function buildNrrCohorts(): NrrCohortRow[] {
  const months = ['2026-01', '2026-03', '2026-05', '2026-07', '2026-09', '2026-11'];
  return months.map((m) => {
    const cells: NrrCohortCell[] = [];
    for (let t = 0; t <= 5; t++) {
      const base = 92 + (stableHash(m + ':' + t) % 28); // 92–119
      cells.push({ monthsSinceStart: t, nrrPct: Math.min(125, base) });
    }
    return {
      cohortMonth: m,
      label: m,
      cells,
    };
  });
}

export interface SegmentCohort {
  id: string;
  name: string;
  kind: 'spend_tier' | 'use_case';
  customerCount: number;
  monthlySpend: number;
  growthPct: number;
  marginPct: number;
}

export function buildSegmentCohorts(
  rows: CustomerProductSpend[] = buildCustomerProductSpend()
): SegmentCohort[] {
  const bySeg = {
    enterprise: rows.filter((r) => r.segment === 'enterprise'),
    startup: rows.filter((r) => r.segment === 'startup'),
    self_serve: rows.filter((r) => r.segment === 'self_serve'),
  };
  const tier = (id: string, name: string, list: CustomerProductSpend[], growth: number, margin: number): SegmentCohort => ({
    id,
    name,
    kind: 'spend_tier',
    customerCount: list.length,
    monthlySpend: list.reduce((s, r) => s + r.totalMonthlySpend, 0),
    growthPct: growth,
    marginPct: margin,
  });

  const useCaseDefs: { id: InsightProductId; name: string; growth: number; margin: number }[] = [
    { id: 'model_apis', name: 'LLM inference', growth: 18, margin: 58 },
    { id: 'dedicated_inference', name: 'Dedicated GPU / image-video', growth: 12, margin: 41 },
    { id: 'training', name: 'Training / fine-tune', growth: 22, margin: 38 },
    { id: 'sandboxes', name: 'Speech & agent sandboxes', growth: 27, margin: 55 },
  ];

  const useCases: SegmentCohort[] = useCaseDefs.map((u) => {
    const list = rows.filter((r) => r.byProduct[u.id] > 0);
    return {
      id: `uc-${u.id}`,
      name: u.name,
      kind: 'use_case',
      customerCount: list.length,
      monthlySpend: list.reduce((s, r) => s + r.byProduct[u.id], 0),
      growthPct: u.growth,
      marginPct: u.margin,
    };
  });

  return [
    tier('tier-enterprise', 'Enterprise', bySeg.enterprise, 14, 45),
    tier('tier-growth', 'Growth (Startup)', bySeg.startup, 21, 52),
    tier('tier-startup-ss', 'Startup / Self-serve', bySeg.self_serve, 31, 61),
    ...useCases,
  ];
}

export type LifecycleStage = 'new' | 'expanding' | 'steady' | 'contracting' | 'at_risk';

export interface LifecycleBucket {
  stage: LifecycleStage;
  label: string;
  customerCount: number;
  monthlyRevenue: number;
  customerIds: string[];
}

export function buildLifecycleView(
  rows: CustomerProductSpend[] = buildCustomerProductSpend(),
  customers: Customer[] = SAMPLE_CUSTOMERS
): LifecycleBucket[] {
  const stages: LifecycleStage[] = ['new', 'expanding', 'steady', 'contracting', 'at_risk'];
  const labels: Record<LifecycleStage, string> = {
    new: 'New',
    expanding: 'Expanding',
    steady: 'Steady',
    contracting: 'Contracting',
    at_risk: 'At-risk',
  };
  const buckets: Record<LifecycleStage, string[]> = {
    new: [],
    expanding: [],
    steady: [],
    contracting: [],
    at_risk: [],
  };

  for (const c of customers) {
    const row = rows.find((r) => r.customerId === c.id);
    const spend = row?.totalMonthlySpend ?? 0;
    const h = stableHash(c.id + ':life') % 100;
    const created = c.createdAt;
    let stage: LifecycleStage;
    if (created >= '2026-10-01') stage = 'new';
    else if (c.segment === 'enterprise' && spend > 40000) stage = h < 70 ? 'expanding' : 'steady';
    else if (h < 15) stage = 'at_risk';
    else if (h < 30) stage = 'contracting';
    else if (h < 55) stage = 'expanding';
    else stage = 'steady';
    buckets[stage].push(c.id);
  }

  return stages.map((stage) => {
    const ids = buckets[stage];
    const monthlyRevenue = ids.reduce((s, id) => {
      const row = rows.find((r) => r.customerId === id);
      return s + (row?.totalMonthlySpend ?? 0);
    }, 0);
    return {
      stage,
      label: labels[stage],
      customerCount: ids.length,
      monthlyRevenue,
      customerIds: ids,
    };
  });
}

/** Margin-by-customer rows already in SAMPLE_MARGIN_ANALYTICS (surface in Customer Insights). */
export function getExistingCustomerMarginRows() {
  return SAMPLE_MARGIN_ANALYTICS.byCustomer;
}

export function getExistingReservedUtilization() {
  return SAMPLE_MARGIN_ANALYTICS.reservedUtilization;
}

export interface HighGrowthCustomer {
  customerId: string;
  customerName: string;
  currentMonthlyRevenue: number;
  revenue3MoAgo: number;
  revenue6MoAgo: number;
  momGrowthPct: number;
  qoqGrowthPct: number;
  absoluteGrowth6Mo: number;
  drivingProducts: { id: InsightProductId; label: string; spend: number }[];
  /** Oldest → newest monthly revenue (6 points ending at current). */
  monthlyTrend: number[];
}

/**
 * Build a 6-month revenue path ending at `current`, with deterministic MoM factors
 * so many accounts clear the ≥25% QoQ + revenue-floor filter.
 */
function monthlyTrendEndingAt(customerId: string, current: number): number[] {
  const points: number[] = new Array(6);
  points[5] = current;
  for (let i = 4; i >= 0; i--) {
    const h = stableHash(`${customerId}:trend:${i}`);
    // Growth bias: 1–12% MoM typical; enterprises can spike harder
    const momFactor = 1 + (4 + (h % 14)) / 100; // 1.04–1.17
    points[i] = Math.max(50, Math.round(points[i + 1]! / momFactor));
  }
  return points;
}

export type OpportunityType = 'cross_sell' | 'volume_growth' | 'high_growth';

export interface RankedOpportunity {
  customerId: string;
  customerName: string;
  type: OpportunityType;
  typeLabel: string;
  pitch: string;
  /** Dollar signal used for ranking (incremental / headroom / absolute growth). */
  estDollars: number;
  href: string;
}

export interface SalesOpportunityHighlightSummary {
  crossSellCustomerCount: number;
  crossSellIncrementalTotal: number;
  volumeCustomerCount: number;
  volumeHeadroomTo50Total: number;
  highGrowthCustomerCount: number;
  highGrowthAbsoluteTotal: number;
  topOpportunities: RankedOpportunity[];
}

const INSIGHTS_CUSTOMER_SALES_HREF = '/insights?section=customer#sales-opportunities';

/** Dashboard + assistant: same numbers as Customer Insights panels. */
export function getSalesOpportunityHighlightSummary(
  limit = 3
): SalesOpportunityHighlightSummary {
  const spend = buildCustomerProductSpend();
  const cross = buildCrossSellOpportunities(spend);
  const volume = buildVolumeGrowthOpportunities(spend).filter(
    (v) => v.shareOfWalletPct < SHARE_OF_WALLET_THRESHOLD
  );
  const growth = buildHighGrowthCustomers(spend);

  const ranked: RankedOpportunity[] = [
    ...cross.map((o) => ({
      customerId: o.customerId,
      customerName: o.customerName,
      type: 'cross_sell' as const,
      typeLabel: 'Cross-sell',
      pitch: o.rationale,
      estDollars: o.estimatedIncrementalMonthly,
      href: INSIGHTS_CUSTOMER_SALES_HREF,
    })),
    ...volume.map((o) => ({
      customerId: o.customerId,
      customerName: o.customerName,
      type: 'volume_growth' as const,
      typeLabel: 'Volume growth',
      pitch: o.suggestedPlay,
      estDollars: o.headroomTo50 > 0 ? o.headroomTo50 : o.headroomTo75,
      href: INSIGHTS_CUSTOMER_SALES_HREF,
    })),
    ...growth.map((o) => ({
      customerId: o.customerId,
      customerName: o.customerName,
      type: 'high_growth' as const,
      typeLabel: 'High growth',
      pitch: `Growing +${o.qoqGrowthPct}% QoQ — driven by ${o.drivingProducts.map((p) => p.label.split(' ')[0]).join(', ')}`,
      estDollars: o.absoluteGrowth6Mo,
      href: '/insights?section=customer#high-revenue-growth',
    })),
  ].sort((a, b) => b.estDollars - a.estDollars);

  // Dedupe by customer keeping highest-ranked opportunity
  const seen = new Set<string>();
  const topOpportunities: RankedOpportunity[] = [];
  for (const r of ranked) {
    if (seen.has(r.customerId)) continue;
    seen.add(r.customerId);
    topOpportunities.push(r);
    if (topOpportunities.length >= limit) break;
  }

  return {
    crossSellCustomerCount: cross.length,
    crossSellIncrementalTotal: cross.reduce((s, o) => s + o.estimatedIncrementalMonthly, 0),
    volumeCustomerCount: volume.length,
    volumeHeadroomTo50Total: volume.reduce((s, o) => s + o.headroomTo50, 0),
    highGrowthCustomerCount: growth.length,
    highGrowthAbsoluteTotal: growth.reduce((s, o) => s + o.absoluteGrowth6Mo, 0),
    topOpportunities,
  };
}

export function buildHighGrowthCustomers(
  rows: CustomerProductSpend[] = buildCustomerProductSpend()
): HighGrowthCustomer[] {
  const out: HighGrowthCustomer[] = [];
  for (const row of rows) {
    const trend = monthlyTrendEndingAt(row.customerId, row.totalMonthlySpend);
    const current = trend[5]!;
    const m1 = trend[4]!;
    const m3 = trend[2]!; // 3 months ago
    const m6 = trend[0]!; // 6 months ago
    const momGrowthPct = m1 > 0 ? Math.round(((current - m1) / m1) * 1000) / 10 : 0;
    const qoqGrowthPct = m3 > 0 ? Math.round(((current - m3) / m3) * 1000) / 10 : 0;
    const absoluteGrowth6Mo = current - m6;
    if (current < HIGH_GROWTH_MIN_MONTHLY_REVENUE) continue;
    if (qoqGrowthPct < HIGH_GROWTH_QOQ_THRESHOLD_PCT) continue;

    const drivingProducts = INSIGHT_PRODUCTS.map((p) => ({
      id: p.id,
      label: p.short,
      spend: row.byProduct[p.id],
    }))
      .filter((p) => p.spend > 0)
      .sort((a, b) => b.spend - a.spend)
      .slice(0, 3)
      .map((p) => ({
        id: p.id,
        label: INSIGHT_PRODUCTS.find((x) => x.id === p.id)!.label,
        spend: p.spend,
      }));

    out.push({
      customerId: row.customerId,
      customerName: row.customerName,
      currentMonthlyRevenue: current,
      revenue3MoAgo: m3,
      revenue6MoAgo: m6,
      momGrowthPct,
      qoqGrowthPct,
      absoluteGrowth6Mo,
      drivingProducts,
      monthlyTrend: trend,
    });
  }
  return out.sort((a, b) => b.qoqGrowthPct - a.qoqGrowthPct || b.absoluteGrowth6Mo - a.absoluteGrowth6Mo);
}

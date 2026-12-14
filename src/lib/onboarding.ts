/**
 * Low-friction client onboarding helpers.
 * Patterns informed by Stripe↔Metronome migration guides (sandbox → parallel/shadow
 * billing → cutover with <1% variance), Orb/m3ter shadow billing for pricing changes,
 * and progressive CPQ setup (catalog → customers/contracts → sales readiness → metering).
 */

import type {
  OnboardingTrack,
  OnboardingTrackId,
  Price,
  ShadowInvoice,
} from './types';

/** Inference-platform starter templates (not cross-vertical). */
export interface InferencePricingTemplate {
  id: string;
  name: string;
  description: string;
  businessModel: string;
  estimatedMinutes: number;
  csv: string;
}

export const INFERENCE_PRICING_TEMPLATES: InferencePricingTemplate[] = [
  {
    id: 'tpl-gpu-dedicated',
    name: 'Dedicated GPU inference',
    description: 'Per-minute GPU rates with utilization-aware COGS — classic dedicated inference SKUs.',
    businessModel: 'Usage (GPU-min) + optional reserved capacity commits',
    estimatedMinutes: 20,
    csv: `sku,name,meter_id,unit,unit_amount,currency,cogs_per_unit,margin_percent
H100,H100 80 GiB,gpu_minute,min,0.10833,USD,0.065,40
A100,A100 80 GiB,gpu_minute,min,0.06667,USD,0.040,40
L4,L4 24 GiB,gpu_minute,min,0.01414,USD,0.008,43
B200,B200 192 GiB,gpu_minute,min,0.16633,USD,0.100,40`,
  },
  {
    id: 'tpl-model-apis',
    name: 'Model APIs (tokens)',
    description: 'Input/output token meters for hosted models with ~60% target margin.',
    businessModel: 'Usage (tokens / 1M) + plan discounts + prepaid credits',
    estimatedMinutes: 20,
    csv: `sku,name,meter_id,unit,unit_amount,currency,cogs_per_unit,margin_percent
glm_5_3_in,GLM-5.3 Input,token_input,1M tokens,1.40,USD,0.56,60
glm_5_3_out,GLM-5.3 Output,token_output,1M tokens,4.40,USD,1.76,60
kimi_k3_in,Kimi K3 Input,token_input,1M tokens,3.00,USD,1.20,60
kimi_k3_out,Kimi K3 Output,token_output,1M tokens,15.00,USD,6.00,60`,
  },
  {
    id: 'tpl-hybrid-commit',
    name: 'Hybrid usage + annual commit',
    description: 'Blend of GPU + Model API SKUs sized for enterprise commit packaging.',
    businessModel: 'PAYG list + annual commit discount schedule + overage',
    estimatedMinutes: 25,
    csv: `sku,name,meter_id,unit,unit_amount,currency,cogs_per_unit,margin_percent
H100,H100 80 GiB,gpu_minute,min,0.10833,USD,0.065,40
glm_5_3_in,GLM-5.3 Input,token_input,1M tokens,1.40,USD,0.56,60
glm_5_3_out,GLM-5.3 Output,token_output,1M tokens,4.40,USD,1.76,60
sandbox_vcpu,vCPU Hour,vcpu_hour,vCPU-hr,0.0655,USD,0.025,62`,
  },
];

export const ONBOARDING_TRACKS: OnboardingTrack[] = [
  {
    id: 'pricing',
    name: 'Pricing setup',
    description:
      'Start from an inference-platform template or import an existing price list. Validate mapping, then preview the generated price book before go-live.',
    estimatedMinutes: 45,
    items: [
      { id: 'pricing-template', label: 'Select inference pricing template', estimatedMinutes: 5 },
      { id: 'pricing-import', label: 'Import price list CSV (or skip if using template)', estimatedMinutes: 15 },
      { id: 'pricing-map', label: 'Map CSV columns to meter / SKU / unit amount', estimatedMinutes: 10 },
      { id: 'pricing-validate', label: 'Resolve validation errors inline', estimatedMinutes: 10 },
      { id: 'pricing-preview', label: 'Preview generated price book', estimatedMinutes: 5 },
    ],
  },
  {
    id: 'customers',
    name: 'Existing customers',
    description:
      'Bulk-import customers and contracts, dedupe, map terms to commits/discounts, run shadow billing, then cut over.',
    estimatedMinutes: 90,
    items: [
      { id: 'cust-import', label: 'Import customers (CSV or Stripe / Salesforce / HubSpot connector)', estimatedMinutes: 20 },
      { id: 'cust-map', label: 'Map fields and dedupe accounts', estimatedMinutes: 15 },
      { id: 'cust-contracts', label: 'Map contract terms → commits & discounts', estimatedMinutes: 20 },
      { id: 'cust-shadow', label: 'Run shadow billing (legacy vs platform invoice)', estimatedMinutes: 25 },
      { id: 'cust-cutover', label: 'Approve cutover when variance < 1%', estimatedMinutes: 10 },
    ],
  },
  {
    id: 'sales',
    name: 'Sales team',
    description:
      'Invite reps, assign roles and discount approval limits tied to Pricing & Margin Manager thresholds, then practice in a sandbox quote.',
    estimatedMinutes: 40,
    items: [
      { id: 'sales-invite', label: 'Invite sales reps', estimatedMinutes: 5 },
      { id: 'sales-roles', label: 'Assign roles & discount approval limits', estimatedMinutes: 10 },
      { id: 'sales-playbook', label: 'Review quote playbook (list → plan → promo → commit)', estimatedMinutes: 10 },
      { id: 'sales-sandbox', label: 'Complete sandbox quote exercise', estimatedMinutes: 15 },
    ],
  },
  {
    id: 'new_customers',
    name: 'New customers',
    description:
      'Self-serve signup → plan picker → payment method → free credits → usage alerts → first invoice. Preview the hosted pricing page.',
    estimatedMinutes: 35,
    items: [
      { id: 'new-pricing-page', label: 'Publish hosted pricing page preview', estimatedMinutes: 10 },
      { id: 'new-signup', label: 'Configure signup → plan picker flow', estimatedMinutes: 10 },
      { id: 'new-credits', label: 'Set free-credit grant & usage alert thresholds', estimatedMinutes: 5 },
      { id: 'new-first-invoice', label: 'Dry-run time-to-first-invoice path', estimatedMinutes: 10 },
    ],
  },
  {
    id: 'metering',
    name: 'Metering',
    description:
      'Connect usage sources, map event schemas to meters, validate test events, and confirm idempotent live ingestion.',
    estimatedMinutes: 60,
    items: [
      { id: 'meter-connect', label: 'Connect a usage source (SDK / API / S3 / OTel)', estimatedMinutes: 15 },
      { id: 'meter-schema', label: 'Map event schema → meters & dimensions', estimatedMinutes: 15 },
      { id: 'meter-test', label: 'Send test events and pass validator', estimatedMinutes: 15 },
      { id: 'meter-live', label: 'Enable live stream; confirm dedupe via transaction_id', estimatedMinutes: 15 },
    ],
  },
];

export const PRICE_LIST_CSV_FIELDS = [
  'sku',
  'name',
  'meter_id',
  'unit',
  'unit_amount',
  'currency',
  'cogs_per_unit',
  'margin_percent',
] as const;

export type PriceListCsvField = (typeof PRICE_LIST_CSV_FIELDS)[number];

export const CUSTOMER_CSV_FIELDS = [
  'customer_id',
  'name',
  'email',
  'segment',
  'plan_id',
  'commit_amount',
  'discount_percent',
  'contract_start',
  'contract_end',
] as const;

export type CustomerCsvField = (typeof CUSTOMER_CSV_FIELDS)[number];

export interface CsvParseResult<T> {
  headers: string[];
  rows: T[];
  errors: { row: number; field?: string; message: string }[];
}

export function parseCsv(text: string): string[][] {
  const lines = text
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);
  return lines.map((line) => {
    const cells: string[] = [];
    let cur = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === ',' && !inQuotes) {
        cells.push(cur.trim());
        cur = '';
      } else {
        cur += ch;
      }
    }
    cells.push(cur.trim());
    return cells;
  });
}

/** Suggest mapping from CSV headers to canonical price-list fields. */
export function suggestPriceListMapping(headers: string[]): Record<PriceListCsvField, string | null> {
  const normalized = headers.map((h) => h.toLowerCase().replace(/[\s-]+/g, '_'));
  const find = (...aliases: string[]) => {
    const idx = normalized.findIndex((h) => aliases.includes(h));
    return idx >= 0 ? headers[idx] : null;
  };
  return {
    sku: find('sku', 'sku_id', 'product_sku', 'code'),
    name: find('name', 'product_name', 'description', 'sku_name'),
    meter_id: find('meter_id', 'meter', 'billable_metric', 'metric'),
    unit: find('unit', 'uom', 'unit_of_measure'),
    unit_amount: find('unit_amount', 'price', 'list_price', 'rate', 'amount'),
    currency: find('currency', 'ccy', 'curr'),
    cogs_per_unit: find('cogs_per_unit', 'cogs', 'cost', 'unit_cogs'),
    margin_percent: find('margin_percent', 'margin', 'gross_margin', 'target_margin'),
  };
}

export function applyColumnMapping(
  headers: string[],
  row: string[],
  mapping: Record<string, string | null>
): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [field, header] of Object.entries(mapping)) {
    if (!header) continue;
    const idx = headers.indexOf(header);
    if (idx >= 0) out[field] = row[idx] ?? '';
  }
  return out;
}

export interface ParsedPriceRow {
  sku: string;
  name: string;
  meterId: string;
  unit: string;
  unitAmount: number;
  currency: string;
  cogsPerUnit?: number;
  marginPercent?: number;
}

export function validatePriceListRows(
  headers: string[],
  dataRows: string[][],
  mapping: Record<PriceListCsvField, string | null>
): CsvParseResult<ParsedPriceRow> {
  const errors: CsvParseResult<ParsedPriceRow>['errors'] = [];
  const required: PriceListCsvField[] = ['sku', 'name', 'meter_id', 'unit', 'unit_amount'];
  for (const field of required) {
    if (!mapping[field]) {
      errors.push({ row: 0, field, message: `Required column not mapped: ${field}` });
    }
  }
  const rows: ParsedPriceRow[] = [];
  if (errors.some((e) => e.row === 0)) {
    return { headers, rows, errors };
  }

  dataRows.forEach((row, i) => {
    const mapped = applyColumnMapping(headers, row, mapping);
    const rowNum = i + 2; // 1-indexed + header
    const sku = mapped.sku?.trim() ?? '';
    const name = mapped.name?.trim() ?? '';
    const meterId = mapped.meter_id?.trim() ?? '';
    const unit = mapped.unit?.trim() ?? '';
    const amountRaw = mapped.unit_amount?.trim() ?? '';
    const unitAmount = Number(amountRaw);
    if (!sku) errors.push({ row: rowNum, field: 'sku', message: 'SKU is required' });
    if (!name) errors.push({ row: rowNum, field: 'name', message: 'Name is required' });
    if (!meterId) errors.push({ row: rowNum, field: 'meter_id', message: 'meter_id is required' });
    if (!unit) errors.push({ row: rowNum, field: 'unit', message: 'unit is required' });
    if (!amountRaw || Number.isNaN(unitAmount) || unitAmount < 0) {
      errors.push({ row: rowNum, field: 'unit_amount', message: `Invalid unit_amount: "${amountRaw}"` });
    }
    const currency = (mapped.currency?.trim() || 'USD').toUpperCase();
    if (!['USD', 'EUR', 'GBP'].includes(currency)) {
      errors.push({ row: rowNum, field: 'currency', message: `Unsupported currency: ${currency}` });
    }
    let cogsPerUnit: number | undefined;
    let marginPercent: number | undefined;
    if (mapped.cogs_per_unit?.trim()) {
      cogsPerUnit = Number(mapped.cogs_per_unit);
      if (Number.isNaN(cogsPerUnit) || cogsPerUnit < 0) {
        errors.push({ row: rowNum, field: 'cogs_per_unit', message: 'Invalid cogs_per_unit' });
        cogsPerUnit = undefined;
      }
    }
    if (mapped.margin_percent?.trim()) {
      marginPercent = Number(mapped.margin_percent);
      if (Number.isNaN(marginPercent) || marginPercent < 0 || marginPercent > 100) {
        errors.push({ row: rowNum, field: 'margin_percent', message: 'margin_percent must be 0–100' });
        marginPercent = undefined;
      }
    }
    if (sku && name && meterId && unit && !Number.isNaN(unitAmount) && unitAmount >= 0) {
      rows.push({
        sku,
        name,
        meterId,
        unit,
        unitAmount,
        currency,
        cogsPerUnit,
        marginPercent,
      });
    }
  });

  return { headers, rows, errors };
}

export function parsePriceListCsv(
  csvText: string,
  mapping?: Record<PriceListCsvField, string | null>
): CsvParseResult<ParsedPriceRow> {
  const table = parseCsv(csvText);
  if (table.length === 0) {
    return { headers: [], rows: [], errors: [{ row: 0, message: 'CSV is empty' }] };
  }
  const headers = table[0];
  const dataRows = table.slice(1);
  const resolved = mapping ?? suggestPriceListMapping(headers);
  return validatePriceListRows(headers, dataRows, resolved);
}

export function priceRowsToCatalog(rows: ParsedPriceRow[], effectiveFrom = '2026-01-01'): Price[] {
  return rows.map((r, i) => ({
    id: `import-${r.sku.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${i}`,
    meterId: r.meterId,
    sku: r.sku,
    name: r.name,
    unitAmount: r.unitAmount,
    currency: (r.currency as Price['currency']) || 'USD',
    unit: r.unit.startsWith('/') ? r.unit : `/${r.unit}`,
    effectiveFrom,
    isBaseten: false,
    cogs:
      r.cogsPerUnit != null
        ? {
            cogsPerUnit: r.cogsPerUnit,
            utilizationAssumption: 70,
            marginPercent:
              r.marginPercent ??
              Math.round(((r.unitAmount - r.cogsPerUnit) / Math.max(r.unitAmount, 1e-9)) * 100),
          }
        : undefined,
  }));
}

export interface ParsedCustomerRow {
  customerId: string;
  name: string;
  email: string;
  segment: 'self_serve' | 'startup' | 'enterprise';
  planId: string;
  commitAmount: number;
  discountPercent: number;
  contractStart: string;
  contractEnd: string;
}

export function parseCustomerCsv(csvText: string): CsvParseResult<ParsedCustomerRow> {
  const table = parseCsv(csvText);
  if (table.length === 0) {
    return { headers: [], rows: [], errors: [{ row: 0, message: 'CSV is empty' }] };
  }
  const headers = table[0].map((h) => h.toLowerCase().replace(/[\s-]+/g, '_'));
  const errors: CsvParseResult<ParsedCustomerRow>['errors'] = [];
  const rows: ParsedCustomerRow[] = [];
  const seenIds = new Set<string>();
  const seenEmails = new Set<string>();

  table.slice(1).forEach((raw, i) => {
    const rowNum = i + 2;
    const get = (key: string) => {
      const idx = headers.indexOf(key);
      return idx >= 0 ? (raw[idx] ?? '').trim() : '';
    };
    const customerId = get('customer_id') || get('id');
    const name = get('name');
    const email = get('email').toLowerCase();
    const segmentRaw = get('segment') || 'startup';
    const planId = get('plan_id') || 'payg';
    const commitAmount = Number(get('commit_amount') || '0');
    const discountPercent = Number(get('discount_percent') || '0');
    const contractStart = get('contract_start') || '2026-01-01';
    const contractEnd = get('contract_end') || '2027-12-31';

    if (!customerId) errors.push({ row: rowNum, field: 'customer_id', message: 'customer_id required' });
    if (!name) errors.push({ row: rowNum, field: 'name', message: 'name required' });
    if (!email || !email.includes('@')) {
      errors.push({ row: rowNum, field: 'email', message: 'valid email required' });
    }
    const dupId = !!(customerId && seenIds.has(customerId));
    const dupEmail = !!(email && seenEmails.has(email));
    if (dupId) {
      errors.push({ row: rowNum, field: 'customer_id', message: `Duplicate customer_id: ${customerId}` });
    }
    if (dupEmail) {
      errors.push({ row: rowNum, field: 'email', message: `Duplicate email (dedupe): ${email}` });
    }
    if (Number.isNaN(commitAmount) || commitAmount < 0) {
      errors.push({ row: rowNum, field: 'commit_amount', message: 'Invalid commit_amount' });
    }
    if (Number.isNaN(discountPercent) || discountPercent < 0 || discountPercent > 100) {
      errors.push({ row: rowNum, field: 'discount_percent', message: 'discount_percent must be 0–100' });
    }
    const segment =
      segmentRaw === 'enterprise' || segmentRaw === 'self_serve' || segmentRaw === 'startup'
        ? segmentRaw
        : null;
    if (!segment) {
      errors.push({
        row: rowNum,
        field: 'segment',
        message: 'segment must be self_serve | startup | enterprise',
      });
    }
    if (customerId) seenIds.add(customerId);
    if (email) seenEmails.add(email);
    if (
      customerId &&
      name &&
      email.includes('@') &&
      segment &&
      !Number.isNaN(commitAmount) &&
      !dupId &&
      !dupEmail
    ) {
      rows.push({
        customerId,
        name,
        email,
        segment,
        planId,
        commitAmount,
        discountPercent: Number.isNaN(discountPercent) ? 0 : discountPercent,
        contractStart,
        contractEnd,
      });
    }
  });

  return { headers: table[0], rows, errors };
}

/** Shadow billing: compare legacy vs platform invoice; flag material variances. */
export function compareShadowInvoices(
  legacy: ShadowInvoice,
  platform: ShadowInvoice,
  /** Recommend <1% for cutover (Stripe/Metronome parallel-run guidance). */
  varianceThresholdPct = 1
): {
  varianceAbs: number;
  variancePct: number;
  withinThreshold: boolean;
  lineFlags: { description: string; legacyTotal: number; platformTotal: number; deltaPct: number }[];
} {
  const varianceAbs = platform.total - legacy.total;
  const variancePct =
    legacy.total === 0 ? (platform.total === 0 ? 0 : 100) : (varianceAbs / Math.abs(legacy.total)) * 100;
  const legacyByDesc = new Map(legacy.lines.map((l) => [l.description, l]));
  const platformByDesc = new Map(platform.lines.map((l) => [l.description, l]));
  const keys = new Set([...legacyByDesc.keys(), ...platformByDesc.keys()]);
  const lineFlags: {
    description: string;
    legacyTotal: number;
    platformTotal: number;
    deltaPct: number;
  }[] = [];
  for (const key of keys) {
    const a = legacyByDesc.get(key)?.total ?? 0;
    const b = platformByDesc.get(key)?.total ?? 0;
    const deltaPct = a === 0 ? (b === 0 ? 0 : 100) : ((b - a) / Math.abs(a)) * 100;
    if (Math.abs(deltaPct) >= varianceThresholdPct || a === 0 !== (b === 0)) {
      lineFlags.push({ description: key, legacyTotal: a, platformTotal: b, deltaPct });
    }
  }
  return {
    varianceAbs,
    variancePct,
    withinThreshold: Math.abs(variancePct) < varianceThresholdPct,
    lineFlags,
  };
}

export interface OnboardingProgressState {
  completedItemIds: string[];
}

export function computeTrackProgress(
  track: OnboardingTrack,
  completedItemIds: string[]
): { done: number; total: number; percent: number; remainingMinutes: number } {
  const done = track.items.filter((i) => completedItemIds.includes(i.id)).length;
  const total = track.items.length;
  const remainingMinutes = track.items
    .filter((i) => !completedItemIds.includes(i.id))
    .reduce((s, i) => s + i.estimatedMinutes, 0);
  return {
    done,
    total,
    percent: total === 0 ? 100 : Math.round((done / total) * 100),
    remainingMinutes,
  };
}

export function computeOnboardingReadiness(
  progressByTrack: Partial<Record<OnboardingTrackId, OnboardingProgressState>>,
  tracks: OnboardingTrack[] = ONBOARDING_TRACKS
): {
  score: number;
  /** Critical-path checklist items still open (UI: "Remaining steps"). */
  blockers: { trackId: OnboardingTrackId; itemId: string; label: string }[];
  remainingMinutes: number;
  /** Focused hours of remaining checklist work (rounded up). */
  remainingFocusedHours: number;
  /** Working days at ~4 focused hours/day (rounded up; 0 when done). */
  timeToFirstInvoiceDays: number;
  tracksComplete: number;
} {
  const blockers: { trackId: OnboardingTrackId; itemId: string; label: string }[] = [];
  let weightedDone = 0;
  let weightedTotal = 0;
  let remainingMinutes = 0;

  for (const track of tracks) {
    const completed = new Set(progressByTrack[track.id]?.completedItemIds ?? []);
    for (const item of track.items) {
      weightedTotal += item.estimatedMinutes;
      if (completed.has(item.id)) {
        weightedDone += item.estimatedMinutes;
      } else {
        remainingMinutes += item.estimatedMinutes;
        // Critical-path remaining steps for first invoice
        if (
          ['pricing-preview', 'cust-cutover', 'meter-live', 'new-first-invoice'].includes(item.id) ||
          (track.id === 'pricing' && item.id === 'pricing-validate') ||
          (track.id === 'metering' && item.id === 'meter-test')
        ) {
          blockers.push({ trackId: track.id, itemId: item.id, label: item.label });
        }
      }
    }
  }

  const score = weightedTotal === 0 ? 100 : Math.round((weightedDone / weightedTotal) * 100);
  const remainingFocusedHours =
    remainingMinutes === 0 ? 0 : Math.max(1, Math.ceil(remainingMinutes / 60));
  // Assume ~4 focused hours per working day
  const timeToFirstInvoiceDays =
    remainingMinutes === 0 ? 0 : Math.max(1, Math.ceil(remainingMinutes / (4 * 60)));
  const tracksComplete = tracks.filter((t) => {
    const completed = new Set(progressByTrack[t.id]?.completedItemIds ?? []);
    return t.items.every((i) => completed.has(i.id));
  }).length;

  return {
    score,
    blockers,
    remainingMinutes,
    remainingFocusedHours,
    timeToFirstInvoiceDays,
    tracksComplete,
  };
}

/** Human-readable north-star label, e.g. "~8 focused hours (about 2 working days)". */
export function formatTimeToFirstInvoice(readiness: {
  remainingMinutes: number;
  remainingFocusedHours: number;
  timeToFirstInvoiceDays: number;
}): string {
  if (readiness.remainingMinutes <= 0) return 'Ready — no remaining setup work';
  const hours = readiness.remainingFocusedHours;
  const days = readiness.timeToFirstInvoiceDays;
  const hourLabel = hours === 1 ? '1 focused hour' : `${hours} focused hours`;
  const dayLabel = days === 1 ? '1 working day' : `${days} working days`;
  return `~${hourLabel} (about ${dayLabel})`;
}

/** Sample usage event validation for metering track. */
export function validateMeterEvent(
  event: {
    transaction_id?: string;
    event_type?: string;
    timestamp?: string;
    customer_id?: string;
    properties?: Record<string, unknown>;
  },
  requiredProperties: string[] = []
): { ok: boolean; errors: string[] } {
  const errors: string[] = [];
  if (!event.transaction_id?.trim()) {
    errors.push('transaction_id is required for idempotent dedupe');
  }
  if (!event.event_type?.trim()) errors.push('event_type is required');
  if (!event.customer_id?.trim()) errors.push('customer_id is required');
  if (!event.timestamp) {
    errors.push('timestamp is required');
  } else {
    const ts = new Date(event.timestamp);
    if (Number.isNaN(ts.getTime())) errors.push('timestamp is not a valid ISO date');
  }
  for (const prop of requiredProperties) {
    if (event.properties?.[prop] == null || event.properties[prop] === '') {
      errors.push(`Missing required property: ${prop}`);
    }
  }
  return { ok: errors.length === 0, errors };
}

export function emptyOnboardingProgress(): Record<OnboardingTrackId, OnboardingProgressState> {
  return {
    pricing: { completedItemIds: [] },
    customers: { completedItemIds: [] },
    sales: { completedItemIds: [] },
    new_customers: { completedItemIds: [] },
    metering: { completedItemIds: [] },
  };
}

/** Default bundled sample price list (also under public/samples/). */
export function sampleInferencePriceListCsv(templateId = 'tpl-hybrid-commit'): string {
  const tpl =
    INFERENCE_PRICING_TEMPLATES.find((t) => t.id === templateId) ?? INFERENCE_PRICING_TEMPLATES[0];
  return tpl.csv;
}

export const SAMPLE_CUSTOMER_IMPORT_CSV = `customer_id,name,email,segment,plan_id,commit_amount,discount_percent,contract_start,contract_end
imp-1,Northstar Labs,billing@northstar.labs,startup,pro,12000,10,2026-03-01,2027-02-28
imp-2,Helios Health,ap@helios.health,enterprise,enterprise,180000,18,2026-01-15,2027-01-14
imp-3,Pixelwright,hello@pixelwright.dev,self_serve,payg,0,0,2026-06-01,2027-05-31
imp-2-dup,Helios Health Dup,ap@helios.health,enterprise,enterprise,180000,18,2026-01-15,2027-01-14`;

/** Seeded shadow invoices for the demo cutover comparison (Dec 2026 period). */
export const SAMPLE_SHADOW_LEGACY: ShadowInvoice = {
  source: 'legacy',
  customerId: 'imp-2',
  periodLabel: 'Nov 2026',
  lines: [
    { description: 'H100 GPU hours', quantity: 720, unitAmount: 6.5, total: 4680 },
    { description: 'Model API tokens', quantity: 12, unitAmount: 140, total: 1680 },
    { description: 'Commit credit', quantity: 1, unitAmount: -500, total: -500 },
  ],
  total: 5860,
};

export const SAMPLE_SHADOW_PLATFORM: ShadowInvoice = {
  source: 'platform',
  customerId: 'imp-2',
  periodLabel: 'Nov 2026',
  lines: [
    { description: 'H100 GPU hours', quantity: 720, unitAmount: 6.5, total: 4680 },
    { description: 'Model API tokens', quantity: 12, unitAmount: 140, total: 1680 },
    { description: 'Commit credit', quantity: 1, unitAmount: -500, total: -500 },
  ],
  total: 5860,
};

export const SAMPLE_SHADOW_PLATFORM_DRIFT: ShadowInvoice = {
  source: 'platform',
  customerId: 'imp-2',
  periodLabel: 'Nov 2026',
  lines: [
    { description: 'H100 GPU hours', quantity: 720, unitAmount: 6.5, total: 4680 },
    // Material token over-count vs legacy 1680 → ~5.1% invoice variance
    { description: 'Model API tokens', quantity: 14, unitAmount: 140, total: 1960 },
    { description: 'Commit credit', quantity: 1, unitAmount: -500, total: -500 },
  ],
  total: 6140,
};

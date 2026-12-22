import type {
  Asc606Bucket,
  CompanyId,
  CompanyProfile,
  CreditAccount,
  HybridQuote,
  MarginAccount,
  MigrationPhase,
  PackagingSimResult,
  ShadowInvoiceRow,
  StackLayer,
} from './types';

/** Illustrative demo data for the Hybrid Transition Workbench (Dec 2026). */

export const COMPANIES: readonly CompanyProfile[] = [
  {
    id: 'atlassian',
    name: 'Atlassian',
    shortName: 'ATL',
    tagline: 'PLG + enterprise multi-meter · Forge Billing',
    billingStack: 'In-house Forge Billing',
    cpqStack: 'Salesforce CPQ',
    erpStack: 'NetSuite',
    publicFacts: [
      'Usage-based pricing live Dec 3, 2026 across 5 non-fungible meters atop seats',
      'Rovo credits ~$0.01/credit; Automation ~$0.50/1k steps; CSM resolutions ~$1.00',
      'Hiring Principal PM, Usage Based Pricing',
    ],
  },
  {
    id: 'servicenow',
    name: 'ServiceNow',
    shortName: 'NOW',
    tagline: 'Enterprise sales-led · seats + Assist pools',
    billingStack: 'Enterprise billing (vendor not public)',
    cpqStack: 'Salesforce CPQ',
    erpStack: 'NetSuite / SAP',
    publicFacts: [
      'April 2026 Foundation / Advanced / Prime seats with prepaid Assist pools',
      'Q2 2026 AI consumption margin pressure flagged',
      'Hiring Director, Packaging & Monetization Strategy',
    ],
  },
  {
    id: 'asana',
    name: 'Asana',
    shortName: 'ASN',
    tagline: 'Multi-product rebundling · Zuora billing',
    billingStack: 'Zuora',
    cpqStack: 'Salesforce CPQ',
    erpStack: 'NetSuite / Zuora Revenue',
    publicFacts: [
      'Sept 2026 multi-product bundles; AI Studio on credits (not raw tokens)',
      'Pre–Sept 16, 2026 AI Studio contracts grandfathered',
      'Finance noted process harder than technology with Zuora co-development',
    ],
  },
] as const;

export function getCompany(id: CompanyId): CompanyProfile {
  const c = COMPANIES.find((x) => x.id === id);
  if (!c) throw new Error(`Unknown company ${id}`);
  return c;
}

const MARGIN_BY_COMPANY: Record<CompanyId, MarginAccount[]> = {
  atlassian: [
    {
      id: 'atl-1',
      name: 'Northstar Bank',
      segment: 'enterprise',
      monthlyRevenue: 184000,
      attributedCogs: 92000,
      feature: 'Rovo Chat',
      risk: 'watch',
    },
    {
      id: 'atl-2',
      name: 'Helix Robotics',
      segment: 'enterprise',
      monthlyRevenue: 96000,
      attributedCogs: 118000,
      feature: 'Jira Coding Agent',
      risk: 'negative',
    },
    {
      id: 'atl-3',
      name: 'Pixelwright Studio',
      segment: 'midmarket',
      monthlyRevenue: 28000,
      attributedCogs: 9100,
      feature: 'Automation steps',
      risk: 'healthy',
    },
    {
      id: 'atl-4',
      name: 'Orbit Labs PLG',
      segment: 'plg',
      monthlyRevenue: 6400,
      attributedCogs: 2100,
      feature: 'CSM resolutions',
      risk: 'healthy',
    },
  ],
  servicenow: [
    {
      id: 'now-1',
      name: 'Atlas Health System',
      segment: 'enterprise',
      monthlyRevenue: 420000,
      attributedCogs: 248000,
      feature: 'Assist · ITSM',
      risk: 'watch',
    },
    {
      id: 'now-2',
      name: 'Summit Municipal',
      segment: 'enterprise',
      monthlyRevenue: 210000,
      attributedCogs: 231000,
      feature: 'Assist · HRSD',
      risk: 'negative',
    },
    {
      id: 'now-3',
      name: 'Cedar Soft EX',
      segment: 'midmarket',
      monthlyRevenue: 54000,
      attributedCogs: 16200,
      feature: 'Assist · Employee Exp',
      risk: 'healthy',
    },
  ],
  asana: [
    {
      id: 'asn-1',
      name: 'BrightVector Ops',
      segment: 'enterprise',
      monthlyRevenue: 78000,
      attributedCogs: 31200,
      feature: 'AI Studio Pro',
      risk: 'healthy',
    },
    {
      id: 'asn-2',
      name: 'Quartz Marketing',
      segment: 'midmarket',
      monthlyRevenue: 22000,
      attributedCogs: 19800,
      feature: 'AI Teammates',
      risk: 'watch',
    },
    {
      id: 'asn-3',
      name: 'NovaSense Agency',
      segment: 'plg',
      monthlyRevenue: 4800,
      attributedCogs: 5600,
      feature: 'AI Studio Basic',
      risk: 'negative',
    },
  ],
};

const CREDITS_BY_COMPANY: Record<CompanyId, CreditAccount[]> = {
  atlassian: [
    {
      id: 'c-atl-1',
      name: 'Northstar Bank',
      poolLabel: 'Org Rovo pool',
      balance: 420000,
      softCapPct: 80,
      hardCap: 500000,
      burnRatePerDay: 18500,
      status: 'ok',
    },
    {
      id: 'c-atl-2',
      name: 'Helix Robotics',
      poolLabel: 'Automation steps',
      balance: 38000,
      softCapPct: 95,
      hardCap: 200000,
      burnRatePerDay: 22000,
      status: 'soft',
    },
    {
      id: 'c-atl-3',
      name: 'Pixelwright Studio',
      poolLabel: 'CSM resolutions',
      balance: 0,
      softCapPct: 90,
      hardCap: 50000,
      burnRatePerDay: 4100,
      status: 'hard',
    },
  ],
  servicenow: [
    {
      id: 'c-now-1',
      name: 'Atlas Health System',
      poolLabel: 'Assist prepaid',
      balance: 1_240_000,
      softCapPct: 85,
      hardCap: 2_000_000,
      burnRatePerDay: 52000,
      status: 'ok',
    },
    {
      id: 'c-now-2',
      name: 'Summit Municipal',
      poolLabel: 'Assist prepaid',
      balance: 96000,
      softCapPct: 90,
      hardCap: 800000,
      burnRatePerDay: 41000,
      status: 'soft',
    },
  ],
  asana: [
    {
      id: 'c-asn-1',
      name: 'BrightVector Ops',
      poolLabel: 'AI Studio Pro credits',
      balance: 186000,
      softCapPct: 80,
      hardCap: 250000,
      burnRatePerDay: 9200,
      status: 'ok',
    },
    {
      id: 'c-asn-2',
      name: 'Quartz Marketing',
      poolLabel: 'AI Studio Plus',
      balance: 12000,
      softCapPct: 95,
      hardCap: 80000,
      burnRatePerDay: 7800,
      status: 'soft',
    },
  ],
};

const QUOTES_BY_COMPANY: Record<CompanyId, HybridQuote[]> = {
  atlassian: [
    {
      id: 'q-atl-1',
      accountName: 'Northstar Bank',
      seats: 4200,
      expectedWorkflows: 180000,
      commitCredits: 2_500_000,
      grossMarginPct: 48,
      bookingComp: 62,
      drawdownComp: 38,
      status: 'draft',
      lines: [
        { label: 'Premium seats (annual)', amount: 1_260_000, kind: 'seat' },
        { label: 'Prepaid Rovo commit', amount: 250_000, kind: 'commit' },
        { label: 'Expected drawdown (12 mo)', amount: 210_000, kind: 'drawdown' },
        { label: 'Overage guardrail reserve', amount: 35_000, kind: 'overage' },
      ],
    },
  ],
  servicenow: [
    {
      id: 'q-now-1',
      accountName: 'Atlas Health System',
      seats: 8900,
      expectedWorkflows: 640000,
      commitCredits: 4_200_000,
      grossMarginPct: 41,
      bookingComp: 55,
      drawdownComp: 45,
      status: 'sent',
      lines: [
        { label: 'Prime seats', amount: 4_800_000, kind: 'seat' },
        { label: 'Assist prepaid pool', amount: 920_000, kind: 'commit' },
        { label: 'Projected Assist burn', amount: 780_000, kind: 'drawdown' },
        { label: 'Overage at list', amount: 140_000, kind: 'overage' },
      ],
    },
  ],
  asana: [
    {
      id: 'q-asn-1',
      accountName: 'BrightVector Ops',
      seats: 1100,
      expectedWorkflows: 52000,
      commitCredits: 420000,
      grossMarginPct: 54,
      bookingComp: 70,
      drawdownComp: 30,
      status: 'won',
      lines: [
        { label: 'Agentic Work Management seats', amount: 396_000, kind: 'seat' },
        { label: 'AI Studio Pro credits', amount: 84_000, kind: 'commit' },
        { label: 'Expected credit drawdown', amount: 72_000, kind: 'drawdown' },
        { label: 'Overage buffer', amount: 12_000, kind: 'overage' },
      ],
    },
  ],
};

const SHADOW_BY_COMPANY: Record<CompanyId, ShadowInvoiceRow[]> = {
  atlassian: [
    { id: 's1', accountName: 'Northstar Bank', liveTotal: 184220.11, shadowTotal: 184201.4, matchPct: 99.99 },
    { id: 's2', accountName: 'Helix Robotics', liveTotal: 96102.0, shadowTotal: 96088.2, matchPct: 99.986 },
    { id: 's3', accountName: 'Pixelwright Studio', liveTotal: 28110.5, shadowTotal: 28109.9, matchPct: 99.998 },
  ],
  servicenow: [
    { id: 's1', accountName: 'Atlas Health System', liveTotal: 512440.0, shadowTotal: 512401.2, matchPct: 99.992 },
    { id: 's2', accountName: 'Summit Municipal', liveTotal: 208880.0, shadowTotal: 208850.1, matchPct: 99.986 },
  ],
  asana: [
    { id: 's1', accountName: 'BrightVector Ops', liveTotal: 41220.0, shadowTotal: 41218.4, matchPct: 99.996 },
    { id: 's2', accountName: 'Quartz Marketing', liveTotal: 11840.0, shadowTotal: 11839.2, matchPct: 99.993 },
  ],
};

const ASC_BY_COMPANY: Record<CompanyId, Asc606Bucket[]> = {
  atlassian: [
    { id: 'a1', label: 'Deferred (prepaid credits)', amount: 2_400_000, sharePct: 46 },
    { id: 'a2', label: 'Drawdown recognized', amount: 1_680_000, sharePct: 32 },
    { id: 'a3', label: 'Breakage (expected)', amount: 420_000, sharePct: 8 },
    { id: 'a4', label: 'Overage / variable', amount: 720_000, sharePct: 14 },
  ],
  servicenow: [
    { id: 'a1', label: 'Deferred (Assist pools)', amount: 6_100_000, sharePct: 44 },
    { id: 'a2', label: 'Drawdown recognized', amount: 4_200_000, sharePct: 30 },
    { id: 'a3', label: 'Breakage (expected)', amount: 980_000, sharePct: 7 },
    { id: 'a4', label: 'Overage / variable', amount: 2_640_000, sharePct: 19 },
  ],
  asana: [
    { id: 'a1', label: 'Deferred (AI Studio)', amount: 980_000, sharePct: 40 },
    { id: 'a2', label: 'Drawdown recognized', amount: 860_000, sharePct: 35 },
    { id: 'a3', label: 'Breakage (expected)', amount: 180_000, sharePct: 7 },
    { id: 'a4', label: 'Overage / variable', amount: 440_000, sharePct: 18 },
  ],
};

const STACK_BY_COMPANY: Record<CompanyId, StackLayer[]> = {
  atlassian: [
    { layer: 'CRM / Comp', current: 'Salesforce + CaptivateIQ', proposed: 'Same + burn pacing webhooks' },
    { layer: 'CPQ', current: 'Salesforce CPQ', proposed: 'CPQ sidecar hybrid rate cards' },
    { layer: 'Billing', current: 'In-house Forge Billing', proposed: 'Workbench upstream of Forge' },
    { layer: 'Entitlements', current: 'Hardcoded tier flags', proposed: 'Sub-second credit ledger API' },
    { layer: 'ERP / Rev Rec', current: 'NetSuite + Excel close', proposed: 'ASC 606 schedule export' },
  ],
  servicenow: [
    { layer: 'CRM / Comp', current: 'Salesforce + Spiff', proposed: 'Same + Assist burn alerts' },
    { layer: 'CPQ', current: 'Salesforce CPQ', proposed: 'Commit-sizing sidecar' },
    { layer: 'Billing', current: 'Enterprise billing stack', proposed: 'Shadow rating → invoice handoff' },
    { layer: 'Entitlements', current: 'Edition + Assist flags', proposed: 'Soft/hard Assist caps' },
    { layer: 'ERP / Rev Rec', current: 'NetSuite / SAP + spreadsheets', proposed: 'Automated ASC 606 bridge' },
  ],
  asana: [
    { layer: 'CRM / Comp', current: 'Salesforce + QuotaPath', proposed: 'Same + credit pacing' },
    { layer: 'CPQ', current: 'Salesforce CPQ', proposed: 'Hybrid overlay quotes' },
    { layer: 'Billing', current: 'Zuora', proposed: 'Workbench → Zuora rated lines' },
    { layer: 'Entitlements', current: 'Bundle + credit checks', proposed: 'Pre-run estimator + caps' },
    { layer: 'ERP / Rev Rec', current: 'Zuora Revenue / NetSuite', proposed: 'Drawdown & breakage schedules' },
  ],
};

export const PACKAGING_RESULTS: PackagingSimResult[] = [
  {
    modelId: 'seats_pooled',
    label: 'Seats + pooled credits',
    arrDeltaPct: 8.4,
    nrrDeltaPct: 3.1,
    marginDeltaPts: 2.2,
    billShockOver20Pct: 11,
    note: 'Lowest admin friction; best for unified credit currencies.',
  },
  {
    modelId: 'multi_meter',
    label: 'Multi-meter allowances',
    arrDeltaPct: 6.1,
    nrrDeltaPct: 1.4,
    marginDeltaPts: 4.8,
    billShockOver20Pct: 18,
    note: 'Protects margin per meter; higher buyer complexity (Atlassian-like).',
  },
  {
    modelId: 'seat_uplift_assist',
    label: 'Seat uplift + Assist pool',
    arrDeltaPct: 12.6,
    nrrDeltaPct: 2.0,
    marginDeltaPts: -1.1,
    billShockOver20Pct: 24,
    note: 'Procurement pushback risk if Assist sizing is guesswork.',
  },
  {
    modelId: 'pepm_bundled',
    label: 'Bundled into PEPM (Gusto/Rippling style)',
    arrDeltaPct: 2.2,
    nrrDeltaPct: 0.4,
    marginDeltaPts: -6.5,
    billShockOver20Pct: 0,
    note: 'Bundling fails below ~48% AI GM at current inference COGS — metering required.',
  },
];

export const MIGRATION_PHASES: MigrationPhase[] = [
  {
    id: 'assessment',
    order: 0,
    name: 'Assessment & Baseline',
    window: 'Weeks 1–4',
    status: 'complete',
    activities:
      'Audit cohorts, CPQ SKUs, billing/ERP touchpoints, and AI telemetry; baseline per-account gross margin.',
    entryCriteria: ['Exec sponsor (CFO + Pricing)', 'Read-only warehouse + LLM bills'],
    exitCriteria: ['100% ARR segmented', 'Baseline COGS map approved'],
    owners: ['Head of Pricing', 'Data/Platform Eng', 'Finance'],
    rollback: 'N/A — read-only phase.',
  },
  {
    id: 'shadow',
    order: 1,
    name: 'Shadow Metering & Parallel Rating',
    window: 'Weeks 5–10',
    status: 'complete',
    activities:
      'Ingest live usage; shadow-rate hybrid cards; mock invoices and ASC 606 schedules.',
    entryCriteria: ['Telemetry pipeline live', 'Candidate packaging configured'],
    exitCriteria: ['≥2 cycles >99.95% shadow match', 'Finance signs mock ASC 606'],
    owners: ['Billing/Platform Eng', 'Pricing', 'Controller'],
    rollback: 'Toggle off ingestion — zero customer billing impact.',
  },
  {
    id: 'pilot',
    order: 2,
    name: 'Pilot Cohorts & GTM Enablement',
    window: 'Weeks 11–16',
    status: 'active',
    activities:
      'Launch hybrid to 1–2 cohorts; sidecar quoting, burn UI, soft/hard caps, pilot comp rules.',
    entryCriteria: ['Phase 1 exit', 'Credit ledger API live', 'Sales trained'],
    exitCriteria: ['≥95% pilot invoice accuracy', 'Zero unresolved bill-shock'],
    owners: ['Pricing', 'RevOps', 'Sales Leadership', 'Product'],
    rollback: 'Soft-cap grace mode; revert pilots to flat included allowance.',
  },
  {
    id: 'contract',
    order: 3,
    name: 'Contract Migration & Grandfathering',
    window: 'Months 5–9',
    status: 'upcoming',
    activities:
      'Dual-stack coexistence; freeze legacy order forms; migrate on natural renewals.',
    entryCriteria: ['Pilot sign-off', 'Legal hybrid addendum approved'],
    exitCriteria: ['100% net-new on hybrid', 'Renewal migration queue active'],
    owners: ['RevOps', 'Legal/Deal Desk', 'CS', 'Finance'],
    rollback: 'Keep grandfathered seat policy one additional term.',
  },
  {
    id: 'cutover',
    order: 4,
    name: 'Production Cutover & Finance Automation',
    window: 'Months 10–12',
    status: 'upcoming',
    activities:
      'Cut over enterprise & PLG to live ledger, billing handoff, and ERP ASC 606 posting.',
    entryCriteria: ['>80% ARR migrated/scheduled', 'Auditor review of schedules'],
    exitCriteria: ['Close without usage spreadsheets', 'Caps on 100% metered accounts'],
    owners: ['CFO/Controller', 'Billing Ops', 'Platform Eng'],
    rollback: 'Pause ERP journals; fall back to shadow-ledger export.',
  },
  {
    id: 'decommission',
    order: 5,
    name: 'Legacy Decommission & Continuous Iteration',
    window: 'Month 12+',
    status: 'upcoming',
    activities:
      'Retire legacy scripts and Excel calculators; continuous rate-card recalibration.',
    entryCriteria: ['Zero accounts on retired scripts', 'Two clean automated closes'],
    exitCriteria: ['Rate-card launch <2 weeks without CPQ rewrite'],
    owners: ['Head of Pricing', 'RevOps', 'Platform Eng'],
    rollback: 'Enforce CPQ margin-guardrail approval gates.',
  },
];

export function marginAccountsFor(companyId: CompanyId): MarginAccount[] {
  return MARGIN_BY_COMPANY[companyId].map((a) => ({ ...a }));
}

export function creditsFor(companyId: CompanyId): CreditAccount[] {
  return CREDITS_BY_COMPANY[companyId].map((a) => ({ ...a }));
}

export function quotesFor(companyId: CompanyId): HybridQuote[] {
  return QUOTES_BY_COMPANY[companyId].map((q) => ({
    ...q,
    lines: q.lines.map((l) => ({ ...l })),
  }));
}

export function shadowRowsFor(companyId: CompanyId): ShadowInvoiceRow[] {
  return SHADOW_BY_COMPANY[companyId].map((r) => ({ ...r }));
}

export function asc606For(companyId: CompanyId): Asc606Bucket[] {
  return ASC_BY_COMPANY[companyId].map((b) => ({ ...b }));
}

export function stackFor(companyId: CompanyId): StackLayer[] {
  return STACK_BY_COMPANY[companyId].map((s) => ({ ...s }));
}

export function readinessPct(companyId: CompanyId): number {
  if (companyId === 'atlassian') return 58;
  if (companyId === 'servicenow') return 46;
  return 62;
}

export function portfolioGrossMarginPct(companyId: CompanyId): number {
  const rows = MARGIN_BY_COMPANY[companyId];
  const rev = rows.reduce((s, r) => s + r.monthlyRevenue, 0);
  const cogs = rows.reduce((s, r) => s + r.attributedCogs, 0);
  if (rev <= 0) return 0;
  return Math.round(((rev - cogs) / rev) * 1000) / 10;
}

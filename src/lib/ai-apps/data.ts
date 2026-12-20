/**
 * Seed catalog, accounts, sessions, invoices for Perplexity + Cognition demo.
 * Rates verified Dec 17, 2026 from official pricing pages (PRD §§1.1–1.2).
 */

import type {
  AiAppsAccount,
  AiAppsInvoice,
  BudgetNode,
  CompanyId,
  CrossSellOpp,
  ExperimentVariant,
  HybridQuote,
  ModelCogsRow,
  QuotaEnvelope,
  RepoBillingRule,
  SeatSku,
  SessionEvent,
  ToolMeter,
} from './types';
import { SHARE_OF_WALLET_THRESHOLD } from './pricing';

/** @deprecated Prefer ProductConfig from `./product` — kept for seed docs */
export const BRAND = {
  name: 'AI Applications Monetization',
  tagline: 'Seats, credits, ACUs — one margin view.',
  companies: {
    perplexity: { id: 'perplexity' as const, label: 'Perplexity', short: 'PPLX' },
    cognition: { id: 'cognition' as const, label: 'Cognition', short: 'DEVIN' },
  },
} as const;

export const SEAT_SKUS: SeatSku[] = [
  {
    id: 'pplx-free',
    company: 'perplexity',
    name: 'Free',
    monthlyPrice: 0,
    annualPrice: 0,
    includedCreditsOrAcus: 0,
    unit: 'quota',
    notes: '3 Pro Searches/day; 1 Research/mo',
  },
  {
    id: 'pplx-pro',
    company: 'perplexity',
    name: 'Pro',
    monthlyPrice: 20,
    annualPrice: 200,
    includedCreditsOrAcus: 4000,
    unit: 'credits',
    notes: 'One-time 4,000 bonus credits',
  },
  {
    id: 'pplx-max',
    company: 'perplexity',
    name: 'Max',
    monthlyPrice: 200,
    annualPrice: 2000,
    includedCreditsOrAcus: 10000,
    unit: 'credits',
    notes: 'Extra credits $1 / 100',
  },
  {
    id: 'pplx-ent-pro',
    company: 'perplexity',
    name: 'Enterprise Pro',
    monthlyPrice: 40,
    annualPrice: 400,
    includedCreditsOrAcus: 1500,
    unit: 'credits',
    notes: 'Proposed pooled 1,500 credits/seat; mixable with Ent Max',
  },
  {
    id: 'pplx-ent-max',
    company: 'perplexity',
    name: 'Enterprise Max',
    monthlyPrice: 325,
    annualPrice: 3250,
    includedCreditsOrAcus: 10000,
    unit: 'credits',
  },
  {
    id: 'cog-free',
    company: 'cognition',
    name: 'Free',
    monthlyPrice: 0,
    annualPrice: 0,
    includedCreditsOrAcus: 0,
    unit: 'quota',
  },
  {
    id: 'cog-pro',
    company: 'cognition',
    name: 'Pro',
    monthlyPrice: 20,
    annualPrice: 200,
    includedCreditsOrAcus: 0,
    unit: 'quota',
    notes: 'Daily/weekly quotas; BYO ChatGPT',
  },
  {
    id: 'cog-max',
    company: 'cognition',
    name: 'Max',
    monthlyPrice: 200,
    annualPrice: 2000,
    includedCreditsOrAcus: 0,
    unit: 'quota',
    notes: '~6x Pro weekly quotas; Devin Bots',
  },
  {
    id: 'cog-teams-devin',
    company: 'cognition',
    name: 'Teams (Devin)',
    monthlyPrice: 80,
    annualPrice: 800,
    includedCreditsOrAcus: 0,
    unit: 'credits',
    notes: 'Shared on-demand credit pool ≤100 members',
  },
  {
    id: 'cog-teams-windsurf',
    company: 'cognition',
    name: 'Teams (Windsurf)',
    monthlyPrice: 40,
    annualPrice: 400,
    includedCreditsOrAcus: 10,
    unit: 'acus',
    notes: 'Proposed 10 pooled ACUs/seat hybrid',
  },
  {
    id: 'cog-enterprise',
    company: 'cognition',
    name: 'Enterprise (ACU)',
    monthlyPrice: 0,
    annualPrice: 0,
    includedCreditsOrAcus: 0,
    unit: 'acus',
    notes: 'Custom ACU order form + hierarchical Budgets',
  },
];

export const TOOL_METERS: ToolMeter[] = [
  {
    id: 'web_search',
    company: 'perplexity',
    name: 'web_search',
    unit: 'call',
    listPrice: 0.0025,
    cogs: 0.0008,
    notes: '$2.50 / 1K',
  },
  {
    id: 'fast_search',
    company: 'perplexity',
    name: 'Fast Search',
    unit: 'call',
    listPrice: 0.001,
    cogs: 0.0003,
    notes: '$1 / 1K',
  },
  {
    id: 'image_search',
    company: 'perplexity',
    name: 'image_search',
    unit: 'call',
    listPrice: 0.0025,
    cogs: 0.0008,
  },
  {
    id: 'fetch_url',
    company: 'perplexity',
    name: 'fetch_url',
    unit: 'call',
    listPrice: 0.0005,
    cogs: 0.00015,
  },
  {
    id: 'people_search',
    company: 'perplexity',
    name: 'people_search',
    unit: 'call',
    listPrice: 0.005,
    cogs: 0.0015,
  },
  {
    id: 'finance_search',
    company: 'perplexity',
    name: 'finance_search',
    unit: 'call',
    listPrice: 0.005,
    cogs: 0.0015,
  },
  {
    id: 'sandbox_20m',
    company: 'perplexity',
    name: 'sandbox (20-min block)',
    unit: 'block',
    listPrice: 0.03,
    cogs: 0.018,
    notes: '+ $0.001/inv SDK search',
  },
  {
    id: 'search_api',
    company: 'perplexity',
    name: 'Search API',
    unit: '1k reqs',
    listPrice: 5,
    cogs: 1.5,
  },
  {
    id: 'context_api',
    company: 'perplexity',
    name: 'Context API',
    unit: '1k URLs',
    listPrice: 1,
    cogs: 0.3,
  },
  {
    id: 'acu',
    company: 'cognition',
    name: 'Agent Compute Unit (ACU)',
    unit: 'ACU',
    listPrice: 2,
    cogs: 0.78,
    notes: 'Proposed hybrid overage; Enterprise order form',
  },
  {
    id: 'devin_review',
    company: 'cognition',
    name: 'Devin Review trigger',
    unit: 'run',
    listPrice: 0.15,
    cogs: 0.09,
  },
];

export const MODEL_COGS: ModelCogsRow[] = [
  {
    id: 'pplx-auto',
    company: 'perplexity',
    model: 'perplexity/auto',
    vendor: 'Multi',
    listPer1MIn: 2,
    listPer1MOut: 8,
    cogsPer1MIn: 0.9,
    cogsPer1MOut: 3.2,
  },
  {
    id: 'pplx-sonar',
    company: 'perplexity',
    model: 'sonar',
    vendor: 'Perplexity',
    listPer1MIn: 1,
    listPer1MOut: 1,
    cogsPer1MIn: 0.35,
    cogsPer1MOut: 0.35,
  },
  {
    id: 'cog-claude',
    company: 'cognition',
    model: 'claude-opus-proxy',
    vendor: 'Anthropic',
    listPer1MIn: 15,
    listPer1MOut: 75,
    cogsPer1MIn: 15,
    cogsPer1MOut: 75,
  },
  {
    id: 'cog-swe-free',
    company: 'cognition',
    model: 'Free SWE',
    vendor: 'Cognition',
    listPer1MIn: 0.2,
    listPer1MOut: 0.2,
    cogsPer1MIn: 0.08,
    cogsPer1MOut: 0.08,
  },
  {
    id: 'cog-gpt',
    company: 'cognition',
    model: 'gpt-5.4-proxy',
    vendor: 'OpenAI',
    listPer1MIn: 5,
    listPer1MOut: 20,
    cogsPer1MIn: 5,
    cogsPer1MOut: 20,
  },
];

export const QUOTA_ENVELOPES: QuotaEnvelope[] = [
  {
    id: 'ws-pro',
    company: 'cognition',
    plan: 'Windsurf Pro',
    dailyMin: 7,
    dailyMax: 27,
    weeklyMin: 40,
    weeklyMax: 120,
    label: 'Premium Plus msg/day (published range)',
  },
  {
    id: 'ws-max',
    company: 'cognition',
    plan: 'Windsurf Max',
    dailyMin: 42,
    dailyMax: 170,
    weeklyMin: 250,
    weeklyMax: 900,
    label: '~6x Pro weekly quotas',
  },
  {
    id: 'pplx-pro-search',
    company: 'perplexity',
    plan: 'Pro',
    dailyMin: 1,
    dailyMax: 1,
    weeklyMin: 7,
    weeklyMax: 7,
    label: 'Daily Pro Search + Deep Research',
  },
];

export const SAMPLE_ACCOUNTS: AiAppsAccount[] = [
  {
    id: 'acct-northstar',
    company: 'perplexity',
    name: 'Northstar Analytics',
    segment: 'enterprise',
    seats: [
      { skuId: 'pplx-ent-pro', quantity: 40, unitPrice: 40 },
      { skuId: 'pplx-ent-max', quantity: 10, unitPrice: 325 },
    ],
    mrr: 4850,
    priorMrr: 3200,
    nrr: 151,
    blendedGm: 0.78,
    marginCohort: 'healthy',
    invertedSeatShare: 0.02,
    poolUtilization: 0.74,
    surfaces: ['Pro Web', 'Comet', 'Agent API'],
    shareOfWallet: 42,
    competitorSpendMonthly: 6800,
    domain: 'northstar.io',
  },
  {
    id: 'acct-beacon',
    company: 'perplexity',
    name: 'Beacon Labs',
    segment: 'plg',
    seats: [{ skuId: 'pplx-pro', quantity: 18, unitPrice: 20 }],
    mrr: 360,
    priorMrr: 280,
    nrr: 128,
    blendedGm: 0.38,
    marginCohort: 'margin_inverted',
    invertedSeatShare: 0.44,
    poolUtilization: 0.96,
    surfaces: ['Pro Web'],
    shareOfWallet: 18,
    competitorSpendMonthly: 2200,
    domain: 'beaconlabs.com',
  },
  {
    id: 'acct-orbit-pplx',
    company: 'perplexity',
    name: 'Orbit Media',
    segment: 'teams',
    seats: [
      { skuId: 'pplx-max', quantity: 6, unitPrice: 200 },
      { skuId: 'pplx-pro', quantity: 12, unitPrice: 20 },
    ],
    mrr: 1440,
    priorMrr: 1100,
    nrr: 131,
    blendedGm: 0.55,
    marginCohort: 'compressed',
    invertedSeatShare: 0.11,
    poolUtilization: 0.88,
    surfaces: ['Max', 'Comet'],
    shareOfWallet: 35,
    competitorSpendMonthly: 3100,
    domain: 'orbit.media',
  },
  {
    id: 'acct-helix-eng',
    company: 'cognition',
    name: 'Helix Engineering',
    segment: 'enterprise',
    seats: [{ skuId: 'cog-teams-windsurf', quantity: 50, unitPrice: 40 }],
    mrr: 2300,
    priorMrr: 1800,
    nrr: 142,
    blendedGm: 0.78,
    marginCohort: 'healthy',
    invertedSeatShare: 0.04,
    poolUtilization: 0.81,
    surfaces: ['Windsurf', 'Devin Cloud', 'Devin Review'],
    shareOfWallet: 48,
    competitorSpendMonthly: 4200,
    domain: 'helix.eng',
  },
  {
    id: 'acct-pixel-dev',
    company: 'cognition',
    name: 'Pixel Forge Dev',
    segment: 'teams',
    seats: [{ skuId: 'cog-pro', quantity: 22, unitPrice: 20 }],
    mrr: 440,
    priorMrr: 300,
    nrr: 146,
    blendedGm: 0.32,
    marginCohort: 'margin_inverted',
    invertedSeatShare: 0.36,
    poolUtilization: 0.93,
    surfaces: ['Windsurf'],
    shareOfWallet: 22,
    competitorSpendMonthly: 1900,
    domain: 'pixelforge.dev',
  },
  {
    id: 'acct-lumen-soft',
    company: 'cognition',
    name: 'Lumen Software',
    segment: 'enterprise',
    seats: [
      { skuId: 'cog-teams-windsurf', quantity: 80, unitPrice: 40 },
      { skuId: 'cog-max', quantity: 5, unitPrice: 200 },
    ],
    mrr: 4200,
    priorMrr: 2900,
    nrr: 145,
    blendedGm: 0.71,
    marginCohort: 'healthy',
    invertedSeatShare: 0.03,
    poolUtilization: 0.67,
    surfaces: ['Windsurf', 'Devin Cloud', 'CLI', 'Review'],
    shareOfWallet: 58,
    competitorSpendMonthly: 2800,
    domain: 'lumensoft.com',
  },
];

export const BUDGET_TREES: Record<CompanyId, BudgetNode[]> = {
  perplexity: [
    {
      id: 'b-ns-acct',
      level: 'account',
      name: 'Northstar Analytics',
      parentId: null,
      capacity: 75000,
      spent: 55200,
      unit: 'credits',
      hardCap: false,
    },
    {
      id: 'b-ns-research',
      level: 'team',
      name: 'Research',
      parentId: 'b-ns-acct',
      capacity: 40000,
      spent: 31000,
      unit: 'credits',
      hardCap: true,
    },
    {
      id: 'b-ns-gtm',
      level: 'team',
      name: 'GTM Ops',
      parentId: 'b-ns-acct',
      capacity: 25000,
      spent: 18200,
      unit: 'credits',
      hardCap: true,
    },
    {
      id: 'b-ns-u1',
      level: 'user',
      name: 'a.chen@northstar.io',
      parentId: 'b-ns-research',
      capacity: 8000,
      spent: 7200,
      unit: 'credits',
      hardCap: true,
    },
  ],
  cognition: [
    {
      id: 'b-hx-acct',
      level: 'account',
      name: 'Helix Engineering',
      parentId: null,
      capacity: 500,
      spent: 405,
      unit: 'acus',
      hardCap: false,
    },
    {
      id: 'b-hx-platform',
      level: 'team',
      name: 'Platform',
      parentId: 'b-hx-acct',
      capacity: 280,
      spent: 240,
      unit: 'acus',
      hardCap: true,
    },
    {
      id: 'b-hx-mobile',
      level: 'team',
      name: 'Mobile',
      parentId: 'b-hx-acct',
      capacity: 160,
      spent: 110,
      unit: 'acus',
      hardCap: true,
    },
    {
      id: 'b-hx-u1',
      level: 'user',
      name: 'j.park@helix.eng',
      parentId: 'b-hx-platform',
      capacity: 45,
      spent: 41,
      unit: 'acus',
      hardCap: true,
    },
  ],
};

export const REPO_RULES: RepoBillingRule[] = [
  {
    id: 'rr1',
    repo: 'helix/platform-api',
    billTo: 'Platform',
    triggerPolicy: 'pr_opened',
    monthlyCapAcus: 120,
  },
  {
    id: 'rr2',
    repo: 'helix/mobile-ios',
    billTo: 'Mobile',
    triggerPolicy: 'every_commit',
    monthlyCapAcus: 80,
  },
  {
    id: 'rr3',
    repo: 'helix/docs',
    billTo: 'Platform',
    triggerPolicy: 'manual',
    monthlyCapAcus: 20,
  },
];

export const SAMPLE_SESSIONS: SessionEvent[] = [
  {
    id: 'sev-1',
    company: 'perplexity',
    accountId: 'acct-northstar',
    sessionId: 'sess-pplx-8821',
    surface: 'Agent API',
    meter: 'tokens',
    quantity: 2.4,
    unit: 'M tokens',
    revenue: 12.8,
    cogs: 4.2,
    modelId: 'perplexity/auto',
    failed: false,
    meta: 'model=perplexity/auto; tools=web_search×6; tier=standard',
    ts: '2026-12-16T14:22:00Z',
  },
  {
    id: 'sev-2',
    company: 'perplexity',
    accountId: 'acct-northstar',
    sessionId: 'sess-pplx-8821',
    surface: 'Agent API',
    meter: 'web_search',
    quantity: 6,
    unit: 'calls',
    revenue: 0.015,
    cogs: 0.0048,
    failed: false,
    meta: 'tool=web_search; zdr=counts_only',
    ts: '2026-12-16T14:22:10Z',
  },
  {
    id: 'sev-3',
    company: 'perplexity',
    accountId: 'acct-northstar',
    sessionId: 'sess-pplx-8821',
    surface: 'Agent API',
    meter: 'sandbox_20m',
    quantity: 1,
    unit: 'block',
    revenue: 0.03,
    cogs: 0.018,
    failed: false,
    meta: 'sandbox_block=20m; boot=ok',
    ts: '2026-12-16T14:25:00Z',
  },
  {
    id: 'sev-4',
    company: 'perplexity',
    accountId: 'acct-beacon',
    sessionId: 'sess-pplx-4401',
    surface: 'Pro Web',
    meter: 'tokens',
    quantity: 8.1,
    unit: 'M tokens',
    revenue: 0,
    cogs: 48.6,
    modelId: 'claude-opus-proxy',
    failed: false,
    meta: 'flat_seat=pro; model=frontier; margin_inverted=true',
    ts: '2026-12-15T09:10:00Z',
  },
  {
    id: 'sev-5',
    company: 'perplexity',
    accountId: 'acct-northstar',
    sessionId: 'sess-pplx-9002',
    surface: 'Search API',
    meter: 'search_api',
    quantity: 1,
    unit: 'req',
    revenue: 0,
    cogs: 0,
    failed: true,
    meta: 'failed_search=true; zero_bill=true',
    ts: '2026-12-16T11:01:00Z',
  },
  {
    id: 'sev-6',
    company: 'cognition',
    accountId: 'acct-helix-eng',
    sessionId: 'sess-dev-221',
    surface: 'Devin Cloud',
    meter: 'acu',
    quantity: 4.2,
    unit: 'ACU',
    revenue: 8.4,
    cogs: 3.28,
    failed: false,
    meta: 'surface=devin_cloud; concurrent=3; zdr=counts_only',
    ts: '2026-12-16T16:40:00Z',
  },
  {
    id: 'sev-7',
    company: 'cognition',
    accountId: 'acct-helix-eng',
    sessionId: 'sess-rev-88',
    surface: 'Devin Review',
    meter: 'devin_review',
    quantity: 12,
    unit: 'runs',
    revenue: 1.8,
    cogs: 1.08,
    failed: false,
    meta: 'trigger=pr_opened; repo=helix/platform-api',
    ts: '2026-12-16T18:02:00Z',
  },
  {
    id: 'sev-8',
    company: 'cognition',
    accountId: 'acct-pixel-dev',
    sessionId: 'sess-ws-55',
    surface: 'Windsurf',
    meter: 'tokens',
    quantity: 3.5,
    unit: 'M tokens',
    revenue: 0,
    cogs: 52.5,
    modelId: 'claude-opus-proxy',
    failed: false,
    meta: 'flat_seat=pro; ide_only=true; margin_inverted=true',
    ts: '2026-12-14T20:15:00Z',
  },
];

export const SAMPLE_QUOTES: HybridQuote[] = [
  {
    id: 'q-ns-2026',
    company: 'perplexity',
    accountName: 'Northstar Analytics',
    seats: [
      { skuId: 'pplx-ent-pro', name: 'Enterprise Pro', quantity: 40, unitPrice: 40 },
      { skuId: 'pplx-ent-max', name: 'Enterprise Max', quantity: 10, unitPrice: 325 },
    ],
    poolCommitMonthly: 0,
    overageEstimateMonthly: 220,
    status: 'draft',
  },
  {
    id: 'q-hx-2026',
    company: 'cognition',
    accountName: 'Helix Engineering',
    seats: [
      {
        skuId: 'cog-teams-windsurf',
        name: 'Teams (Windsurf) + pooled ACUs',
        quantity: 50,
        unitPrice: 40,
      },
    ],
    poolCommitMonthly: 0,
    overageEstimateMonthly: 300,
    status: 'draft',
  },
];

export const SAMPLE_INVOICES: AiAppsInvoice[] = [
  {
    id: 'inv-ns-2026-11',
    company: 'perplexity',
    accountId: 'acct-northstar',
    accountName: 'Northstar Analytics',
    period: '2026-11',
    status: 'paid',
    lines: [
      {
        id: 'il1',
        description: '40 × Enterprise Pro seats',
        source: 'seat',
        quantity: 40,
        unit: 'seat-mo',
        amount: 1600,
        eventIds: [],
        contractVersion: 'pplx-ent-v3',
        cogsSnapshot: 480,
      },
      {
        id: 'il2',
        description: '10 × Enterprise Max seats',
        source: 'seat',
        quantity: 10,
        unit: 'seat-mo',
        amount: 3250,
        eventIds: [],
        contractVersion: 'pplx-ent-v3',
        cogsSnapshot: 975,
      },
      {
        id: 'il3',
        description: 'Agent credit overage (220 × $1/100)',
        source: 'overage',
        quantity: 220,
        unit: '100-credits',
        amount: 220,
        eventIds: ['sev-1', 'sev-2', 'sev-3'],
        contractVersion: 'pplx-ent-v3',
        cogsSnapshot: 74.8,
      },
    ],
  },
  {
    id: 'inv-hx-2026-11',
    company: 'cognition',
    accountId: 'acct-helix-eng',
    accountName: 'Helix Engineering',
    period: '2026-11',
    status: 'open',
    lines: [
      {
        id: 'cl1',
        description: '50 × Windsurf Teams seats',
        source: 'seat',
        quantity: 50,
        unit: 'seat-mo',
        amount: 2000,
        eventIds: [],
        contractVersion: 'cog-hybrid-v1',
        cogsSnapshot: 600,
      },
      {
        id: 'cl2',
        description: 'ACU overage (150 × $2)',
        source: 'overage',
        quantity: 150,
        unit: 'ACU',
        amount: 300,
        eventIds: ['sev-6', 'sev-7'],
        contractVersion: 'cog-hybrid-v1',
        cogsSnapshot: 117,
      },
    ],
  },
];

export const EXPERIMENTS: ExperimentVariant[] = [
  {
    id: 'exp-pplx-a',
    company: 'perplexity',
    name: 'A · Soft throttle at 65% COGS envelope',
    conversion: 0.048,
    arpuLift: 0.12,
    gm: 0.81,
    guardrail: 'pass',
  },
  {
    id: 'exp-pplx-b',
    company: 'perplexity',
    name: 'B · Hard overage at Agent API rates (no routing)',
    conversion: 0.031,
    arpuLift: 0.22,
    gm: 0.61,
    guardrail: 'watch',
  },
  {
    id: 'exp-pplx-c',
    company: 'perplexity',
    name: 'C · Route to Fast Search / Sonar earlier',
    conversion: 0.055,
    arpuLift: 0.09,
    gm: 0.84,
    guardrail: 'pass',
  },
  {
    id: 'exp-cog-a',
    company: 'cognition',
    name: 'A · Soft throttle at 65% COGS envelope',
    conversion: 0.048,
    arpuLift: 0.12,
    gm: 0.81,
    guardrail: 'pass',
  },
  {
    id: 'exp-cog-b',
    company: 'cognition',
    name: 'B · Hard ACU overage at list (no routing)',
    conversion: 0.031,
    arpuLift: 0.22,
    gm: 0.61,
    guardrail: 'watch',
  },
  {
    id: 'exp-cog-c',
    company: 'cognition',
    name: 'C · Route to Free SWE earlier',
    conversion: 0.055,
    arpuLift: 0.09,
    gm: 0.84,
    guardrail: 'pass',
  },
];

export function experimentsFor(company: CompanyId): ExperimentVariant[] {
  return EXPERIMENTS.filter((e) => e.company === company);
}

export function accountsFor(company: CompanyId): AiAppsAccount[] {
  return SAMPLE_ACCOUNTS.filter((a) => a.company === company);
}

export function buildCrossSellOpportunities(company?: CompanyId): CrossSellOpp[] {
  const accounts = company ? accountsFor(company) : SAMPLE_ACCOUNTS;
  const opps: CrossSellOpp[] = [];

  for (const a of accounts) {
    if (a.segment === 'plg' && a.domain) {
      opps.push({
        accountId: a.id,
        accountName: a.name,
        company: a.company,
        type: 'domain_consolidation',
        pitch: `Consolidate shadow-IT Pro seats on ${a.domain} into Enterprise`,
        incrementalMrr: Math.round(a.mrr * 1.8),
      });
    }
    if (a.company === 'cognition' && a.surfaces.includes('Windsurf') && !a.surfaces.includes('Devin Cloud')) {
      opps.push({
        accountId: a.id,
        accountName: a.name,
        company: a.company,
        type: 'ide_to_cloud',
        pitch: 'Attach Devin Cloud + Review to IDE seats',
        incrementalMrr: Math.round(a.mrr * 0.9),
      });
    }
    if (a.company === 'perplexity' && a.marginCohort === 'margin_inverted') {
      opps.push({
        accountId: a.id,
        accountName: a.name,
        company: a.company,
        type: 'max_upgrade',
        pitch: 'Upgrade inverted Pro seats to Max / Ent Hybrid with routing',
        incrementalMrr: Math.round(a.mrr * 2.5),
      });
    }
    if (
      a.company === 'perplexity' &&
      !a.surfaces.some((s) => s.toLowerCase().includes('api'))
    ) {
      opps.push({
        accountId: a.id,
        accountName: a.name,
        company: a.company,
        type: 'api_attach',
        pitch: 'Attach Agent / Search API to seat subscription',
        incrementalMrr: Math.round(a.mrr * 0.45),
      });
    }
  }

  return opps.sort((a, b) => b.incrementalMrr - a.incrementalMrr);
}

export function buildVolumeOpportunities(company?: CompanyId) {
  return (company ? accountsFor(company) : SAMPLE_ACCOUNTS)
    .filter((a) => a.shareOfWallet < SHARE_OF_WALLET_THRESHOLD)
    .map((a) => {
      const total = a.mrr / (a.shareOfWallet / 100);
      return {
        accountId: a.id,
        accountName: a.name,
        company: a.company,
        shareOfWallet: a.shareOfWallet,
        headroomTo50: Math.round(Math.max(0, total * 0.5 - a.mrr)),
        competitorSpendMonthly: a.competitorSpendMonthly,
      };
    })
    .sort((a, b) => b.headroomTo50 - a.headroomTo50);
}

export function buildHighGrowth(company?: CompanyId) {
  return (company ? accountsFor(company) : SAMPLE_ACCOUNTS)
    .map((a) => ({
      accountId: a.id,
      accountName: a.name,
      company: a.company,
      qoqGrowth: a.priorMrr > 0 ? (a.mrr - a.priorMrr) / a.priorMrr : 0,
      absoluteGrowth: a.mrr - a.priorMrr,
      mrr: a.mrr,
    }))
    .filter((c) => c.qoqGrowth >= 0.25)
    .sort((a, b) => b.absoluteGrowth - a.absoluteGrowth);
}

export function getSalesOpportunityHighlightSummary(company?: CompanyId, topN = 3) {
  const cross = buildCrossSellOpportunities(company);
  const volume = buildVolumeOpportunities(company);
  const growth = buildHighGrowth(company);

  type Opp = {
    type: string;
    customerId: string;
    customerName: string;
    detail: string;
    value: number;
  };

  const merged: Opp[] = [
    ...cross.map((c) => ({
      type: c.type,
      customerId: c.accountId,
      customerName: c.accountName,
      detail: c.pitch,
      value: c.incrementalMrr,
    })),
    ...volume.map((v) => ({
      type: 'volume',
      customerId: v.accountId,
      customerName: v.accountName,
      detail:
        v.company === 'perplexity'
          ? `${v.shareOfWallet}% SoW vs ChatGPT and other AI search/answer tools`
          : `${v.shareOfWallet}% SoW vs Cursor, GitHub Copilot, and Claude Code`,
      value: v.headroomTo50,
    })),
    ...growth.map((g) => ({
      type: 'high_growth',
      customerId: g.accountId,
      customerName: g.accountName,
      detail: `+${Math.round(g.qoqGrowth * 100)}% QoQ`,
      value: g.absoluteGrowth,
    })),
  ].sort((a, b) => b.value - a.value);

  return {
    crossSellCustomerCount: new Set(cross.map((c) => c.accountId)).size,
    crossSellIncrementalTotal: cross.reduce((s, c) => s + c.incrementalMrr, 0),
    volumeCustomerCount: volume.length,
    volumeHeadroomTo50Total: volume.reduce((s, v) => s + v.headroomTo50, 0),
    highGrowthCustomerCount: growth.length,
    highGrowthAbsoluteTotal: growth.reduce((s, g) => s + g.absoluteGrowth, 0),
    topOpportunities: merged.slice(0, topN),
  };
}

export function revenueByProduct(company: CompanyId) {
  if (company === 'perplexity') {
    return [
      { name: 'Enterprise Pro/Max seats', revenue: 285000, gm: 0.76 },
      { name: 'Pro / Max consumer', revenue: 142000, gm: 0.48 },
      { name: 'Sonar / Agent API', revenue: 98000, gm: 0.62 },
      { name: 'Comet / Computer', revenue: 41000, gm: 0.55 },
      { name: 'Search / Context APIs', revenue: 28000, gm: 0.7 },
    ];
  }
  return [
    { name: 'Windsurf seats', revenue: 210000, gm: 0.72 },
    { name: 'Devin Cloud / ACUs', revenue: 186000, gm: 0.68 },
    { name: 'Devin Review', revenue: 54000, gm: 0.58 },
    { name: 'Teams credit pools', revenue: 47000, gm: 0.64 },
    { name: 'Max / Pro self-serve', revenue: 39000, gm: 0.41 },
  ];
}

export function cohortCounts(company?: CompanyId) {
  const accounts = company ? accountsFor(company) : SAMPLE_ACCOUNTS;
  return {
    healthy: accounts.filter((a) => a.marginCohort === 'healthy').length,
    compressed: accounts.filter((a) => a.marginCohort === 'compressed').length,
    margin_inverted: accounts.filter((a) => a.marginCohort === 'margin_inverted').length,
  };
}


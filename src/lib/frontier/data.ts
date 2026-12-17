/**
 * Seed catalog, accounts, agent runs, invoices for SpaceXAI + GrokBot Frontier demo.
 * Rates published Dec 17, 2026 from docs.grok.com / grok.com/pricing.
 */

import type {
  AgentRun,
  CrossSellOpportunity,
  FrontierAccount,
  FrontierInvoice,
  FrontierQuote,
  HighGrowthCustomer,
  ModelRateCard,
  PriceBookVersion,
  PriceModifier,
  SeatPlan,
  ToolPrice,
  VolumeOpportunity,
} from './types';
import { SEAT_MONTHLY, usdToCredits } from './pricing';

export const BRAND = {
  name: 'SpaceXAI + GrokBot Monetization',
  tagline: 'One commit. Every Grok surface.',
  company: 'SpaceXAI',
} as const;

export const PRICE_BOOK_VERSIONS: PriceBookVersion[] = [
  {
    id: 'pb-2026-12-17',
    label: 'Published Dec 17, 2026',
    effectiveDate: '2026-12-17',
    status: 'published',
  },
  {
    id: 'pb-draft-2027-01-01',
    label: 'Draft — Jan 1, 2027 Fast + Batch deepen',
    effectiveDate: '2027-01-01',
    status: 'draft',
  },
];

/** Published Grok 4.x rate cards ($ per 1M tokens). */
export const MODEL_RATE_CARDS: ModelRateCard[] = [
  {
    id: 'grok-4.7',
    name: 'grok-4.7 (flagship)',
    contextWindow: 500_000,
    rates: {
      input: 2.0,
      cached: 0.5,
      output: 6.0,
      longInput: 4.0,
      longCached: 1.0,
      longOutput: 12.0,
    },
    // Illustrative COGS ~40% of list on tokens
    cogs: {
      input: 0.8,
      cached: 0.2,
      output: 2.4,
      longInput: 1.6,
      longCached: 0.4,
      longOutput: 4.8,
    },
    published: true,
  },
  {
    id: 'grok-4.6',
    name: 'grok-4.6',
    contextWindow: 500_000,
    rates: {
      input: 2.0,
      cached: 0.5,
      output: 6.0,
      longInput: 4.0,
      longCached: 1.0,
      longOutput: 12.0,
    },
    cogs: {
      input: 0.8,
      cached: 0.2,
      output: 2.4,
      longInput: 1.6,
      longCached: 0.4,
      longOutput: 4.8,
    },
    published: true,
  },
  {
    id: 'grok-4.5',
    name: 'grok-4.5',
    contextWindow: 500_000,
    rates: {
      input: 2.0,
      cached: 0.3,
      output: 6.0,
      longInput: 4.0,
      longCached: 0.6,
      longOutput: 12.0,
    },
    cogs: {
      input: 0.8,
      cached: 0.12,
      output: 2.4,
      longInput: 1.6,
      longCached: 0.24,
      longOutput: 4.8,
    },
    published: true,
  },
  {
    id: 'grok-4.3',
    name: 'grok-4.3',
    contextWindow: 1_000_000,
    rates: {
      input: 1.25,
      cached: 0.2,
      output: 2.5,
      longInput: 2.5,
      longCached: 0.4,
      longOutput: 5.0,
    },
    cogs: {
      input: 0.5,
      cached: 0.08,
      output: 1.0,
      longInput: 1.0,
      longCached: 0.16,
      longOutput: 2.0,
    },
    published: true,
  },
];

export const PRICE_MODIFIERS: PriceModifier[] = [
  {
    id: 'batch',
    name: 'Batch API',
    description: '20% off all token types on grok-4.7/4.6/4.5/4.3; most jobs within 24 h',
    factor: 0.8,
    order: 1,
    appliesTo: 'Tokens (not image/video)',
  },
  {
    id: 'priority',
    name: 'Priority processing',
    description: '2x standard on all token types when service_tier=priority',
    factor: 2,
    order: 2,
    appliesTo: 'All token types',
  },
  {
    id: 'us_regional',
    name: 'US regional endpoint',
    description: '1.1x global rates; grok-4.7 and 4.6 only',
    factor: 1.1,
    order: 3,
    appliesTo: 'grok-4.7, grok-4.6',
  },
  {
    id: 'fast',
    name: 'Grok 4.7 Fast',
    description: '2x standard ($4/$1/$12); 1.5x long context; Grok Build only',
    factor: 2,
    order: 4,
    appliesTo: 'Grok Build · grok-4.7',
  },
  {
    id: 'guideline',
    name: 'Usage guideline violation',
    description: '$0.05 per request caught pre-generation',
    factor: 0,
    order: 5,
    appliesTo: 'Per request (fixed $0.05)',
  },
];

export const TOOL_PRICES: ToolPrice[] = [
  { id: 'web_search', name: 'Web Search', unit: '1k calls', listPrice: 5, cogs: 1.5 },
  {
    id: 'x_search_posts',
    name: 'X Search (posts)',
    unit: '1k posts',
    listPrice: 5,
    cogs: 1.5,
  },
  {
    id: 'x_search_profiles',
    name: 'X Search (profiles)',
    unit: '1k profiles',
    listPrice: 10,
    cogs: 3,
  },
  {
    id: 'code_exec',
    name: 'Code Execution',
    unit: '1k calls',
    listPrice: 5,
    cogs: 1.5,
  },
  {
    id: 'file_attach_search',
    name: 'File Attachments search',
    unit: '1k calls',
    listPrice: 5,
    cogs: 1.5,
  },
  {
    id: 'collections_rag',
    name: 'Collections Search (RAG)',
    unit: '1k calls',
    listPrice: 2.5,
    cogs: 0.75,
  },
  {
    id: 'imagine_image',
    name: 'grok-imagine-image-2.0',
    unit: 'image',
    listPrice: 0.06,
    cogs: 0.024,
    notes: 'Published range $0.04–$0.08; mid used',
  },
  {
    id: 'imagine_image_input',
    name: 'Imagine input image',
    unit: 'image',
    listPrice: 0.01,
    cogs: 0.004,
  },
  {
    id: 'imagine_video_480',
    name: 'grok-imagine-video-1.5 (480p)',
    unit: 'sec',
    listPrice: 0.08,
    cogs: 0.04,
  },
  {
    id: 'imagine_video_720',
    name: 'grok-imagine-video-1.5 (720p)',
    unit: 'sec',
    listPrice: 0.14,
    cogs: 0.07,
  },
  {
    id: 'imagine_video_1080',
    name: 'grok-imagine-video-1.5 (1080p)',
    unit: 'sec',
    listPrice: 0.25,
    cogs: 0.12,
  },
  {
    id: 'voice_s2s',
    name: 'Voice speech-to-speech (grok-voice-3.0)',
    unit: 'min',
    listPrice: 0.08,
    cogs: 0.04,
  },
  { id: 'tts', name: 'TTS', unit: '1M chars', listPrice: 15, cogs: 6 },
  { id: 'stt_rest', name: 'STT (REST)', unit: 'hr', listPrice: 0.1, cogs: 0.04 },
  {
    id: 'stt_stream',
    name: 'STT (streaming)',
    unit: 'hr',
    listPrice: 0.2,
    cogs: 0.08,
  },
  {
    id: 'file_storage',
    name: 'File storage',
    unit: 'GiB-day',
    listPrice: 0.025,
    cogs: 0.01,
  },
  {
    id: 'collection_storage',
    name: 'Collection storage',
    unit: 'GiB-day',
    listPrice: 0.1,
    cogs: 0.04,
  },
  {
    id: 'download',
    name: 'Downloads',
    unit: 'GiB',
    listPrice: 0.2,
    cogs: 0.05,
  },
];

/** Plus base weekly pool = 800 credits (proposed published unit). */
export const PLUS_BASE_WEEKLY_CREDITS = 800;

export const SEAT_PLANS: SeatPlan[] = [
  {
    tier: 'free',
    name: 'Free',
    monthlyPrice: 0,
    annualPrice: 0,
    poolMultiple: 0,
    weeklyPoolCredits: 100,
    grokBot: false,
    apiAccess: false,
    entitlements: ['Limited Grok chat'],
  },
  {
    tier: 'plus',
    name: 'Plus',
    monthlyPrice: 8,
    annualPrice: 80,
    poolMultiple: 1,
    weeklyPoolCredits: PLUS_BASE_WEEKLY_CREDITS,
    grokBot: false,
    apiAccess: true,
    entitlements: ['Grok chat', 'Grok API access', 'Base weekly pool (1x)'],
  },
  {
    tier: 'premium',
    name: 'Premium',
    monthlyPrice: 30,
    annualPrice: 300,
    poolMultiple: 4,
    weeklyPoolCredits: PLUS_BASE_WEEKLY_CREDITS * 4,
    grokBot: true,
    apiAccess: true,
    entitlements: ['Grok Bot', 'Grok Build', '4x Plus pool', 'Imagine video'],
  },
  {
    tier: 'super',
    name: 'Super',
    monthlyPrice: 100,
    annualPrice: 1000,
    poolMultiple: 15,
    weeklyPoolCredits: PLUS_BASE_WEEKLY_CREDITS * 15,
    grokBot: true,
    apiAccess: true,
    entitlements: ['Grok Bot', 'Cloud agents', '15x Plus pool', 'Priority access'],
  },
  {
    tier: 'ultra',
    name: 'Ultra',
    monthlyPrice: 200,
    annualPrice: 2000,
    poolMultiple: 50,
    weeklyPoolCredits: PLUS_BASE_WEEKLY_CREDITS * 50,
    grokBot: true,
    apiAccess: true,
    entitlements: [
      'Grok Bot',
      'Cloud agents',
      '50x Plus pool',
      'Highest rate limits',
      'Fast model',
    ],
  },
];

export const ENTITLEMENT_MATRIX: {
  feature: string;
  free: boolean | string;
  plus: boolean | string;
  premium: boolean | string;
  super: boolean | string;
  ultra: boolean | string;
  pooledTeams: boolean | string;
  enterprise: boolean | string;
}[] = [
  {
    feature: 'Grok chat',
    free: 'Limited',
    plus: true,
    premium: true,
    super: true,
    ultra: true,
    pooledTeams: true,
    enterprise: true,
  },
  {
    feature: 'Grok API access',
    free: false,
    plus: true,
    premium: true,
    super: true,
    ultra: true,
    pooledTeams: true,
    enterprise: true,
  },
  {
    feature: 'Grok Bot',
    free: false,
    plus: false,
    premium: true,
    super: true,
    ultra: true,
    pooledTeams: true,
    enterprise: true,
  },
  {
    feature: 'Grok Build',
    free: false,
    plus: 'Lite',
    premium: true,
    super: true,
    ultra: true,
    pooledTeams: true,
    enterprise: true,
  },
  {
    feature: 'Cloud agents',
    free: false,
    plus: false,
    premium: false,
    super: true,
    ultra: true,
    pooledTeams: 'Add-on',
    enterprise: true,
  },
  {
    feature: 'Shared credit pool',
    free: false,
    plus: false,
    premium: false,
    super: false,
    ultra: false,
    pooledTeams: true,
    enterprise: true,
  },
  {
    feature: 'Billing groups / chargebacks',
    free: false,
    plus: false,
    premium: false,
    super: false,
    ultra: false,
    pooledTeams: false,
    enterprise: true,
  },
  {
    feature: 'SSO / SCIM',
    free: false,
    plus: false,
    premium: false,
    super: false,
    ultra: false,
    pooledTeams: false,
    enterprise: true,
  },
  {
    feature: 'US residency',
    free: false,
    plus: false,
    premium: false,
    super: false,
    ultra: false,
    pooledTeams: 'Add-on',
    enterprise: 'Add-on',
  },
  {
    feature: 'Mixed-tier seats',
    free: false,
    plus: false,
    premium: 'Teams',
    super: 'Teams',
    ultra: 'Teams',
    pooledTeams: true,
    enterprise: true,
  },
];

export const SAMPLE_ACCOUNTS: FrontierAccount[] = [
  {
    id: 'acct-nova',
    name: 'Nova Robotics',
    segment: 'enterprise',
    surfaces: ['api', 'grok_build', 'grok_bot'],
    seats: { premium: 150, super: 40, ultra: 10 },
    wallets: [
      { kind: 'seat_pool', label: 'Seat weekly pools', balanceCredits: 42_000, capacityCredits: 120_000 },
      {
        kind: 'enterprise_pool',
        label: 'Enterprise pool',
        balanceCredits: usdToCredits(180_000),
        capacityCredits: usdToCredits(413_000),
      },
      { kind: 'prepaid', label: 'Prepaid / Additional Usage', balanceCredits: 25_000, capacityCredits: 50_000 },
      { kind: 'overage', label: 'Overage (contract rate)', balanceCredits: 0, capacityCredits: 0 },
    ],
    shareOfWallet: 38,
    competitorSpendMonthly: 95_000,
    mrr: 37_440,
    priorMrr: 28_000,
    nrr: 124,
    poolUtilization: 0.72,
    autoTopUp: {
      enabled: true,
      thresholdCredits: 5_000,
      topUpCredits: 20_000,
      monthlyLimitUsd: 15_000,
    },
    routineCaps: [
      {
        routineId: 'rtn-code-review',
        routineName: 'Nightly code review swarm',
        capCredits: 50_000,
        spentCredits: 38_200,
      },
      {
        routineId: 'rtn-support',
        routineName: 'Support triage bot',
        capCredits: 15_000,
        spentCredits: 12_400,
      },
    ],
  },
  {
    id: 'acct-helix',
    name: 'Helix Analytics',
    segment: 'teams',
    surfaces: ['api', 'grok'],
    seats: { premium: 24, super: 4 },
    wallets: [
      { kind: 'seat_pool', label: 'Seat weekly pools', balanceCredits: 8_500, capacityCredits: 22_400 },
      { kind: 'enterprise_pool', label: 'Enterprise pool', balanceCredits: 0, capacityCredits: 0 },
      { kind: 'prepaid', label: 'Team Additional Usage', balanceCredits: 12_000, capacityCredits: 20_000 },
      { kind: 'overage', label: 'Overage', balanceCredits: 0, capacityCredits: 0 },
    ],
    shareOfWallet: 22,
    competitorSpendMonthly: 48_000,
    mrr: 3_120,
    priorMrr: 2_400,
    nrr: 130,
    poolUtilization: 0.91,
    autoTopUp: {
      enabled: true,
      thresholdCredits: 2_000,
      topUpCredits: 8_000,
      monthlyLimitUsd: 5_000,
    },
    routineCaps: [],
  },
  {
    id: 'acct-orbit',
    name: 'Orbit Labs',
    segment: 'self_serve',
    surfaces: ['api'],
    seats: { plus: 3 },
    wallets: [
      { kind: 'seat_pool', label: 'Seat weekly pools', balanceCredits: 1_200, capacityCredits: 2_400 },
      { kind: 'enterprise_pool', label: 'Enterprise pool', balanceCredits: 0, capacityCredits: 0 },
      { kind: 'prepaid', label: 'API prepaid', balanceCredits: 8_000, capacityCredits: 10_000 },
      { kind: 'overage', label: 'Overage', balanceCredits: 0, capacityCredits: 0 },
    ],
    shareOfWallet: 15,
    competitorSpendMonthly: 12_000,
    mrr: 420,
    priorMrr: 280,
    nrr: 150,
    poolUtilization: 0.55,
    autoTopUp: {
      enabled: false,
      thresholdCredits: 1_000,
      topUpCredits: 5_000,
      monthlyLimitUsd: 1_000,
    },
    routineCaps: [],
  },
  {
    id: 'acct-lumen',
    name: 'Lumen Health',
    segment: 'enterprise',
    surfaces: ['api', 'grok', 'grok_build', 'grok_bot', 'x'],
    seats: { premium: 80, super: 20, ultra: 5 },
    wallets: [
      { kind: 'seat_pool', label: 'Seat weekly pools', balanceCredits: 55_000, capacityCredits: 90_000 },
      {
        kind: 'enterprise_pool',
        label: 'Enterprise pool',
        balanceCredits: usdToCredits(420_000),
        capacityCredits: usdToCredits(1_200_000),
      },
      { kind: 'prepaid', label: 'Prepaid', balanceCredits: 40_000, capacityCredits: 40_000 },
      { kind: 'overage', label: 'Overage', balanceCredits: 0, capacityCredits: 0 },
    ],
    shareOfWallet: 61,
    competitorSpendMonthly: 40_000,
    mrr: 86_000,
    priorMrr: 62_000,
    nrr: 138,
    poolUtilization: 0.48,
    autoTopUp: {
      enabled: true,
      thresholdCredits: 10_000,
      topUpCredits: 50_000,
      monthlyLimitUsd: 40_000,
    },
    routineCaps: [
      {
        routineId: 'rtn-clinical',
        routineName: 'Clinical notes agent',
        capCredits: 100_000,
        spentCredits: 44_000,
      },
    ],
  },
  {
    id: 'acct-pixel',
    name: 'Pixel Forge',
    segment: 'teams',
    surfaces: ['grok_build', 'grok_bot'],
    seats: { premium: 12, ultra: 2 },
    wallets: [
      { kind: 'seat_pool', label: 'Seat weekly pools', balanceCredits: 3_200, capacityCredits: 48_000 },
      { kind: 'enterprise_pool', label: 'Enterprise pool', balanceCredits: 0, capacityCredits: 0 },
      { kind: 'prepaid', label: 'Team Additional Usage', balanceCredits: 2_000, capacityCredits: 15_000 },
      { kind: 'overage', label: 'Overage', balanceCredits: 0, capacityCredits: 0 },
    ],
    shareOfWallet: 44,
    competitorSpendMonthly: 18_000,
    mrr: 760,
    priorMrr: 520,
    nrr: 146,
    poolUtilization: 0.88,
    autoTopUp: {
      enabled: true,
      thresholdCredits: 1_500,
      topUpCredits: 6_000,
      monthlyLimitUsd: 3_000,
    },
    routineCaps: [
      {
        routineId: 'rtn-asset',
        routineName: 'Asset generation pipeline',
        capCredits: 25_000,
        spentCredits: 24_100,
      },
    ],
  },
];

/**
 * PRD worked example: multi-subagent routine —
 * 6 subagents, 40 searches, 18 box-minutes; price vs cost vs margin.
 */
export const SAMPLE_AGENT_RUNS: AgentRun[] = [
  {
    id: 'run-nova-swarm-001',
    accountId: 'acct-nova',
    botId: 'bot-code-review',
    routineId: 'rtn-code-review',
    routineName: 'Nightly code review swarm',
    trigger: 'cron:0 2 * * *',
    startedAt: '2026-12-16T02:00:00Z',
    durationMin: 42,
    children: [
      {
        id: 'c1',
        kind: 'subagent',
        label: 'Subagent · lint & types',
        quantity: 1,
        unit: 'run',
        revenue: 2.4,
        cogs: 1.1,
      },
      {
        id: 'c2',
        kind: 'subagent',
        label: 'Subagent · security scan',
        quantity: 1,
        unit: 'run',
        revenue: 3.1,
        cogs: 1.8,
      },
      {
        id: 'c3',
        kind: 'subagent',
        label: 'Subagent · test planner',
        quantity: 1,
        unit: 'run',
        revenue: 2.8,
        cogs: 1.4,
      },
      {
        id: 'c4',
        kind: 'subagent',
        label: 'Subagent · PR summarizer',
        quantity: 1,
        unit: 'run',
        revenue: 1.9,
        cogs: 0.9,
      },
      {
        id: 'c5',
        kind: 'subagent',
        label: 'Subagent · docs updater',
        quantity: 1,
        unit: 'run',
        revenue: 2.2,
        cogs: 1.0,
      },
      {
        id: 'c6',
        kind: 'subagent',
        label: 'Subagent · merge gate',
        quantity: 1,
        unit: 'run',
        revenue: 2.6,
        cogs: 2.0,
      },
      {
        id: 'c7',
        kind: 'search',
        label: 'Web Search calls',
        quantity: 40,
        unit: 'calls',
        revenue: 0.2, // 40/1000 * $5
        cogs: 0.06,
      },
      {
        id: 'c8',
        kind: 'tokens',
        label: 'Tokens (grok-4.7 in/out)',
        quantity: 12.4,
        unit: 'M tokens',
        revenue: 18.6,
        cogs: 7.44,
      },
      {
        id: 'c9',
        kind: 'box_minutes',
        label: 'Cloud computer box-minutes',
        quantity: 18,
        unit: 'min',
        revenue: 3.6,
        cogs: 2.7, // high COGS — pushes overall margin
      },
    ],
  },
  {
    id: 'run-pixel-asset-014',
    accountId: 'acct-pixel',
    botId: 'bot-asset',
    routineId: 'rtn-asset',
    routineName: 'Asset generation pipeline',
    trigger: 'manual',
    startedAt: '2026-12-15T18:22:00Z',
    durationMin: 28,
    children: [
      {
        id: 'p1',
        kind: 'subagent',
        label: 'Subagent · prompt expander',
        quantity: 1,
        unit: 'run',
        revenue: 1.2,
        cogs: 0.5,
      },
      {
        id: 'p2',
        kind: 'subagent',
        label: 'Subagent · Imagine batch',
        quantity: 1,
        unit: 'run',
        revenue: 4.8,
        cogs: 3.6,
      },
      {
        id: 'p3',
        kind: 'tokens',
        label: 'Tokens (grok-4.7 Fast)',
        quantity: 3.2,
        unit: 'M tokens',
        revenue: 12.8,
        cogs: 8.0,
      },
      {
        id: 'p4',
        kind: 'box_minutes',
        label: 'Cloud computer box-minutes',
        quantity: 22,
        unit: 'min',
        revenue: 4.4,
        cogs: 3.5,
      },
    ],
  },
  {
    id: 'run-lumen-clinical-88',
    accountId: 'acct-lumen',
    botId: 'bot-clinical',
    routineId: 'rtn-clinical',
    routineName: 'Clinical notes agent',
    trigger: 'webhook:ehr',
    startedAt: '2026-12-16T14:05:00Z',
    durationMin: 11,
    children: [
      {
        id: 'l1',
        kind: 'tokens',
        label: 'Tokens (grok-4.6)',
        quantity: 2.1,
        unit: 'M tokens',
        revenue: 6.4,
        cogs: 2.56,
      },
      {
        id: 'l2',
        kind: 'tool',
        label: 'Collections RAG',
        quantity: 120,
        unit: 'calls',
        revenue: 0.3,
        cogs: 0.09,
      },
      {
        id: 'l3',
        kind: 'box_minutes',
        label: 'Cloud computer box-minutes',
        quantity: 6,
        unit: 'min',
        revenue: 1.2,
        cogs: 0.6,
      },
    ],
  },
];

export const SAMPLE_QUOTE: FrontierQuote = {
  id: 'fq-nova-2026',
  accountName: 'Nova Robotics',
  seats: [
    { tier: 'premium', quantity: 150, unitPrice: SEAT_MONTHLY.premium },
    { tier: 'super', quantity: 40, unitPrice: SEAT_MONTHLY.super },
    { tier: 'ultra', quantity: 10, unitPrice: SEAT_MONTHLY.ultra },
  ],
  enterprisePoolListAnnual: 449_280, // 37440 * 12
  apiCommitListAnnual: 71_280, // tokens+tools * 12 ≈ (4940+1000)*12
  status: 'draft',
  routineCapCondition: null,
  notes: 'PRD default scenario — Tier 2 (8%) target',
};

export const SAMPLE_INVOICES: FrontierInvoice[] = [
  {
    id: 'inv-nova-2026-11',
    accountId: 'acct-nova',
    accountName: 'Nova Robotics',
    period: '2026-11',
    status: 'paid',
    channel: 'invoice',
    lines: [
      {
        id: 'il1',
        description: '150 × Premium seats',
        billingGroup: 'Platform Eng',
        quantity: 150,
        unit: 'seat-mo',
        listAmount: 4500,
        billedAmount: 4500,
        source: 'seat',
      },
      {
        id: 'il2',
        description: '40 × Super seats',
        billingGroup: 'Platform Eng',
        quantity: 40,
        unit: 'seat-mo',
        listAmount: 4000,
        billedAmount: 4000,
        source: 'seat',
      },
      {
        id: 'il3',
        description: '10 × Ultra seats',
        billingGroup: 'AI Research',
        quantity: 10,
        unit: 'seat-mo',
        listAmount: 2000,
        billedAmount: 2000,
        source: 'seat',
      },
      {
        id: 'il4',
        description: 'API tokens (grok-4.7) — list transparency',
        billingGroup: 'Platform Eng',
        quantity: 1,
        unit: 'rated',
        listAmount: 4940,
        billedAmount: 0,
        source: 'pool_drawdown',
      },
      {
        id: 'il5',
        description: 'Web Search 200k calls — drawn from Enterprise pool',
        billingGroup: 'Platform Eng',
        quantity: 200,
        unit: '1k calls',
        listAmount: 1000,
        billedAmount: 0,
        source: 'pool_drawdown',
      },
      {
        id: 'il6',
        description: 'Grok Bot agent runs past seat pools',
        billingGroup: 'AI Research',
        quantity: 60000,
        unit: 'runs',
        listAmount: 21000,
        billedAmount: 0,
        source: 'pool_drawdown',
      },
      {
        id: 'il7',
        description: 'Enterprise pool drawdown (at list, 8% commit discount applied at true-up)',
        billingGroup: 'Corporate',
        quantity: 1,
        unit: 'pool',
        listAmount: 26940,
        billedAmount: 24784.8,
        source: 'usage',
      },
    ],
  },
  {
    id: 'inv-helix-appstore',
    accountId: 'acct-helix',
    accountName: 'Helix Analytics',
    period: '2026-11',
    status: 'open',
    channel: 'apple',
    lines: [
      {
        id: 'hl1',
        description: '24 × Premium (Apple App Store)',
        billingGroup: 'Data Science',
        quantity: 24,
        unit: 'seat-mo',
        listAmount: 720,
        billedAmount: 720,
        source: 'app_store',
      },
      {
        id: 'hl2',
        description: '4 × Super (Apple App Store)',
        billingGroup: 'Data Science',
        quantity: 4,
        unit: 'seat-mo',
        listAmount: 400,
        billedAmount: 400,
        source: 'app_store',
      },
      {
        id: 'hl3',
        description: 'App Store fee reconciliation (15%)',
        billingGroup: 'Finance',
        quantity: 1,
        unit: 'fee',
        listAmount: 0,
        billedAmount: -168,
        source: 'app_store',
      },
      {
        id: 'hl4',
        description: 'Additional Usage top-up',
        billingGroup: 'Data Science',
        quantity: 1,
        unit: 'prepaid',
        listAmount: 200,
        billedAmount: 200,
        source: 'usage',
      },
    ],
  },
];

export function buildCrossSellOpportunities(accounts = SAMPLE_ACCOUNTS): CrossSellOpportunity[] {
  return accounts
    .map((a) => {
      const hasApi = a.surfaces.includes('api');
      const hasGrokBuild = a.surfaces.includes('grok_build');
      const hasGrokBot = a.surfaces.includes('grok_bot');
      const hasEnterprise = a.segment === 'enterprise';
      const missing: string[] = [];
      if (!hasGrokBuild) missing.push('Grok Build');
      if (!hasGrokBot) missing.push('Grok Bot');
      if (!hasEnterprise && (hasApi || hasGrokBuild)) missing.push('Enterprise Pool');
      if (missing.length === 0) return null;
      const incrementalMrr = missing.includes('Enterprise Pool')
        ? Math.round(a.mrr * 0.35)
        : missing.includes('Grok Bot')
          ? Math.round(a.mrr * 0.25)
          : Math.round(a.mrr * 0.15);
      return {
        accountId: a.id,
        accountName: a.name,
        hasApi,
        hasGrokBuild,
        hasGrokBot,
        hasEnterprise,
        pitch: `Attach ${missing.join(' + ')} — one balance across surfaces`,
        incrementalMrr,
      };
    })
    .filter((x): x is CrossSellOpportunity => x != null)
    .sort((a, b) => b.incrementalMrr - a.incrementalMrr);
}

export function buildVolumeOpportunities(accounts = SAMPLE_ACCOUNTS): VolumeOpportunity[] {
  return accounts
    .filter((a) => a.shareOfWallet < 50)
    .map((a) => {
      const totalFrontier = a.mrr / (a.shareOfWallet / 100);
      const headroomTo50 = Math.max(0, totalFrontier * 0.5 - a.mrr);
      return {
        accountId: a.id,
        accountName: a.name,
        shareOfWallet: a.shareOfWallet,
        headroomTo50: Math.round(headroomTo50),
        competitorSpendMonthly: a.competitorSpendMonthly,
      };
    })
    .sort((a, b) => b.headroomTo50 - a.headroomTo50);
}

export function buildHighGrowthCustomers(accounts = SAMPLE_ACCOUNTS): HighGrowthCustomer[] {
  return accounts
    .map((a) => {
      const qoqGrowth = a.priorMrr > 0 ? (a.mrr - a.priorMrr) / a.priorMrr : 0;
      return {
        accountId: a.id,
        accountName: a.name,
        qoqGrowth,
        absoluteGrowth: a.mrr - a.priorMrr,
        mrr: a.mrr,
      };
    })
    .filter((c) => c.qoqGrowth >= 0.25)
    .sort((a, b) => b.absoluteGrowth - a.absoluteGrowth);
}

export function getSalesOpportunityHighlightSummary(topN = 3) {
  const cross = buildCrossSellOpportunities();
  const volume = buildVolumeOpportunities();
  const growth = buildHighGrowthCustomers();

  type Opp = {
    type: 'cross_sell' | 'volume' | 'high_growth';
    customerId: string;
    customerName: string;
    detail: string;
    value: number;
  };

  const merged: Opp[] = [
    ...cross.map((c) => ({
      type: 'cross_sell' as const,
      customerId: c.accountId,
      customerName: c.accountName,
      detail: c.pitch,
      value: c.incrementalMrr,
    })),
    ...volume.map((v) => ({
      type: 'volume' as const,
      customerId: v.accountId,
      customerName: v.accountName,
      detail: `${v.shareOfWallet}% SoW vs OpenAI/Anthropic/Google`,
      value: v.headroomTo50,
    })),
    ...growth.map((g) => ({
      type: 'high_growth' as const,
      customerId: g.accountId,
      customerName: g.accountName,
      detail: `+${Math.round(g.qoqGrowth * 100)}% QoQ`,
      value: g.absoluteGrowth,
    })),
  ].sort((a, b) => b.value - a.value);

  return {
    crossSellCustomerCount: cross.length,
    crossSellIncrementalTotal: cross.reduce((s, c) => s + c.incrementalMrr, 0),
    volumeCustomerCount: volume.length,
    volumeHeadroomTo50Total: volume.reduce((s, v) => s + v.headroomTo50, 0),
    highGrowthCustomerCount: growth.length,
    highGrowthAbsoluteTotal: growth.reduce((s, g) => s + g.absoluteGrowth, 0),
    topOpportunities: merged.slice(0, topN),
  };
}

/** Surface burn-down for wallet chart (credits consumed MTD by surface). */
export function surfaceBurnDown(accountId: string): { surface: string; credits: number }[] {
  const presets: Record<string, { surface: string; credits: number }[]> = {
    'acct-nova': [
      { surface: 'API', credits: 180_000 },
      { surface: 'Grok Build', credits: 95_000 },
      { surface: 'Grok Bot', credits: 310_000 },
      { surface: 'Grok / X', credits: 42_000 },
    ],
    'acct-helix': [
      { surface: 'API', credits: 28_000 },
      { surface: 'Grok Build', credits: 4_000 },
      { surface: 'Grok Bot', credits: 0 },
      { surface: 'Grok / X', credits: 12_000 },
    ],
    'acct-orbit': [
      { surface: 'API', credits: 9_500 },
      { surface: 'Grok Build', credits: 0 },
      { surface: 'Grok Bot', credits: 0 },
      { surface: 'Grok / X', credits: 800 },
    ],
    'acct-lumen': [
      { surface: 'API', credits: 220_000 },
      { surface: 'Grok Build', credits: 140_000 },
      { surface: 'Grok Bot', credits: 180_000 },
      { surface: 'Grok / X', credits: 55_000 },
    ],
    'acct-pixel': [
      { surface: 'API', credits: 2_000 },
      { surface: 'Grok Build', credits: 38_000 },
      { surface: 'Grok Bot', credits: 52_000 },
      { surface: 'Grok / X', credits: 6_000 },
    ],
  };
  return presets[accountId] ?? presets['acct-orbit']!;
}

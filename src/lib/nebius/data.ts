/**
 * Seed catalog, accounts, capacity, usage, invoices for the Nebius hyperscaler demo.
 * Rates verified Dec 17, 2026 from nebius.com/prices and the Token Factory catalog (PRD §§1.1–1.3).
 */

import type {
  CapacityBlock,
  CrossSellOpp,
  GpuSku,
  HighGrowthCustomer,
  HybridQuote,
  Invoice,
  NebiusAccount,
  NebiusPlan,
  StorageSku,
  TokenFactoryModel,
  UsageEvent,
  VolumeOpportunity,
} from './types';
import {
  CROSS_PRODUCT_DISCOUNT,
  ON_DEMAND,
  SHARE_OF_WALLET_THRESHOLD,
  SPOT_FLOORS,
  STORAGE_RATES,
  WORKED_EXAMPLE_STORAGE_LIST,
  unifiedCommitWorkedExample,
} from './pricing';

export const BRAND = {
  name: 'Nebius Hyperscaler Monetization',
  tagline: 'GPU commits, Token Factory, and spot — one margin view.',
  company: 'Nebius',
} as const;

export const GPU_SKUS: GpuSku[] = [
  {
    id: 'gpu-h100',
    platform: 'H100',
    name: 'NVIDIA HGX H100',
    vcpus: 16,
    ramGb: 200,
    onDemand: ON_DEMAND.H100,
    spotFloor: SPOT_FLOORS.H100,
    cogsPerGpuHour: 2.1,
    regions: ['eu-north1'],
    notes: 'Published on-demand $4.50; spot from $0.79',
  },
  {
    id: 'gpu-h200',
    platform: 'H200',
    name: 'NVIDIA HGX H200',
    vcpus: 16,
    ramGb: 200,
    onDemand: ON_DEMAND.H200,
    spotFloor: SPOT_FLOORS.H200,
    cogsPerGpuHour: 2.4,
    regions: ['us-north1', 'eu-west2', 'uk-south1'],
    notes: 'Published on-demand $5.40; spot from $0.79',
  },
  {
    id: 'gpu-b200',
    platform: 'B200',
    name: 'NVIDIA HGX B200',
    vcpus: 20,
    ramGb: 224,
    onDemand: ON_DEMAND.B200,
    spotFloor: SPOT_FLOORS.B200,
    cogsPerGpuHour: 3.8,
    regions: ['us-north1', 'eu-west2', 'uk-south1'],
    notes: 'Published on-demand $8.50; spot from $0.99',
  },
  {
    id: 'gpu-b300',
    platform: 'B300',
    name: 'NVIDIA HGX B300',
    vcpus: 24,
    ramGb: 346,
    onDemand: ON_DEMAND.B300,
    spotFloor: SPOT_FLOORS.B300,
    cogsPerGpuHour: 4.2,
    regions: ['us-north1', 'eu-west2', 'uk-south1'],
    notes: 'Published on-demand $9.50; spot from $0.99',
  },
  {
    id: 'gpu-gb200',
    platform: 'GB200',
    name: 'NVIDIA GB200 NVL72',
    vcpus: 112,
    ramGb: 800,
    onDemand: null,
    spotFloor: null,
    cogsPerGpuHour: 8.5,
    regions: ['us-north1', 'eu-west2'],
    notes: 'Contact sales — NVL72 rack pricing',
  },
  {
    id: 'gpu-l40s',
    platform: 'L40S',
    name: 'NVIDIA L40S with Intel CPU',
    vcpus: 16,
    ramGb: 96,
    onDemand: ON_DEMAND.L40S,
    spotFloor: SPOT_FLOORS.L40S,
    cogsPerGpuHour: 0.7,
    regions: ['eu-north1', 'us-central1'],
    notes: 'On-demand from $1.55; preemptible L40S is a flat rate (Intel from $0.74)',
  },
  {
    id: 'gpu-rtx-pro-6000',
    platform: 'RTX_PRO_6000',
    name: 'NVIDIA RTX PRO 6000',
    vcpus: 24,
    ramGb: 218,
    onDemand: ON_DEMAND.RTX_PRO_6000,
    spotFloor: SPOT_FLOORS.RTX_PRO_6000,
    cogsPerGpuHour: 0.8,
    regions: ['eu-west2', 'us-central1'],
    notes: 'Published on-demand $1.80; spot from $0.79',
  },
];

export const STORAGE_SKUS: StorageSku[] = [
  {
    id: 'st-shared-fs',
    name: 'Shared Filesystem (by Nebius)',
    class: 'shared_fs',
    listPrice: STORAGE_RATES.sharedFs,
    unit: 'GiB-mo',
    cogs: 0.028,
  },
  {
    id: 'st-weka',
    name: 'WEKA filesystem',
    class: 'weka',
    listPrice: STORAGE_RATES.weka,
    unit: 'GiB-mo',
    cogs: 0.045,
  },
  {
    id: 'st-obj-std',
    name: 'Object storage — Standard',
    class: 'object_standard',
    listPrice: STORAGE_RATES.objectStandard,
    unit: 'GiB-mo',
    cogs: 0.005,
  },
  {
    id: 'st-obj-warm',
    name: 'Object storage — Intelligent Warm',
    class: 'object_warm',
    listPrice: STORAGE_RATES.objectWarm,
    unit: 'GiB-mo',
    cogs: 0.012,
  },
  {
    id: 'st-obj-cold',
    name: 'Object storage — Intelligent Cold',
    class: 'object_cold',
    listPrice: STORAGE_RATES.objectCold,
    unit: 'GiB-mo',
    cogs: 0.003,
  },
  {
    id: 'st-obj-enh',
    name: 'Object storage — Enhanced',
    class: 'object_enhanced',
    listPrice: STORAGE_RATES.objectEnhanced,
    unit: 'GiB-mo',
    cogs: 0.04,
  },
];

export const TOKEN_MODELS: TokenFactoryModel[] = [
  {
    id: 'nemotron-3-nano',
    name: 'Nemotron-3-Nano-30B-A3B',
    listPer1MIn: 0.06,
    listPer1MCached: 0.012,
    listPer1MOut: 0.24,
    cogsPer1MIn: 0.024,
    cogsPer1MOut: 0.096,
  },
  {
    id: 'gpt-oss-120b',
    name: 'gpt-oss-120b',
    listPer1MIn: 0.15,
    listPer1MCached: 0.1,
    listPer1MOut: 0.6,
    cogsPer1MIn: 0.06,
    cogsPer1MOut: 0.24,
  },
  {
    id: 'glm-5.3-flash',
    name: 'GLM-5.3-Flash',
    listPer1MIn: 0.15,
    listPer1MCached: 0.03,
    listPer1MOut: 0.5,
    cogsPer1MIn: 0.055,
    cogsPer1MOut: 0.2,
  },
  {
    id: 'deepseek-v4.1-flash',
    name: 'DeepSeek V4.1 Flash 1017',
    listPer1MIn: 0.3,
    listPer1MCached: 0.006,
    listPer1MOut: 1.2,
    cogsPer1MIn: 0.11,
    cogsPer1MOut: 0.45,
  },
  {
    id: 'deepseek-v4-pro',
    name: 'DeepSeek-V4-Pro-0813',
    listPer1MIn: 1.32,
    listPer1MCached: 0.04,
    listPer1MOut: 3.96,
    cogsPer1MIn: 0.5,
    cogsPer1MOut: 1.5,
  },
  {
    id: 'kimi-k3',
    name: 'Kimi-K3',
    listPer1MIn: 3.0,
    listPer1MCached: 0.3,
    listPer1MOut: 15.0,
    cogsPer1MIn: 1.1,
    cogsPer1MOut: 5.5,
  },
];

export const NEBIUS_PLANS: NebiusPlan[] = [
  {
    id: 'payg',
    name: 'PAYG',
    motion: 'self_serve',
    entitlements: ['On-demand GPUs', 'Spot / preemptible', 'Shared wallet'],
  },
  {
    id: 'reserved_self_serve',
    name: 'Reserved self-serve',
    motion: 'self_serve',
    entitlements: ['12-month ladder', 'Capacity reservation', 'Spot burst'],
  },
  {
    id: 'enterprise',
    name: 'Enterprise commit',
    motion: 'sales',
    entitlements: ['Negotiated ladder', 'Multi-region reservations', '99.5% SLA', 'Prepayment schedule'],
  },
  {
    id: 'tf_starter',
    name: 'Token Factory Starter',
    motion: 'self_serve',
    entitlements: ['Shared endpoints', '400K TPM / 600 RPM', 'Shared wallet with AI Cloud'],
  },
  {
    id: 'tf_enterprise',
    name: 'Token Factory Enterprise',
    motion: 'sales',
    entitlements: ['Dedicated endpoints', '99.5% SLA', 'Token commit draws unified commit'],
  },
];

export const SAMPLE_ACCOUNTS: NebiusAccount[] = [
  {
    id: 'acct-apex',
    name: 'Apex Training',
    segment: 'enterprise',
    entryMotion: 'reserved',
    planId: 'enterprise',
    surfaces: ['AI Cloud', 'Shared Filesystem'],
    gpuPlatform: 'H200',
    region: 'us-north1',
    reservedGpus: 256,
    reservationUtilization: 0.9,
    mrr: 830_381,
    priorMrr: 640_000,
    nrr: 130,
    blendedGm: 0.48,
    marginCohort: 'compressed',
    shareOfWallet: 62,
    competitorSpendMonthly: 510_000,
    competitors: ['CoreWeave', 'Lambda'],
    prepaymentCoverage: 1.05,
    tokenFactoryMonthly: 0,
    storageGib: 128 * 1024,
  },
  {
    id: 'acct-meridian',
    name: 'Meridian Labs',
    segment: 'enterprise',
    entryMotion: 'reserved',
    planId: 'enterprise',
    surfaces: ['AI Cloud'],
    gpuPlatform: 'H100',
    region: 'eu-north1',
    reservedGpus: 128,
    reservationUtilization: 0.52,
    mrr: 298_000,
    priorMrr: 285_000,
    nrr: 105,
    blendedGm: 0.36,
    marginCohort: 'margin_inverted',
    shareOfWallet: 38,
    competitorSpendMonthly: 486_000,
    competitors: ['CoreWeave', 'Lambda'],
    prepaymentCoverage: 0.72,
    tokenFactoryMonthly: 0,
    storageGib: 2_048,
  },
  {
    id: 'acct-polar',
    name: 'Polar Inference',
    segment: 'mid_market',
    entryMotion: 'token_factory',
    planId: 'tf_starter',
    surfaces: ['Token Factory'],
    gpuPlatform: 'H200',
    region: 'eu-west2',
    reservedGpus: 0,
    reservationUtilization: 0,
    mrr: 86_000,
    priorMrr: 54_000,
    nrr: 159,
    blendedGm: 0.58,
    marginCohort: 'healthy',
    shareOfWallet: 44,
    competitorSpendMonthly: 109_000,
    competitors: ['Lambda', 'other GPU clouds'],
    prepaymentCoverage: 0.4,
    tokenFactoryMonthly: 86_000,
    storageGib: 512,
  },
  {
    id: 'acct-cascade',
    name: 'Cascade Vision',
    segment: 'startup',
    entryMotion: 'spot',
    planId: 'payg',
    surfaces: ['AI Cloud', 'Token Factory', 'Object Storage'],
    gpuPlatform: 'B200',
    region: 'uk-south1',
    reservedGpus: 0,
    reservationUtilization: 0,
    mrr: 142_000,
    priorMrr: 88_000,
    nrr: 161,
    blendedGm: 0.51,
    marginCohort: 'healthy',
    shareOfWallet: 29,
    competitorSpendMonthly: 348_000,
    competitors: ['CoreWeave', 'other GPU clouds'],
    prepaymentCoverage: 0.15,
    tokenFactoryMonthly: 18_000,
    storageGib: 8_192,
  },
];

export const CAPACITY_BLOCKS: CapacityBlock[] = [
  {
    id: 'cbg-us-h200-apex',
    platform: 'H200',
    region: 'us-north1',
    gpuCount: 288,
    reservedGpus: 256,
    utilization: 0.9,
    idleReservedGpus: 26,
    strandedGpus: 32,
    accountId: 'acct-apex',
  },
  {
    id: 'cbg-eu-h100-meridian',
    platform: 'H100',
    region: 'eu-north1',
    gpuCount: 160,
    reservedGpus: 128,
    utilization: 0.52,
    idleReservedGpus: 61,
    strandedGpus: 32,
    accountId: 'acct-meridian',
  },
  {
    id: 'cbg-uk-b200-spot',
    platform: 'B200',
    region: 'uk-south1',
    gpuCount: 96,
    reservedGpus: 0,
    utilization: 0.71,
    idleReservedGpus: 0,
    strandedGpus: 28,
    accountId: 'acct-cascade',
  },
  {
    id: 'cbg-euw-b300-open',
    platform: 'B300',
    region: 'eu-west2',
    gpuCount: 64,
    reservedGpus: 16,
    utilization: 0.41,
    idleReservedGpus: 9,
    strandedGpus: 48,
  },
];

export const SAMPLE_USAGE: UsageEvent[] = [
  {
    id: 'ue-apex-rsv',
    accountId: 'acct-apex',
    meter: 'gpu_hours',
    platform: 'H200',
    region: 'us-north1',
    mode: 'reserved',
    quantity: 168_192,
    unit: 'GPU-h',
    revenue: 681_178,
    cogs: 403_661,
    reservationId: 'cbg-us-h200-apex',
    ts: '2026-11-30T23:59:00Z',
    meta: 'reservation=cbg-us-h200-apex; util=0.90; hours=730',
  },
  {
    id: 'ue-apex-spot',
    accountId: 'acct-apex',
    meter: 'spot_interval',
    platform: 'H200',
    region: 'us-north1',
    mode: 'spot',
    quantity: 12_000,
    unit: 'GPU-h',
    revenue: 18_000,
    cogs: 9_900,
    spotIntervalId: 'spot-h200-usn1-20261118T1415',
    ts: '2026-11-18T14:15:00Z',
    meta: 'interval=15m; realized=$1.50; floor=$0.79',
  },
  {
    id: 'ue-apex-od',
    accountId: 'acct-apex',
    meter: 'gpu_hours',
    platform: 'H200',
    region: 'us-north1',
    mode: 'on_demand',
    quantity: 8_000,
    unit: 'GPU-h',
    revenue: 38_880,
    cogs: 19_200,
    ts: '2026-11-22T09:00:00Z',
    meta: 'burst=true; discount=0.10',
  },
  {
    id: 'ue-apex-fs',
    accountId: 'acct-apex',
    meter: 'storage_gib',
    quantity: 128 * 1024,
    unit: 'GiB-mo',
    revenue: 9_437,
    cogs: 3_670,
    ts: '2026-11-30T23:59:00Z',
    meta: 'class=shared_fs; list=10485.76',
  },
  {
    id: 'ue-meridian-idle',
    accountId: 'acct-meridian',
    meter: 'gpu_hours',
    platform: 'H100',
    region: 'eu-north1',
    mode: 'reserved',
    quantity: 93_440,
    unit: 'GPU-h',
    revenue: 298_000,
    cogs: 196_224,
    reservationId: 'cbg-eu-h100-meridian',
    ts: '2026-11-30T23:59:00Z',
    meta: 'reservation=cbg-eu-h100-meridian; util=0.52; idle_hours=44851',
  },
  {
    id: 'ue-polar-tok',
    accountId: 'acct-polar',
    meter: 'tokens',
    quantity: 42.5,
    unit: 'B tokens',
    revenue: 86_000,
    cogs: 34_400,
    modelId: 'kimi-k3',
    ts: '2026-11-28T18:02:00Z',
    meta: 'model=Kimi-K3; endpoint=shared; plan=tf_starter',
  },
  {
    id: 'ue-cascade-spot',
    accountId: 'acct-cascade',
    meter: 'spot_interval',
    platform: 'B200',
    region: 'uk-south1',
    mode: 'spot',
    quantity: 48_000,
    unit: 'GPU-h',
    revenue: 71_040,
    cogs: 41_000,
    spotIntervalId: 'spot-b200-uk1-20261112T0900',
    ts: '2026-11-12T09:00:00Z',
    meta: 'interval=15m; realized=$1.48; floor=$0.99',
  },
  {
    id: 'ue-cascade-tf',
    accountId: 'acct-cascade',
    meter: 'tokens',
    quantity: 18.2,
    unit: 'B tokens',
    revenue: 18_000,
    cogs: 7_200,
    modelId: 'deepseek-v4.1-flash',
    ts: '2026-11-19T11:40:00Z',
    meta: 'model=DeepSeek V4.1 Flash; endpoint=shared',
  },
];

const worked = unifiedCommitWorkedExample();

export const SAMPLE_QUOTES: HybridQuote[] = [
  {
    id: 'q-apex-2026',
    accountName: 'Apex Training',
    platform: 'H200',
    region: 'us-north1',
    reservedGpus: 256,
    termMonths: 12,
    commitDiscount: 0.25,
    reservationUtilization: 0.9,
    burstHoursMonthly: 20_000,
    spotShare: 0.6,
    spotPrice: 1.5,
    burstDiscount: 0.1,
    storageListMonthly: WORKED_EXAMPLE_STORAGE_LIST,
    tokenFactoryListMonthly: 8_000,
    crossProductDiscount: CROSS_PRODUCT_DISCOUNT,
    prepaymentShare: 0.5,
    gpuLines: [
      {
        skuId: 'gpu-h200',
        platform: 'H200',
        region: 'us-north1',
        mode: 'reserved',
        quantity: 256,
        unitPrice: worked.reservedRate,
      },
    ],
    status: 'draft',
  },
];

export const SAMPLE_INVOICES: Invoice[] = [
  {
    id: 'inv-apex-2026-11',
    accountId: 'acct-apex',
    accountName: 'Apex Training',
    period: '2026-11',
    status: 'open',
    lines: [
      {
        id: 'al1',
        description: '256 × H200 reserved (730 h × $4.05)',
        section: 'ai_cloud',
        source: 'reserved',
        quantity: 256 * 730,
        unit: 'GPU-h',
        amount: 756_864,
        eventIds: ['ue-apex-rsv'],
        contractVersion: 'nbx-unified-v1',
        cogsSnapshot: 403_661,
      },
      {
        id: 'al2',
        description: 'Spot burst 12,000 GPU-h × $1.50 (interval spot-h200-usn1-20261118T1415)',
        section: 'ai_cloud',
        source: 'spot',
        quantity: 12_000,
        unit: 'GPU-h',
        amount: 18_000,
        eventIds: ['ue-apex-spot'],
        contractVersion: 'nbx-unified-v1',
        cogsSnapshot: 9_900,
      },
      {
        id: 'al3',
        description: 'On-demand burst 8,000 GPU-h × $5.40 × 0.90',
        section: 'ai_cloud',
        source: 'on_demand',
        quantity: 8_000,
        unit: 'GPU-h',
        amount: 38_880,
        eventIds: ['ue-apex-od'],
        contractVersion: 'nbx-unified-v1',
        cogsSnapshot: 19_200,
      },
      {
        id: 'al4',
        description: 'Shared Filesystem 128 TiB at list × 0.90',
        section: 'ai_cloud',
        source: 'storage',
        quantity: 128 * 1024,
        unit: 'GiB-mo',
        amount: 9_437,
        eventIds: ['ue-apex-fs'],
        contractVersion: 'nbx-unified-v1',
        cogsSnapshot: 3_670,
      },
      {
        id: 'al5',
        description: 'Token Factory usage at list × 0.90',
        section: 'token_factory',
        source: 'tokens',
        quantity: 1,
        unit: 'period',
        amount: 7_200,
        eventIds: [],
        contractVersion: 'nbx-unified-v1',
        cogsSnapshot: 3_200,
      },
      {
        id: 'al6',
        description: 'Prepaid commit applied (50% of annual)',
        section: 'ai_cloud',
        source: 'prepayment',
        quantity: 1,
        unit: 'credit',
        amount: -415_191,
        eventIds: [],
        contractVersion: 'nbx-unified-v1',
        cogsSnapshot: 0,
      },
    ],
  },
  {
    id: 'inv-polar-2026-11',
    accountId: 'acct-polar',
    accountName: 'Polar Inference',
    period: '2026-11',
    status: 'paid',
    lines: [
      {
        id: 'pl1',
        description: 'Token Factory Kimi-K3 shared endpoints',
        section: 'token_factory',
        source: 'tokens',
        quantity: 42.5,
        unit: 'B tokens',
        amount: 86_000,
        eventIds: ['ue-polar-tok'],
        contractVersion: 'nbx-tf-starter-v1',
        cogsSnapshot: 34_400,
      },
    ],
  },
  {
    id: 'inv-cascade-2026-11',
    accountId: 'acct-cascade',
    accountName: 'Cascade Vision',
    period: '2026-11',
    status: 'open',
    lines: [
      {
        id: 'cl1',
        description: 'B200 spot intervals (uk-south1)',
        section: 'ai_cloud',
        source: 'spot',
        quantity: 48_000,
        unit: 'GPU-h',
        amount: 71_040,
        eventIds: ['ue-cascade-spot'],
        contractVersion: 'nbx-payg-v1',
        cogsSnapshot: 41_000,
      },
      {
        id: 'cl2',
        description: 'B200 on-demand remainder',
        section: 'ai_cloud',
        source: 'on_demand',
        quantity: 6_200,
        unit: 'GPU-h',
        amount: 52_960,
        eventIds: [],
        contractVersion: 'nbx-payg-v1',
        cogsSnapshot: 23_560,
      },
      {
        id: 'cl3',
        description: 'DeepSeek V4.1 Flash tokens',
        section: 'token_factory',
        source: 'tokens',
        quantity: 18.2,
        unit: 'B tokens',
        amount: 18_000,
        eventIds: ['ue-cascade-tf'],
        contractVersion: 'nbx-payg-v1',
        cogsSnapshot: 7_200,
      },
    ],
  },
];

function hasSurface(a: NebiusAccount, surface: NebiusAccount['surfaces'][number]): boolean {
  return a.surfaces.includes(surface);
}

export function buildCrossSell(accounts = SAMPLE_ACCOUNTS): CrossSellOpp[] {
  const opps: CrossSellOpp[] = [];

  for (const a of accounts) {
    const gpuHeavy = a.mrr >= 100_000 && (hasSurface(a, 'AI Cloud') || a.reservedGpus > 0);
    if (gpuHeavy && !hasSurface(a, 'Shared Filesystem') && !hasSurface(a, 'WEKA')) {
      opps.push({
        accountId: a.id,
        accountName: a.name,
        type: 'storage_attach',
        pitch: 'Attach Shared Filesystem or WEKA to GPU training spend',
        incrementalMrr: Math.round(a.mrr * 0.04),
      });
    }
    if (hasSurface(a, 'AI Cloud') && !hasSurface(a, 'Token Factory')) {
      opps.push({
        accountId: a.id,
        accountName: a.name,
        type: 'token_factory_attach',
        pitch: 'Attach Token Factory — one wallet with AI Cloud GPU spend',
        incrementalMrr: Math.round(Math.max(8_000, a.mrr * 0.02)),
      });
    }
    if (
      hasSurface(a, 'Token Factory') &&
      a.planId === 'tf_starter' &&
      a.tokenFactoryMonthly >= 50_000
    ) {
      opps.push({
        accountId: a.id,
        accountName: a.name,
        type: 'dedicated_endpoints',
        pitch: 'Move Token Factory Starter to dedicated endpoints on reserved GPUs',
        incrementalMrr: Math.round(a.tokenFactoryMonthly * 0.35),
      });
    }
    if (a.entryMotion === 'spot' || a.entryMotion === 'payg') {
      opps.push({
        accountId: a.id,
        accountName: a.name,
        type: 'reserved_upgrade',
        pitch: 'Graduate spot/PAYG spend onto a reserved unified commit',
        incrementalMrr: Math.round(a.mrr * 0.18),
      });
    }
  }

  return opps.sort((a, b) => b.incrementalMrr - a.incrementalMrr);
}

export function buildVolumeOpportunities(accounts = SAMPLE_ACCOUNTS): VolumeOpportunity[] {
  return accounts
    .filter((a) => a.shareOfWallet < SHARE_OF_WALLET_THRESHOLD)
    .map((a) => {
      const total = a.mrr / (a.shareOfWallet / 100);
      return {
        accountId: a.id,
        accountName: a.name,
        shareOfWallet: a.shareOfWallet,
        headroomTo50: Math.round(Math.max(0, total * 0.5 - a.mrr)),
        competitorSpendMonthly: a.competitorSpendMonthly,
        competitors: a.competitors,
      };
    })
    .sort((a, b) => b.headroomTo50 - a.headroomTo50);
}

export function buildHighGrowth(accounts = SAMPLE_ACCOUNTS): HighGrowthCustomer[] {
  return accounts
    .map((a) => ({
      accountId: a.id,
      accountName: a.name,
      qoqGrowth: a.priorMrr > 0 ? (a.mrr - a.priorMrr) / a.priorMrr : 0,
      absoluteGrowth: a.mrr - a.priorMrr,
      mrr: a.mrr,
    }))
    .filter((c) => c.qoqGrowth >= 0.25)
    .sort((a, b) => b.absoluteGrowth - a.absoluteGrowth);
}

export function getSalesOpportunityHighlightSummary(topN = 3) {
  const cross = buildCrossSell();
  const volume = buildVolumeOpportunities();
  const growth = buildHighGrowth();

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
      detail: `${v.shareOfWallet}% SoW vs ${v.competitors.join(', ')}`,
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

export function revenueByProduct() {
  return [
    { name: 'Reserved GPU clusters', revenue: 1_054_864, gm: 0.46 },
    { name: 'On-demand GPU burst', revenue: 91_840, gm: 0.51 },
    { name: 'Spot / preemptible', revenue: 89_040, gm: 0.44 },
    { name: 'Token Factory', revenue: 111_200, gm: 0.58 },
    { name: 'Shared Filesystem / object', revenue: 28_400, gm: 0.62 },
  ];
}

export function cohortCounts(accounts = SAMPLE_ACCOUNTS) {
  return {
    healthy: accounts.filter((a) => a.marginCohort === 'healthy').length,
    compressed: accounts.filter((a) => a.marginCohort === 'compressed').length,
    margin_inverted: accounts.filter((a) => a.marginCohort === 'margin_inverted').length,
  };
}

export function accountsUnderReservationUtil(threshold = 0.6, accounts = SAMPLE_ACCOUNTS) {
  return accounts.filter(
    (a) => a.reservedGpus > 0 && a.reservationUtilization < threshold
  );
}

export function accountsMissingTokenFactory(accounts = SAMPLE_ACCOUNTS) {
  return accounts.filter(
    (a) => a.surfaces.includes('AI Cloud') && !a.surfaces.includes('Token Factory')
  );
}

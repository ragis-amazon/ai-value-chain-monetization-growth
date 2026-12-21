import {
  Meter,
  Price,
  Plan,
  AddOn,
  Customer,
  DemoStep,
  Promotion,
  Bundle,
  DiscountSchedule,
  SpendControl,
  PartnerProgram,
  PricingExperiment,
  WTPSurveyResult,
  MarginAnalytics,
  DiscountLeakage,
  SalesforceOpportunity,
  Currency,
  PriceVersion,
  PriceChangeLog,
  ApprovalThreshold,
  DiscountFloor,
  CostSettings,
  CustomerUsageRecord,
  DiscountAnalyticsData,
  ProductLine,
} from './types';

// FX rates (P1: Multi-currency)
export const FX_RATES: Record<Currency, number> = {
  USD: 1.0,
  EUR: 0.92,
  GBP: 0.79,
};

// P1: COGS data (illustrative)
const GPU_COGS: Record<string, { cogsPerUnit: number; utilization: number }> = {
  'L4': { cogsPerUnit: 0.008, utilization: 72 },
  'A10G': { cogsPerUnit: 0.012, utilization: 68 },
  'H100_MIG': { cogsPerUnit: 0.038, utilization: 75 },
  'A100': { cogsPerUnit: 0.040, utilization: 70 },
  'RTX_PRO_6000': { cogsPerUnit: 0.040, utilization: 65 },
  'H100': { cogsPerUnit: 0.065, utilization: 78 },
  'B200': { cogsPerUnit: 0.100, utilization: 82 },
};

// Real Baseten GPU rates (from baseten.co/pricing, Dec 2026)
export const GPU_RATES: Price[] = [
  { id: 'gpu-l4', meterId: 'gpu_minute', sku: 'L4', name: 'L4 24 GiB', unitAmount: 0.01414, currency: 'USD', unit: '/min', dimensions: { gpu: 'L4', vram: '24' }, effectiveFrom: '2026-01-01', isBaseten: true, cogs: { cogsPerUnit: 0.008, utilizationAssumption: 72, marginPercent: 43 }, tiers: [{ minQuantity: 0, maxQuantity: 10000, unitAmount: 0.01414 }, { minQuantity: 10000, maxQuantity: 50000, unitAmount: 0.01272 }, { minQuantity: 50000, unitAmount: 0.01131 }], tierType: 'graduated' },
  { id: 'gpu-a10g', meterId: 'gpu_minute', sku: 'A10G', name: 'A10G 24 GiB', unitAmount: 0.02012, currency: 'USD', unit: '/min', dimensions: { gpu: 'A10G', vram: '24' }, effectiveFrom: '2026-01-01', isBaseten: true, cogs: { cogsPerUnit: 0.012, utilizationAssumption: 68, marginPercent: 40 } },
  { id: 'gpu-h100-mig', meterId: 'gpu_minute', sku: 'H100_MIG', name: 'H100 MIG 40 GiB', unitAmount: 0.0625, currency: 'USD', unit: '/min', dimensions: { gpu: 'H100_MIG', vram: '40' }, effectiveFrom: '2026-01-01', isBaseten: true, cogs: { cogsPerUnit: 0.038, utilizationAssumption: 75, marginPercent: 39 } },
  { id: 'gpu-a100', meterId: 'gpu_minute', sku: 'A100', name: 'A100 80 GiB', unitAmount: 0.06667, currency: 'USD', unit: '/min', dimensions: { gpu: 'A100', vram: '80' }, effectiveFrom: '2026-01-01', isBaseten: true, cogs: { cogsPerUnit: 0.040, utilizationAssumption: 70, marginPercent: 40 } },
  { id: 'gpu-rtx6000', meterId: 'gpu_minute', sku: 'RTX_PRO_6000', name: 'RTX PRO 6000 96 GiB', unitAmount: 0.06667, currency: 'USD', unit: '/min', dimensions: { gpu: 'RTX_PRO_6000', vram: '96' }, effectiveFrom: '2026-01-01', isBaseten: true, cogs: { cogsPerUnit: 0.040, utilizationAssumption: 65, marginPercent: 40 } },
  { id: 'gpu-h100', meterId: 'gpu_minute', sku: 'H100', name: 'H100 80 GiB', unitAmount: 0.10833, currency: 'USD', unit: '/min', dimensions: { gpu: 'H100', vram: '80' }, effectiveFrom: '2026-01-01', isBaseten: true, cogs: { cogsPerUnit: 0.065, utilizationAssumption: 78, marginPercent: 40 }, tiers: [{ minQuantity: 0, maxQuantity: 5000, unitAmount: 0.10833 }, { minQuantity: 5000, maxQuantity: 20000, unitAmount: 0.0975 }, { minQuantity: 20000, unitAmount: 0.0867 }], tierType: 'volume' },
  { id: 'gpu-b200', meterId: 'gpu_minute', sku: 'B200', name: 'B200 192 GiB', unitAmount: 0.16633, currency: 'USD', unit: '/min', dimensions: { gpu: 'B200', vram: '192' }, effectiveFrom: '2026-01-01', isBaseten: true, cogs: { cogsPerUnit: 0.100, utilizationAssumption: 82, marginPercent: 40 } },
];

// Real Baseten Model API rates (from baseten.co/pricing, Dec 2026)
export const MODEL_API_RATES: Price[] = [
  { id: 'model-gptoss-in', meterId: 'token_input', sku: 'gpt_oss_120b', name: 'GPT OSS 120B Input', unitAmount: 0.10, currency: 'USD', unit: '/1M tokens', dimensions: { model: 'gpt_oss_120b' }, effectiveFrom: '2026-01-01', isBaseten: true, cogs: { cogsPerUnit: 0.04, utilizationAssumption: 80, marginPercent: 60 } },
  { id: 'model-gptoss-out', meterId: 'token_output', sku: 'gpt_oss_120b', name: 'GPT OSS 120B Output', unitAmount: 0.50, currency: 'USD', unit: '/1M tokens', dimensions: { model: 'gpt_oss_120b' }, effectiveFrom: '2026-01-01', isBaseten: true, cogs: { cogsPerUnit: 0.20, utilizationAssumption: 80, marginPercent: 60 } },
  { id: 'model-dsflash-in', meterId: 'token_input', sku: 'deepseek_v4_flash', name: 'DeepSeek V4.1 Flash Input', unitAmount: 0.30, currency: 'USD', unit: '/1M tokens', dimensions: { model: 'deepseek_v4_flash' }, effectiveFrom: '2026-01-01', isBaseten: true, cogs: { cogsPerUnit: 0.12, utilizationAssumption: 75, marginPercent: 60 } },
  { id: 'model-dsflash-out', meterId: 'token_output', sku: 'deepseek_v4_flash', name: 'DeepSeek V4.1 Flash Output', unitAmount: 1.20, currency: 'USD', unit: '/1M tokens', dimensions: { model: 'deepseek_v4_flash' }, effectiveFrom: '2026-01-01', isBaseten: true, cogs: { cogsPerUnit: 0.48, utilizationAssumption: 75, marginPercent: 60 } },
  { id: 'model-nemotron-in', meterId: 'token_input', sku: 'nemotron_3_ultra', name: 'NVIDIA Nemotron 3 Ultra Input', unitAmount: 0.60, currency: 'USD', unit: '/1M tokens', dimensions: { model: 'nemotron_3_ultra' }, effectiveFrom: '2026-01-01', isBaseten: true, cogs: { cogsPerUnit: 0.24, utilizationAssumption: 70, marginPercent: 60 } },
  { id: 'model-nemotron-out', meterId: 'token_output', sku: 'nemotron_3_ultra', name: 'NVIDIA Nemotron 3 Ultra Output', unitAmount: 2.40, currency: 'USD', unit: '/1M tokens', dimensions: { model: 'nemotron_3_ultra' }, effectiveFrom: '2026-01-01', isBaseten: true, cogs: { cogsPerUnit: 0.96, utilizationAssumption: 70, marginPercent: 60 } },
  { id: 'model-glm53-in', meterId: 'token_input', sku: 'glm_5_3', name: 'GLM-5.3 Input', unitAmount: 1.40, currency: 'USD', unit: '/1M tokens', dimensions: { model: 'glm_5_3' }, effectiveFrom: '2026-01-01', isBaseten: true, cogs: { cogsPerUnit: 0.56, utilizationAssumption: 72, marginPercent: 60 }, tiers: [{ minQuantity: 0, maxQuantity: 100, unitAmount: 1.40 }, { minQuantity: 100, maxQuantity: 500, unitAmount: 1.26 }, { minQuantity: 500, unitAmount: 1.12 }], tierType: 'graduated' },
  { id: 'model-glm53-out', meterId: 'token_output', sku: 'glm_5_3', name: 'GLM-5.3 Output', unitAmount: 4.40, currency: 'USD', unit: '/1M tokens', dimensions: { model: 'glm_5_3' }, effectiveFrom: '2026-01-01', isBaseten: true, cogs: { cogsPerUnit: 1.76, utilizationAssumption: 72, marginPercent: 60 }, tiers: [{ minQuantity: 0, maxQuantity: 100, unitAmount: 4.40 }, { minQuantity: 100, maxQuantity: 500, unitAmount: 3.96 }, { minQuantity: 500, unitAmount: 3.52 }], tierType: 'graduated' },
  { id: 'model-kimi-in', meterId: 'token_input', sku: 'kimi_k3', name: 'Kimi K3 Input', unitAmount: 3.00, currency: 'USD', unit: '/1M tokens', dimensions: { model: 'kimi_k3' }, effectiveFrom: '2026-01-01', isBaseten: true, cogs: { cogsPerUnit: 1.20, utilizationAssumption: 68, marginPercent: 60 } },
  { id: 'model-kimi-out', meterId: 'token_output', sku: 'kimi_k3', name: 'Kimi K3 Output', unitAmount: 15.00, currency: 'USD', unit: '/1M tokens', dimensions: { model: 'kimi_k3' }, effectiveFrom: '2026-01-01', isBaseten: true, cogs: { cogsPerUnit: 6.00, utilizationAssumption: 68, marginPercent: 60 } },
];

// Training GPU rates (from baseten.co/pricing)
export const TRAINING_RATES: Price[] = [
  { id: 'train-t4', meterId: 'training_gpu_minute', sku: 'T4', name: 'T4 Training', unitAmount: 0.01052, currency: 'USD', unit: '/min', dimensions: { gpu: 'T4' }, effectiveFrom: '2026-01-01', isBaseten: true, cogs: { cogsPerUnit: 0.006, utilizationAssumption: 65, marginPercent: 43 } },
  { id: 'train-b200', meterId: 'training_gpu_minute', sku: 'B200_TRAIN', name: 'B200 Training', unitAmount: 0.16633, currency: 'USD', unit: '/min', dimensions: { gpu: 'B200' }, effectiveFrom: '2026-01-01', isBaseten: true, cogs: { cogsPerUnit: 0.100, utilizationAssumption: 80, marginPercent: 40 } },
];

// Sandbox/Runtime rates (from baseten.co/pricing)
export const SANDBOX_RATES: Price[] = [
  { id: 'sandbox-vcpu', meterId: 'vcpu_hour', sku: 'vcpu', name: 'vCPU Hour', unitAmount: 0.0655, currency: 'USD', unit: '/vCPU-hr', effectiveFrom: '2026-01-01', isBaseten: true, cogs: { cogsPerUnit: 0.025, utilizationAssumption: 60, marginPercent: 62 } },
  { id: 'sandbox-mem', meterId: 'gib_hour', sku: 'memory', name: 'Memory GiB Hour', unitAmount: 0.0211, currency: 'USD', unit: '/GiB-hr', effectiveFrom: '2026-01-01', isBaseten: true, cogs: { cogsPerUnit: 0.008, utilizationAssumption: 60, marginPercent: 62 } },
  { id: 'sandbox-storage', meterId: 'gib_month', sku: 'storage', name: 'Snapshot Storage', unitAmount: 0.20, currency: 'USD', unit: '/GiB-mo', effectiveFrom: '2026-01-01', isBaseten: true, cogs: { cogsPerUnit: 0.05, utilizationAssumption: 100, marginPercent: 75 } },
];

// Cached token rates (Model APIs)
export const CACHED_TOKEN_RATES: Price[] = [
  { id: 'model-gptoss-cached', meterId: 'token_cached', sku: 'gpt_oss_120b_cached', name: 'GPT OSS 120B Cached', unitAmount: 0.025, currency: 'USD', unit: '/1M tokens', dimensions: { model: 'gpt_oss_120b' }, effectiveFrom: '2026-01-01', isBaseten: true, cogs: { cogsPerUnit: 0.01, utilizationAssumption: 85, marginPercent: 60 } },
  { id: 'model-glm53-cached', meterId: 'token_cached', sku: 'glm_5_3_cached', name: 'GLM-5.3 Cached', unitAmount: 0.35, currency: 'USD', unit: '/1M tokens', dimensions: { model: 'glm_5_3' }, effectiveFrom: '2026-01-01', isBaseten: true, cogs: { cogsPerUnit: 0.14, utilizationAssumption: 80, marginPercent: 60 } },
];

// Dedicated Deployments routing (illustrative)
export const DEDICATED_DEPLOYMENT_RATES: Price[] = [
  { id: 'dedicated-deploy-route', meterId: 'dedicated_deployment_request', sku: 'DEDICATED_DEPLOY_ROUTE', name: 'Dedicated Deployments Route Request', unitAmount: 0.0002, currency: 'USD', unit: '/request', effectiveFrom: '2026-01-01', isBaseten: false, cogs: { cogsPerUnit: 0.00005, utilizationAssumption: 70, marginPercent: 75 } },
];

// Serverless Loops (illustrative)
export const LOOPS_RATES: Price[] = [
  { id: 'loops-exec', meterId: 'loop_execution', sku: 'LOOP_EXEC', name: 'Serverless Loop Execution', unitAmount: 0.0025, currency: 'USD', unit: '/execution', effectiveFrom: '2026-06-01', isBaseten: false, cogs: { cogsPerUnit: 0.0008, utilizationAssumption: 65, marginPercent: 68 } },
];

export const ALL_PRICES: Price[] = [
  ...GPU_RATES,
  ...MODEL_API_RATES,
  ...TRAINING_RATES,
  ...SANDBOX_RATES,
  ...CACHED_TOKEN_RATES,
  ...DEDICATED_DEPLOYMENT_RATES,
  ...LOOPS_RATES,
];

export const METERS: Meter[] = [
  { id: 'gpu_minute', name: 'GPU Minutes', unit: 'minutes', productLine: 'dedicated_inference', dimensions: ['gpu', 'region'] },
  { id: 'token_input', name: 'Input Tokens', unit: 'tokens', productLine: 'model_apis', dimensions: ['model', 'mode'] },
  { id: 'token_output', name: 'Output Tokens', unit: 'tokens', productLine: 'model_apis', dimensions: ['model', 'mode'] },
  { id: 'token_cached', name: 'Cached Tokens', unit: 'tokens', productLine: 'model_apis', dimensions: ['model'] },
  { id: 'training_gpu_minute', name: 'Training GPU Minutes', unit: 'minutes', productLine: 'training', dimensions: ['gpu'] },
  { id: 'vcpu_hour', name: 'vCPU Hours', unit: 'hours', productLine: 'sandboxes' },
  { id: 'gib_hour', name: 'Memory GiB Hours', unit: 'hours', productLine: 'sandboxes' },
  { id: 'gib_month', name: 'Storage GiB Months', unit: 'months', productLine: 'sandboxes' },
  { id: 'dedicated_deployment_request', name: 'Dedicated Deployments Route Requests', unit: 'requests', productLine: 'dedicated_deployments' },
  { id: 'loop_execution', name: 'Serverless Loop Executions', unit: 'executions', productLine: 'serverless_loops' },
];

// P1: Promotions
export const PROMOTIONS: Promotion[] = [
  {
    id: 'promo-loops-20',
    name: '20% Off Serverless Loops',
    description: 'Limited time: 20% off all Serverless Loops usage',
    discountPercent: 20,
    productLines: ['serverless_loops'],
    startDate: '2026-10-01',
    endDate: '2027-03-31',
    autoExpiry: true,
    isActive: true,
    priority: 'P1',
  },
  {
    id: 'promo-b200-launch',
    name: 'B200 Launch Special',
    description: '15% off B200 GPU for early adopters',
    discountPercent: 15,
    skus: ['B200'],
    startDate: '2026-11-01',
    endDate: '2027-01-31',
    autoExpiry: true,
    isActive: true,
    priority: 'P1',
  },
];

/** Active when flagged and (if autoExpiry) today is within [startDate, endDate]. */
export function isPromotionActive(promo: Promotion, asOf: Date = new Date()): boolean {
  if (!promo.isActive) return false;
  if (!promo.autoExpiry) return true;
  const start = new Date(promo.startDate);
  const end = new Date(promo.endDate);
  end.setHours(23, 59, 59, 999);
  return asOf >= start && asOf <= end;
}

// P1: Bundles
export const BUNDLES: Bundle[] = [
  {
    id: 'bundle-dedicated-deployments-apis',
    name: 'Dedicated Deployments + Model APIs Pool',
    description: 'Unified spend pool across dedicated deployments routing and Model API calls',
    products: [{ productLine: 'dedicated_deployments' }, { productLine: 'model_apis' }],
    discountPercent: 10,
    isProposed: true,
    priority: 'P1',
  },
  {
    id: 'bundle-finetune',
    name: 'Fine-tune to Serve',
    description: 'Training compute + dedicated inference deployment bundle',
    products: [{ productLine: 'training' }, { productLine: 'dedicated_inference' }],
    discountPercent: 15,
    isProposed: true,
    priority: 'P1',
  },
];

// P1: Discount schedules
/**
 * Commit / family discount tiers use half-open intervals:
 * minCommit inclusive, maxCommit exclusive (when set).
 * Display as "up to $X" / "over $X–$Y".
 */
export const DISCOUNT_SCHEDULES: DiscountSchedule[] = [
  {
    id: 'ds-commit-level',
    name: 'Commit-Based Discounts',
    type: 'commit_level',
    tiers: [
      { minCommit: 0, maxCommit: 50000, discountPercent: 0 },
      { minCommit: 50000, maxCommit: 100000, discountPercent: 5 },
      { minCommit: 100000, maxCommit: 250000, discountPercent: 10 },
      { minCommit: 250000, maxCommit: 500000, discountPercent: 15 },
      { minCommit: 500000, maxCommit: 1000000, discountPercent: 20 },
      { minCommit: 1000000, discountPercent: 25 },
    ],
    floor: 35, // 35% minimum margin
    priority: 'P1',
  },
  {
    id: 'ds-gpu-family',
    name: 'GPU Family Discounts',
    type: 'product_family',
    tiers: [
      { minCommit: 0, maxCommit: 10000, discountPercent: 0 },
      { minCommit: 10000, maxCommit: 50000, discountPercent: 8 },
      { minCommit: 50000, discountPercent: 12 },
    ],
    floor: 30,
    priority: 'P1',
  },
];

/** Resolve discount % for a commit amount using half-open [min, max) tiers. */
export function getCommitTierDiscount(
  commitAmount: number,
  tiers: { minCommit?: number; maxCommit?: number; discountPercent: number }[]
): number {
  const sorted = [...tiers].sort((a, b) => (a.minCommit ?? 0) - (b.minCommit ?? 0));
  for (const tier of sorted) {
    const min = tier.minCommit ?? 0;
    const max = tier.maxCommit;
    if (commitAmount >= min && (max === undefined || commitAmount < max)) {
      return tier.discountPercent;
    }
  }
  return sorted[sorted.length - 1]?.discountPercent ?? 0;
}

/** Human-readable non-overlapping tier label. */
export function formatCommitTierLabel(tier: {
  minCommit?: number;
  maxCommit?: number;
}): string {
  const min = tier.minCommit ?? 0;
  const max = tier.maxCommit;
  const fmt = (n: number) =>
    n >= 1000000 ? `$${n / 1000000}M` : n >= 1000 ? `$${n / 1000}K` : `$${n}`;
  if (min === 0 && max !== undefined) return `Up to ${fmt(max)}`;
  if (max === undefined) return `${fmt(min)}+`;
  return `Over ${fmt(min)}–${fmt(max)}`;
}

/**
 * Max discount % that keeps margin at or above the floor:
 * maxDiscount = (1 − cogs / (list × (1 − floor%))) × 100
 */
export function maxDiscountForMarginFloor(
  listPrice: number,
  cogs: number,
  marginFloorPercent: number
): number {
  if (listPrice <= 0) return 0;
  const minPrice = cogs / (1 - marginFloorPercent / 100);
  if (minPrice >= listPrice) return 0;
  return Math.max(0, ((listPrice - minPrice) / listPrice) * 100);
}

export function discountBreachesMarginFloor(
  listPrice: number,
  discountPercent: number,
  cogs: number,
  marginFloorPercent: number
): boolean {
  const { marginMet } = applyDiscountWithFloor(listPrice, discountPercent, marginFloorPercent, cogs);
  return !marginMet;
}

// Proposed Plans (NOT Baseten's actual plans - these are illustrative)
export const PLANS: Plan[] = [
  {
    id: 'payg',
    name: 'Pay-as-you-go',
    description: 'Usage-based pricing with no commitments. Perfect for getting started.',
    baseFee: 0,
    baseFeeUnit: 'month',
    discounts: [],
    entitlements: [
      { id: 'ent-payg-1', featureKey: 'model_apis', name: 'Model APIs Access', enabled: true },
      { id: 'ent-payg-2', featureKey: 'dedicated_inference', name: 'Dedicated Inference', enabled: true },
      { id: 'ent-payg-3', featureKey: 'rate_limit', name: 'Rate Limit', limit: 100, unit: 'req/min', enabled: true },
      { id: 'ent-payg-4', featureKey: 'support', name: 'Community Support', enabled: true },
    ],
    isProposed: true,
  },
  {
    id: 'pro',
    name: 'Pro',
    description: 'Prepaid credits with 10% discount. Includes priority support.',
    baseFee: 0,
    baseFeeUnit: 'month',
    discounts: [{ discountPercent: 10 }],
    entitlements: [
      { id: 'ent-pro-1', featureKey: 'model_apis', name: 'Model APIs Access', enabled: true },
      { id: 'ent-pro-2', featureKey: 'dedicated_inference', name: 'Dedicated Inference', enabled: true },
      { id: 'ent-pro-3', featureKey: 'rate_limit', name: 'Rate Limit', limit: 500, unit: 'req/min', enabled: true },
      { id: 'ent-pro-4', featureKey: 'support', name: 'Priority Support', enabled: true },
      { id: 'ent-pro-5', featureKey: 'regions', name: 'Multi-region', enabled: true },
      { id: 'ent-pro-6', featureKey: 'bundles', name: 'Bundle Discounts', enabled: true },
    ],
    isProposed: true,
    bundleIds: ['bundle-dedicated-deployments-apis'],
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    description: 'Custom contracts with volume discounts, reserved capacity, and SLAs.',
    baseFee: 0,
    baseFeeUnit: 'month',
    discounts: [{ discountPercent: 20 }],
    entitlements: [
      { id: 'ent-ent-1', featureKey: 'model_apis', name: 'Model APIs Access', enabled: true },
      { id: 'ent-ent-2', featureKey: 'dedicated_inference', name: 'Dedicated Inference', enabled: true },
      { id: 'ent-ent-3', featureKey: 'rate_limit', name: 'Rate Limit', limit: 10000, unit: 'req/min', enabled: true },
      { id: 'ent-ent-4', featureKey: 'support', name: 'Dedicated Support', enabled: true },
      { id: 'ent-ent-5', featureKey: 'regions', name: 'Custom Regions', enabled: true },
      { id: 'ent-ent-6', featureKey: 'sso', name: 'SSO/SCIM', enabled: true },
      { id: 'ent-ent-7', featureKey: 'sla', name: '99.9% SLA', enabled: true },
      { id: 'ent-ent-8', featureKey: 'reserved_capacity', name: 'Reserved Capacity', enabled: true },
      { id: 'ent-ent-9', featureKey: 'bundles', name: 'All Bundles', enabled: true },
    ],
    isProposed: true,
    bundleIds: ['bundle-dedicated-deployments-apis', 'bundle-finetune'],
  },
];

export const ADD_ONS: AddOn[] = [
  {
    id: 'addon-priority',
    name: 'Priority Compute',
    description: 'Guaranteed low-latency inference with priority queue access',
    priceModifier: 25,
    entitlements: [
      { id: 'ent-pri-1', featureKey: 'priority_queue', name: 'Priority Queue', enabled: true },
    ],
    isProposed: true,
  },
  {
    id: 'addon-batch',
    name: 'Batch Inference',
    description: 'Model APIs at 50% off with 24-hour completion window',
    priceModifier: -50,
    entitlements: [
      { id: 'ent-batch-1', featureKey: 'batch_enabled', name: 'Batch API Access', enabled: true },
      { id: 'ent-batch-2', featureKey: 'batch_queue_limit', name: 'Batch Queue Limit', limit: 1000000000, unit: 'tokens', enabled: true },
    ],
    isProposed: true,
  },
];

// P2: Partner programs
export const PARTNER_PROGRAMS: PartnerProgram[] = [
  {
    id: 'pp-startup',
    name: 'Startup Program',
    type: 'startup',
    creditGrant: 10000,
    eligibilityRules: ['< 50 employees', '< $10M funding', 'Founded < 3 years ago'],
    graduationCriteria: 'Spend > $5,000/month for 3 consecutive months',
    duration: 12,
    priority: 'P2',
  },
  {
    id: 'pp-accelerator',
    name: 'Accelerator Partners',
    type: 'accelerator',
    creditGrant: 25000,
    eligibilityRules: ['Active accelerator participant', 'YC, Techstars, or equivalent'],
    graduationCriteria: 'Demo Day + 6 months',
    duration: 18,
    priority: 'P2',
  },
];

// P1: Pricing experiments
export const PRICING_EXPERIMENTS: PricingExperiment[] = [
  {
    id: 'exp-batch-discount',
    name: 'Batch Discount Level Test',
    type: 'ab',
    status: 'completed',
    variants: [
      { id: 'control', name: '40% Off', priceModifier: -40, sampleSize: 1250 },
      { id: 'treatment', name: '50% Off', priceModifier: -50, sampleSize: 1250 },
    ],
    primaryMetric: 'batch_revenue_per_account',
    guardrailMetrics: ['realtime_revenue_per_account', 'gross_margin'],
    startDate: '2026-10-01',
    endDate: '2026-11-15',
    results: [
      { variantId: 'control', metric: 'batch_revenue_per_account', value: 127, lift: 0 },
      { variantId: 'treatment', metric: 'batch_revenue_per_account', value: 168, lift: 32.3 },
      { variantId: 'control', metric: 'adoption_rate', value: 18, lift: 0 },
      { variantId: 'treatment', metric: 'adoption_rate', value: 28, lift: 55.6 },
    ],
    priority: 'P1',
  },
  {
    id: 'exp-tier-pricing',
    name: 'Tiered vs Volume Pricing',
    type: 'cohort',
    status: 'running',
    variants: [
      { id: 'graduated', name: 'Graduated Tiers', priceModifier: 0, sampleSize: 500 },
      { id: 'volume', name: 'Volume Pricing', priceModifier: 0, sampleSize: 500 },
    ],
    primaryMetric: 'revenue_per_account',
    guardrailMetrics: ['churn_rate', 'expansion_rate'],
    startDate: '2026-11-01',
    priority: 'P1',
  },
];

// P2: WTP Survey results (illustrative)
export const WTP_SURVEYS: WTPSurveyResult[] = [
  {
    id: 'wtp-batch-startups',
    segment: 'Startups',
    method: 'van_westendorp',
    pricePoints: [
      { price: 30, tooCheap: 15, cheap: 45, expensive: 25, tooExpensive: 5 },
      { price: 40, tooCheap: 8, cheap: 35, expensive: 35, tooExpensive: 12 },
      { price: 50, tooCheap: 3, cheap: 25, expensive: 45, tooExpensive: 22 },
      { price: 60, tooCheap: 1, cheap: 15, expensive: 55, tooExpensive: 35 },
    ],
    optimalPrice: 45,
    acceptableRange: { min: 35, max: 55 },
    sampleSize: 150,
    priority: 'P2',
  },
  {
    id: 'wtp-reserved-enterprise',
    segment: 'Enterprise',
    method: 'gabor_granger',
    pricePoints: [
      { price: 5.00, willingness: 95 },
      { price: 5.50, willingness: 88 },
      { price: 6.00, willingness: 75 },
      { price: 6.50, willingness: 58 },
      { price: 7.00, willingness: 42 },
    ],
    optimalPrice: 6.00,
    sampleSize: 85,
    priority: 'P2',
  },
];

// Sample Customers (sized so dashboard KPIs are plausible vs Dec 2026)
export const SAMPLE_CUSTOMERS: Customer[] = [
  {
    id: 'cust-1',
    name: 'Acme AI Labs',
    email: 'billing@acmeai.com',
    segment: 'self_serve',
    planId: 'payg',
    addOnIds: [],
    creditBalance: 500,
    createdAt: '2026-06-01',
    currency: 'USD',
    attributionTags: { project: 'chatbot-v2', team: 'ml-platform' },
  },
  {
    id: 'cust-2',
    name: 'DataFlow Inc',
    email: 'finance@dataflow.io',
    segment: 'startup',
    planId: 'pro',
    addOnIds: [],
    contractId: 'contract-2',
    creditBalance: 2500,
    createdAt: '2026-03-15',
    currency: 'USD',
    attributionTags: { project: 'data-pipeline', team: 'engineering', environment: 'production' },
    planHistory: [
      { planId: 'payg', changedAt: '2026-03-15', reason: 'Initial signup' },
      { planId: 'pro', changedAt: '2026-06-01', reason: 'Upgrade for priority support' },
    ],
  },
  {
    id: 'cust-3',
    name: 'MegaCorp Enterprise',
    email: 'procurement@megacorp.com',
    segment: 'enterprise',
    planId: 'enterprise',
    addOnIds: [],
    contractId: 'contract-1',
    creditBalance: 150000,
    createdAt: '2026-01-01',
    currency: 'USD',
    attributionTags: { project: 'enterprise-ai', team: 'central-it', environment: 'production' },
  },
  {
    id: 'cust-4',
    name: 'Euro Tech GmbH',
    email: 'billing@eurotech.de',
    segment: 'startup',
    planId: 'pro',
    addOnIds: [],
    creditBalance: 3000,
    createdAt: '2026-08-01',
    currency: 'EUR',
    attributionTags: { project: 'nlp-service', team: 'ai-team' },
  },
  {
    id: 'cust-5',
    name: 'TechStartup AI',
    email: 'ops@techstartup.ai',
    segment: 'startup',
    planId: 'pro',
    addOnIds: [],
    contractId: 'contract-3',
    creditBalance: 8000,
    createdAt: '2026-09-01',
    currency: 'USD',
    attributionTags: { project: 'agent-runtime', team: 'product' },
  },
  {
    id: 'cust-6', name: 'NovaSense', email: 'fin@novasense.io', segment: 'self_serve', planId: 'payg', addOnIds: [], creditBalance: 200, createdAt: '2026-01-12', currency: 'USD', attributionTags: { project: 'demo', team: 'eng' },
  },
  {
    id: 'cust-7', name: 'BrightVector', email: 'ap@brightvector.com', segment: 'self_serve', planId: 'payg', addOnIds: [], creditBalance: 750, createdAt: '2026-11-01', currency: 'USD', attributionTags: { project: 'rag', team: 'ml' },
  },
  {
    id: 'cust-8', name: 'Orbit Labs', email: 'billing@orbitlabs.ai', segment: 'startup', planId: 'pro', addOnIds: [], contractId: 'contract-4', creditBalance: 12000, createdAt: '2026-04-01', currency: 'USD', attributionTags: { project: 'search', team: 'platform' },
  },
  {
    id: 'cust-9', name: 'Helix Health', email: 'it@helix.health', segment: 'enterprise', planId: 'enterprise', addOnIds: [], contractId: 'contract-5', creditBalance: 80000, createdAt: '2026-02-01', currency: 'USD', attributionTags: { project: 'clinical-nlp', team: 'it' },
  },
  {
    id: 'cust-10', name: 'Quartz Media', email: 'ads@quartz.media', segment: 'startup', planId: 'pro', addOnIds: [], creditBalance: 4500, createdAt: '2026-02-01', currency: 'USD', attributionTags: { project: 'moderation', team: 'ads' },
  },
  {
    id: 'cust-11', name: 'Northwind Robotics', email: 'cio@nwrobotics.com', segment: 'enterprise', planId: 'enterprise', addOnIds: [], contractId: 'contract-6', creditBalance: 220000, createdAt: '2026-12-01', currency: 'USD', attributionTags: { project: 'fleet', team: 'robotics' },
  },
  {
    id: 'cust-12', name: 'PixelForge', email: 'hello@pixelforge.dev', segment: 'self_serve', planId: 'payg', addOnIds: [], creditBalance: 120, createdAt: '2026-03-01', currency: 'USD', attributionTags: { project: 'gen-image', team: 'product' },
  },
  {
    id: 'cust-13', name: 'Summit Analytics', email: 'finance@summit.analytics', segment: 'startup', planId: 'pro', addOnIds: [], contractId: 'contract-7', creditBalance: 9000, createdAt: '2026-07-15', currency: 'USD', attributionTags: { project: 'bi-copilot', team: 'data' },
  },
  {
    id: 'cust-14', name: 'Atlas Bank', email: 'vendor@atlas.bank', segment: 'enterprise', planId: 'enterprise', addOnIds: [], contractId: 'contract-8', creditBalance: 300000, createdAt: '2026-01-15', currency: 'USD', attributionTags: { project: 'fraud', team: 'risk' },
  },
  {
    id: 'cust-15', name: 'Cedar Soft', email: 'ap@cedar.soft', segment: 'self_serve', planId: 'payg', addOnIds: [], creditBalance: 350, createdAt: '2026-04-01', currency: 'USD', attributionTags: { project: 'support-bot', team: 'cx' },
  },
  {
    id: 'cust-16', name: 'Kinetic Energy AI', email: 'ops@kinetic.energy', segment: 'startup', planId: 'pro', addOnIds: [], creditBalance: 6000, createdAt: '2026-10-01', currency: 'USD', attributionTags: { project: 'forecast', team: 'ops' },
  },
];

// P1: Sample spend controls
export const SAMPLE_SPEND_CONTROLS: SpendControl[] = [
  {
    id: 'sc-1',
    customerId: 'cust-1',
    type: 'budget',
    scope: 'account',
    amount: 1000,
    alertThresholds: [50, 80, 100],
    currentSpend: 450,
    period: 'monthly',
    priority: 'P1',
  },
  {
    id: 'sc-2',
    customerId: 'cust-3',
    type: 'budget',
    scope: 'project',
    scopeId: 'enterprise-ai',
    amount: 50000,
    alertThresholds: [50, 80, 100],
    currentSpend: 42000,
    period: 'monthly',
    priority: 'P1',
  },
];

// P1: Sample Salesforce opportunities (simulated)
export const SAMPLE_SF_OPPORTUNITIES: SalesforceOpportunity[] = [
  {
    id: 'sf-opp-1',
    name: 'DataFlow - Annual Upgrade',
    accountId: 'sf-acc-2',
    accountName: 'DataFlow Inc',
    stage: 'Proposal',
    amount: 60000,
    // Noon UTC so integrations table stays on the intended close day in US timezones
    closeDate: '2027-01-15T12:00:00Z',
    lastSynced: '2026-12-13T12:00:00.000Z',
    priority: 'P1',
  },
  {
    id: 'sf-opp-2',
    name: 'MegaCorp - Expansion',
    accountId: 'sf-acc-3',
    accountName: 'MegaCorp Enterprise',
    stage: 'Negotiation',
    amount: 250000,
    closeDate: '2027-02-28T12:00:00Z',
    contractId: 'contract-1',
    lastSynced: '2026-12-13T12:00:00.000Z',
    priority: 'P1',
  },
];

// P1: Margin analytics (illustrative)
export const SAMPLE_MARGIN_ANALYTICS: MarginAnalytics = {
  bySku: [
    { sku: 'H100', revenue: 850000, cogs: 510000, margin: 40 },
    { sku: 'A100', revenue: 420000, cogs: 252000, margin: 40 },
    { sku: 'glm_5_3', revenue: 380000, cogs: 152000, margin: 60 },
    { sku: 'kimi_k3', revenue: 290000, cogs: 116000, margin: 60 },
    { sku: 'L4', revenue: 180000, cogs: 102600, margin: 43 },
  ],
  byCustomer: [
    { customerId: 'cust-3', name: 'MegaCorp Enterprise', revenue: 150000, cogs: 82500, margin: 45 },
    { customerId: 'cust-2', name: 'DataFlow Inc', revenue: 8500, cogs: 4250, margin: 50 },
    { customerId: 'cust-1', name: 'Acme AI Labs', revenue: 450, cogs: 180, margin: 60 },
  ],
  byGpuType: [
    { gpu: 'H100', revenue: 850000, cogs: 510000, margin: 40, utilization: 78 },
    { gpu: 'A100', revenue: 420000, cogs: 252000, margin: 40, utilization: 70 },
    { gpu: 'L4', revenue: 180000, cogs: 102600, margin: 43, utilization: 72 },
    { gpu: 'B200', revenue: 95000, cogs: 57000, margin: 40, utilization: 82 },
  ],
  reservedUtilization: [
    { customerId: 'cust-3', reserved: 8, used: 6.2, utilization: 77.5 },
  ],
};

// P1: Discount leakage (illustrative)
export const SAMPLE_DISCOUNT_LEAKAGE: DiscountLeakage = {
  byRep: [
    { rep: 'Sarah Chen', deals: 12, avgDiscount: 18.5, leakage: 2.3 },
    { rep: 'Mike Johnson', deals: 8, avgDiscount: 22.1, leakage: 4.8 },
    { rep: 'Emily Davis', deals: 15, avgDiscount: 16.2, leakage: 1.1 },
  ],
  bySegment: [
    { segment: 'Enterprise', deals: 25, avgDiscount: 21.5, leakage: 3.2 },
    { segment: 'Startup', deals: 45, avgDiscount: 12.8, leakage: 1.5 },
    { segment: 'Self-serve', deals: 120, avgDiscount: 0, leakage: 0 },
  ],
  bySku: [
    { sku: 'H100', listPrice: 0.10833, avgRealized: 0.0867, leakage: 20.0 },
    { sku: 'glm_5_3', listPrice: 1.40, avgRealized: 1.26, leakage: 10.0 },
    { sku: 'kimi_k3', listPrice: 3.00, avgRealized: 2.70, leakage: 10.0 },
  ],
};

// Demo Steps based on the 6-minute demo script
export const DEMO_STEPS: DemoStep[] = [
  {
    id: 'step-0',
    title: 'The Problem',
    description: 'Tokens, GPU-minutes, sandboxes and dedicated deployments are priced separately. See the unified price book.',
    route: '/price-book',
    duration: '0:45',
    completed: false,
  },
  {
    id: 'step-1',
    title: 'Self-Serve Flow',
    description: 'Developer signs up, buys credits, runs GLM-5.3, sees real-time spend and budget alerts.',
    route: '/billing',
    duration: '1:00',
    completed: false,
  },
  {
    id: 'step-2',
    title: 'Enterprise Quote',
    description: 'Build a $1.2M ramp commit with reserved H100s. 22% discount triggers deal desk approval.',
    route: '/quotes',
    duration: '1:15',
    completed: false,
  },
  {
    id: 'step-3',
    title: 'Contract to Bill',
    description: 'Signed quote becomes contract. Usage streams in, commit draws down, invoice generated.',
    route: '/billing',
    duration: '1:00',
    completed: false,
  },
  {
    id: 'step-4',
    title: 'New Product Launch (GTM)',
    description: 'Design pricing for a new product, package it into plans, and publish SKUs to the Price Book and Quotes.',
    route: '/product-launch',
    duration: '1:15',
    completed: false,
  },
  {
    id: 'step-5',
    title: 'Measure',
    description:
      'Dashboard Moneti + Sales Opportunities highlight, then KPIs, adoption, and margin. See more opens Customer Insights.',
    route: '/dashboard',
    duration: '0:45',
    completed: false,
  },
  {
    id: 'step-6',
    title: 'Executive Walkthrough',
    description:
      'Close the loop: dashboard/Moneti → price book → MegaCorp $500K → billing → Pricing & Margin Manager → Products & Customer Insights.',
    route: '/walkthrough',
    duration: '0:45',
    completed: false,
  },
  // Deep dive steps for P1/P2 features
  {
    id: 'step-dd-1',
    title: 'Deep Dive: Tiered Pricing',
    description: 'See graduated and volume tiers in action with margin visibility.',
    route: '/price-book?tab=tiers',
    duration: '0:30',
    completed: false,
    isDeepDive: true,
    priority: 'P1',
  },
  {
    id: 'step-dd-2',
    title: 'Deep Dive: Spend Controls',
    description: 'Set budgets, alerts, and hard caps per project or team.',
    route: '/billing?tab=controls',
    duration: '0:30',
    completed: false,
    isDeepDive: true,
    priority: 'P1',
  },
  {
    id: 'step-dd-3',
    title: 'Deep Dive: Products & Customer Insights',
    description:
      'Product vs Customer sections: Sales Opportunities (cross-sell, share of wallet), high growth, cohorts — ask Moneti too.',
    route: '/insights?section=customer#sales-opportunities',
    duration: '0:45',
    completed: false,
    isDeepDive: true,
    priority: 'P1',
  },
  {
    id: 'step-dd-4',
    title: 'Deep Dive: Integrations',
    description: 'Salesforce sync, NetSuite rev rec, marketplace offers.',
    route: '/integrations',
    duration: '0:30',
    completed: false,
    isDeepDive: true,
    priority: 'P1',
  },
  {
    id: 'step-dd-5',
    title: 'Deep Dive: Pricing & Margin Manager',
    description: 'Manage pricing, discount settings, costs, and see margin analytics by product and customer.',
    route: '/pricing-admin',
    duration: '1:00',
    completed: false,
    isDeepDive: true,
    priority: 'P1',
  },
];

/**
 * Stacking order (also shown in Price Book + Docs):
 * List → Plan → Promo → Bundle → Add-on → Contract/Commit → Batch
 * Each step multiplies the prior result. Add-on may be a markup (positive %) or discount (negative %).
 */
export function calculateEffectivePrice(
  listPrice: number,
  planDiscount: number = 0,
  addOnModifier: number = 0,
  contractDiscount: number = 0,
  batchDiscount: number = 0,
  promoDiscount: number = 0,
  bundleDiscount: number = 0
): {
  effectivePrice: number;
  breakdown: {
    list: number;
    planDiscount: number;
    promoDiscount: number;
    bundleDiscount: number;
    addOnModifier: number;
    contractDiscount: number;
    batchDiscount: number;
  };
} {
  let price = listPrice;
  price = price * (1 - planDiscount / 100);
  price = price * (1 - promoDiscount / 100);
  price = price * (1 - bundleDiscount / 100);
  if (addOnModifier !== 0) {
    price = price * (1 + addOnModifier / 100);
  }
  price = price * (1 - contractDiscount / 100);
  price = price * (1 - batchDiscount / 100);

  return {
    effectivePrice: Math.max(0, price),
    breakdown: {
      list: listPrice,
      planDiscount,
      promoDiscount,
      bundleDiscount,
      addOnModifier,
      contractDiscount,
      batchDiscount,
    },
  };
}

// P1: Calculate tiered price
export function calculateTieredPrice(
  quantity: number,
  tiers: { minQuantity: number; maxQuantity?: number; unitAmount: number }[],
  tierType: 'graduated' | 'volume'
): { total: number; breakdown: { tier: number; quantity: number; rate: number; amount: number }[] } {
  const breakdown: { tier: number; quantity: number; rate: number; amount: number }[] = [];
  
  if (tierType === 'volume') {
    // Volume: all units at the tier rate that quantity falls into
    const applicableTier = tiers.find(t => 
      quantity >= t.minQuantity && (t.maxQuantity === undefined || quantity < t.maxQuantity)
    ) || tiers[tiers.length - 1];
    const total = quantity * applicableTier.unitAmount;
    breakdown.push({ tier: tiers.indexOf(applicableTier) + 1, quantity, rate: applicableTier.unitAmount, amount: total });
    return { total, breakdown };
  } else {
    // Graduated: each tier's units at their respective rates
    let remaining = quantity;
    let total = 0;
    
    for (let i = 0; i < tiers.length && remaining > 0; i++) {
      const tier = tiers[i];
      const tierMax = tier.maxQuantity ?? Infinity;
      const tierRange = tierMax - tier.minQuantity;
      const tierQuantity = Math.min(remaining, tierRange);
      const tierAmount = tierQuantity * tier.unitAmount;
      
      breakdown.push({ tier: i + 1, quantity: tierQuantity, rate: tier.unitAmount, amount: tierAmount });
      total += tierAmount;
      remaining -= tierQuantity;
    }
    
    return { total, breakdown };
  }
}

// P1: Calculate proration for plan changes
export function calculateProration(
  oldPlanFee: number,
  newPlanFee: number,
  daysRemaining: number,
  totalDays: number
): { credit: number; charge: number; net: number } {
  const dailyOld = oldPlanFee / totalDays;
  const dailyNew = newPlanFee / totalDays;
  const credit = dailyOld * daysRemaining;
  const charge = dailyNew * daysRemaining;
  return { credit, charge, net: charge - credit };
}

// P1: Calculate reserved capacity with burst
export function calculateReservedWithBurst(
  reservedGpus: number,
  reservedRate: number,
  usedMinutes: number,
  burstMinutes: number,
  burstRate: number
): { reservedCost: number; burstCost: number; total: number; utilization: number } {
  const reservedMinutesAvailable = reservedGpus * 30 * 24 * 60; // month of minutes
  const reservedCost = reservedGpus * reservedRate;
  const burstCost = burstMinutes * burstRate;
  const utilization = Math.min(100, (usedMinutes / reservedMinutesAvailable) * 100);
  return { reservedCost, burstCost, total: reservedCost + burstCost, utilization };
}

// P1: Apply discount with floor
export function applyDiscountWithFloor(
  listPrice: number,
  discountPercent: number,
  marginFloor: number,
  cogs: number
): { finalPrice: number; actualDiscount: number; marginMet: boolean } {
  const targetPrice = listPrice * (1 - discountPercent / 100);
  const minPrice = cogs / (1 - marginFloor / 100);
  const finalPrice = Math.max(targetPrice, minPrice);
  const actualDiscount = ((listPrice - finalPrice) / listPrice) * 100;
  return { finalPrice, actualDiscount, marginMet: targetPrice >= minPrice };
}

// P1: Convert currency
export function convertCurrency(amount: number, from: Currency, to: Currency): number {
  if (from === to) return amount;
  const inUsd = amount / FX_RATES[from];
  return inUsd * FX_RATES[to];
}

// P1: Calculate credit breakage (expired credits)
export function calculateBreakage(
  credits: { amount: number; expiresAt: string }[],
  asOfDate: Date
): { expired: number; remaining: number } {
  let expired = 0;
  let remaining = 0;
  
  for (const credit of credits) {
    if (new Date(credit.expiresAt) < asOfDate) {
      expired += credit.amount;
    } else {
      remaining += credit.amount;
    }
  }
  
  return { expired, remaining };
}

/** Apply a usage/invoice charge against remaining commit. */
export function applyCommitDrawdown(
  commitAmount: number,
  commitUsed: number,
  charge: number
): { applied: number; overage: number; newUsed: number } {
  const remaining = Math.max(0, commitAmount - commitUsed);
  const applied = Math.min(Math.max(0, charge), remaining);
  const overage = Math.max(0, charge - applied);
  const newUsed = Math.min(commitAmount, commitUsed + applied);
  return { applied, overage, newUsed };
}

// Format currency
export function formatCurrency(amount: number, decimals: number = 2, currency: Currency = 'USD'): string {
  const symbols: Record<Currency, string> = { USD: '$', EUR: '€', GBP: '£' };
  return symbols[currency] + amount.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

// Format large numbers
export function formatNumber(num: number): string {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M';
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K';
  }
  return num.toString();
}

// Product catalog item for quote builder
export interface CatalogProduct {
  id: string;
  priceId: string;
  sku: string;
  name: string;
  productFamily: string;
  productFamilyLabel: string;
  listPrice: number;
  unit: string;
  hasTerms?: boolean;
  defaultQuantity?: number;
  cogs?: number;
}

// Build product catalog from all prices for quote builder
export function buildProductCatalog(prices: Price[], batchEnabled: boolean): CatalogProduct[] {
  const catalog: CatalogProduct[] = [];
  
  // Add GPU products
  const gpuPrices = prices.filter(p => p.meterId === 'gpu_minute');
  gpuPrices.forEach(p => {
    catalog.push({
      id: `cat-gpu-${p.sku}`,
      priceId: p.id,
      sku: p.sku,
      name: p.name,
      productFamily: 'dedicated_inference',
      productFamilyLabel: 'Dedicated Inference (GPU)',
      listPrice: p.unitAmount * 60, // Convert to per hour for quotes
      unit: 'GPU-hours',
      defaultQuantity: 100,
      cogs: p.cogs?.cogsPerUnit ? p.cogs.cogsPerUnit * 60 : undefined,
    });
  });
  
  // Add Model API products
  const modelPrices = prices.filter(p => 
    (p.meterId === 'token_input' || p.meterId === 'token_output') && 
    !p.dimensions?.mode?.includes('batch')
  );
  const modelGroups = new Map<string, { input?: Price; output?: Price }>();
  modelPrices.forEach(p => {
    const model = p.dimensions?.model ?? 'unknown';
    if (!modelGroups.has(model)) modelGroups.set(model, {});
    const group = modelGroups.get(model)!;
    if (p.meterId === 'token_input') group.input = p;
    else group.output = p;
  });
  
  modelGroups.forEach((group, model) => {
    if (group.input) {
      catalog.push({
        id: `cat-model-in-${model}`,
        priceId: group.input.id,
        sku: group.input.sku,
        name: `${group.input.name}`,
        productFamily: 'model_apis',
        productFamilyLabel: 'Model APIs',
        listPrice: group.input.unitAmount,
        unit: 'M tokens',
        defaultQuantity: 100,
        cogs: group.input.cogs?.cogsPerUnit,
      });
    }
    if (group.output) {
      catalog.push({
        id: `cat-model-out-${model}`,
        priceId: group.output.id,
        sku: group.output.sku,
        name: `${group.output.name}`,
        productFamily: 'model_apis',
        productFamilyLabel: 'Model APIs',
        listPrice: group.output.unitAmount,
        unit: 'M tokens',
        defaultQuantity: 20,
        cogs: group.output.cogs?.cogsPerUnit,
      });
    }
  });
  
  // Add Batch Model API products (if enabled)
  if (batchEnabled) {
    const batchPrices = prices.filter(p => p.dimensions?.mode === 'batch');
    const batchGroups = new Map<string, { input?: Price; output?: Price }>();
    batchPrices.forEach(p => {
      const model = p.dimensions?.model ?? 'unknown';
      if (!batchGroups.has(model)) batchGroups.set(model, {});
      const group = batchGroups.get(model)!;
      if (p.meterId === 'token_input') group.input = p;
      else group.output = p;
    });
    
    batchGroups.forEach((group, model) => {
      if (group.input) {
        catalog.push({
          id: `cat-batch-in-${model}`,
          priceId: group.input.id,
          sku: `${group.input.sku}_batch`,
          name: `${group.input.name.replace(' Input', '')} Batch Input`,
          productFamily: 'model_apis',
          productFamilyLabel: 'Model APIs (Batch)',
          listPrice: group.input.unitAmount,
          unit: 'M tokens',
          defaultQuantity: 500,
        });
      }
      if (group.output) {
        catalog.push({
          id: `cat-batch-out-${model}`,
          priceId: group.output.id,
          sku: `${group.output.sku}_batch`,
          name: `${group.output.name.replace(' Output', '')} Batch Output`,
          productFamily: 'model_apis',
          productFamilyLabel: 'Model APIs (Batch)',
          listPrice: group.output.unitAmount,
          unit: 'M tokens',
          defaultQuantity: 100,
        });
      }
    });
  }
  
  // Add Training products
  const trainingPrices = prices.filter(p => p.meterId === 'training_gpu_minute');
  trainingPrices.forEach(p => {
    catalog.push({
      id: `cat-train-${p.sku}`,
      priceId: p.id,
      sku: p.sku,
      name: `${p.name}`,
      productFamily: 'training',
      productFamilyLabel: 'Training',
      listPrice: p.unitAmount * 60,
      unit: 'GPU-hours',
      defaultQuantity: 50,
      cogs: p.cogs?.cogsPerUnit ? p.cogs.cogsPerUnit * 60 : undefined,
    });
  });
  
  // Add Sandbox products
  const sandboxPrices = prices.filter(p => 
    p.meterId === 'vcpu_hour' || p.meterId === 'gib_hour' || p.meterId === 'gib_month'
  );
  sandboxPrices.forEach(p => {
    catalog.push({
      id: `cat-sandbox-${p.sku}`,
      priceId: p.id,
      sku: p.sku,
      name: p.name,
      productFamily: 'sandboxes',
      productFamilyLabel: 'Sandboxes & Storage',
      listPrice: p.unitAmount,
      unit: p.unit.replace('/', ''),
      defaultQuantity: p.meterId === 'vcpu_hour' ? 100 : p.meterId === 'gib_hour' ? 256 : 50,
      cogs: p.cogs?.cogsPerUnit,
    });
  });
  
  // Add Reserved Capacity options
  ['H100', 'A100', 'L4'].forEach(gpu => {
    const gpuPrice = gpuPrices.find(p => p.sku === gpu);
    if (gpuPrice) {
      const monthlyRate = gpuPrice.unitAmount * 60 * 24 * 30 * 0.7; // 30% discount for reserved
      catalog.push({
        id: `cat-reserved-${gpu}`,
        priceId: gpuPrice.id,
        sku: `reserved_${gpu}`,
        name: `Reserved ${gpu} Capacity`,
        productFamily: 'reserved',
        productFamilyLabel: 'Reserved Capacity',
        listPrice: monthlyRate,
        unit: 'GPU/month',
        hasTerms: true,
        defaultQuantity: 4,
        cogs: gpuPrice.cogs?.cogsPerUnit ? gpuPrice.cogs.cogsPerUnit * 60 * 24 * 30 * 0.7 : undefined,
      });
    }
  });
  
  // Add Bundles
  BUNDLES.forEach(bundle => {
    catalog.push({
      id: `cat-bundle-${bundle.id}`,
      priceId: bundle.id,
      sku: bundle.id,
      name: bundle.name,
      productFamily: 'bundle',
      productFamilyLabel: 'Bundles',
      listPrice: 0, // Bundles are discounts, not direct pricing
      unit: 'bundle',
      defaultQuantity: 1,
    });
  });
  
  // Add Commit options
  [100000, 250000, 500000, 1000000].forEach(amount => {
    catalog.push({
      id: `cat-commit-${amount}`,
      priceId: `commit-${amount}`,
      sku: `commit_${amount}`,
      name: `Annual Commit $${formatNumber(amount)}`,
      productFamily: 'commit',
      productFamilyLabel: 'Committed Spend',
      listPrice: amount,
      unit: 'year',
      hasTerms: true,
      defaultQuantity: 1,
    });
  });

  // SKUs published from New Product Launch (GTM) (non-batch)
  const launchPrices = prices.filter((p) => p.dimensions?.source === 'product_launch');
  launchPrices.forEach((p) => {
    catalog.push({
      id: `cat-launch-${p.id}`,
      priceId: p.id,
      sku: p.sku,
      name: p.name,
      productFamily: 'launch',
      productFamilyLabel: p.dimensions?.launchName
        ? `New Product: ${p.dimensions.launchName}`
        : 'New Products',
      listPrice: p.unitAmount,
      unit: p.unit.replace(/^\//, '') || 'unit',
      defaultQuantity: 1,
      cogs: p.cogs?.cogsPerUnit,
    });
  });
  
  return catalog;
}

// Get grouped catalog for dropdown
export function getGroupedCatalog(catalog: CatalogProduct[]): Map<string, CatalogProduct[]> {
  const grouped = new Map<string, CatalogProduct[]>();
  catalog.forEach(item => {
    const family = item.productFamilyLabel;
    if (!grouped.has(family)) grouped.set(family, []);
    grouped.get(family)!.push(item);
  });
  return grouped;
}

// Calculate quote line item totals
export function calculateQuoteLineTotal(
  quantity: number,
  listPrice: number,
  lineDiscount: number,
  termMonths?: number
): { netPrice: number; total: number } {
  const netPrice = listPrice * (1 - lineDiscount / 100);
  const termMultiplier = termMonths ? termMonths / 12 : 1;
  const total = quantity * netPrice * termMultiplier;
  return { netPrice, total };
}

// Calculate quote totals and approval logic
export function calculateQuoteTotals(
  lineItems: { listPrice: number; quantity: number; discountPercent: number; total: number; termMonths?: number; cogs?: number }[],
  overallDiscount: number,
  commitAmount: number,
  discountThreshold: number = 20,
  marginFloor: number = 35
): { 
  subtotal: number; 
  totalDiscount: number; 
  tcv: number; 
  blendedDiscount: number; 
  marginPercent: number; 
  approvalRequired: boolean; 
  approvalReasons: string[];
} {
  const subtotal = lineItems.reduce((sum, item) => {
    const termMultiplier = item.termMonths ? item.termMonths / 12 : 1;
    return sum + (item.quantity * item.listPrice * termMultiplier);
  }, 0);
  
  const lineDiscountTotal = lineItems.reduce((sum, item) => {
    const termMultiplier = item.termMonths ? item.termMonths / 12 : 1;
    const lineListTotal = item.quantity * item.listPrice * termMultiplier;
    return sum + (lineListTotal * item.discountPercent / 100);
  }, 0);
  
  const afterLineDiscounts = subtotal - lineDiscountTotal;
  const overallDiscountAmount = afterLineDiscounts * (overallDiscount / 100);
  const tcv = afterLineDiscounts - overallDiscountAmount;
  const totalDiscount = lineDiscountTotal + overallDiscountAmount;
  const blendedDiscount = subtotal > 0 ? (totalDiscount / subtotal) * 100 : 0;
  
  // Calculate margin
  const totalCogs = lineItems.reduce((sum, item) => sum + (item.cogs ?? 0) * item.quantity, 0);
  const marginPercent = tcv > 0 ? Math.round(((tcv - totalCogs) / tcv) * 100) : 65;
  
  // Approval logic
  const approvalReasons: string[] = [];
  
  // Check blended discount threshold
  if (blendedDiscount > discountThreshold) {
    approvalReasons.push(`Blended discount ${blendedDiscount.toFixed(1)}% exceeds ${discountThreshold}% threshold`);
  }
  
  // Check individual line discounts
  lineItems.forEach((item, index) => {
    if (item.discountPercent > discountThreshold) {
      approvalReasons.push(`Line ${index + 1} discount ${item.discountPercent}% exceeds ${discountThreshold}% threshold`);
    }
  });
  
  // Check overall discount
  if (overallDiscount > discountThreshold) {
    approvalReasons.push(`Overall discount ${overallDiscount}% exceeds ${discountThreshold}% threshold`);
  }
  
  // Check margin floor
  if (marginPercent < marginFloor) {
    approvalReasons.push(`Estimated margin ${marginPercent}% below ${marginFloor}% floor`);
  }
  
  return {
    subtotal,
    totalDiscount,
    tcv,
    blendedDiscount,
    marginPercent,
    approvalRequired: approvalReasons.length > 0,
    approvalReasons,
  };
}

// =====================================================
// PRICING ADMIN DATA (Illustrative)
// =====================================================

// Default approval thresholds
export const DEFAULT_APPROVAL_THRESHOLDS: ApprovalThreshold[] = [
  { id: 'tier-rep', tier: 'rep', tierLabel: 'Sales Rep', maxDiscount: 10, requiresSecondary: false },
  { id: 'tier-manager', tier: 'manager', tierLabel: 'Sales Manager', maxDiscount: 20, tcvFloor: 50000, requiresSecondary: false },
  { id: 'tier-deal-desk', tier: 'deal_desk', tierLabel: 'Deal Desk', maxDiscount: 30, tcvFloor: 100000, requiresSecondary: true },
  { id: 'tier-cfo', tier: 'cfo', tierLabel: 'CFO', maxDiscount: 50, tcvFloor: 500000, requiresSecondary: true },
];

// Default discount floors
export const DEFAULT_DISCOUNT_FLOORS: DiscountFloor[] = [
  { id: 'floor-global', scope: 'global', type: 'min_margin', value: 35, enabled: true },
  { id: 'floor-gpu', scope: 'family', scopeId: 'dedicated_inference', scopeName: 'Dedicated Inference', type: 'min_margin', value: 30, enabled: true },
  { id: 'floor-model-apis', scope: 'family', scopeId: 'model_apis', scopeName: 'Model APIs', type: 'min_margin', value: 45, enabled: true },
  { id: 'floor-h100', scope: 'sku', scopeId: 'H100', scopeName: 'H100', type: 'min_price', value: 0.065, enabled: true },
  { id: 'floor-glm53', scope: 'sku', scopeId: 'glm_5_3', scopeName: 'GLM-5.3', type: 'min_margin', value: 50, enabled: true },
];

// Default cost settings
export const DEFAULT_COST_SETTINGS: CostSettings = {
  gpuCosts: [
    { gpuType: 'L4', costPerHour: 0.48, utilization: 72 },
    { gpuType: 'A10G', costPerHour: 0.72, utilization: 68 },
    { gpuType: 'H100_MIG', costPerHour: 2.28, utilization: 75 },
    { gpuType: 'A100', costPerHour: 2.40, utilization: 70 },
    { gpuType: 'RTX_PRO_6000', costPerHour: 2.40, utilization: 65 },
    { gpuType: 'H100', costPerHour: 3.90, utilization: 78 },
    { gpuType: 'B200', costPerHour: 6.00, utilization: 82 },
  ],
  tokenServingCosts: [
    { model: 'gpt_oss_120b', inputCostPer1M: 0.04, outputCostPer1M: 0.20 },
    { model: 'deepseek_v4_flash', inputCostPer1M: 0.12, outputCostPer1M: 0.48 },
    { model: 'nemotron_3_ultra', inputCostPer1M: 0.24, outputCostPer1M: 0.96 },
    { model: 'glm_5_3', inputCostPer1M: 0.56, outputCostPer1M: 1.76 },
    { model: 'kimi_k3', inputCostPer1M: 1.20, outputCostPer1M: 6.00 },
  ],
  overheadAllocation: [
    { productFamily: 'model_apis', overheadPercent: 8 },
    { productFamily: 'dedicated_inference', overheadPercent: 12 },
    { productFamily: 'training', overheadPercent: 10 },
    { productFamily: 'sandboxes', overheadPercent: 15 },
    { productFamily: 'serverless_loops', overheadPercent: 8 },
    { productFamily: 'dedicated_deployments', overheadPercent: 6 },
  ],
  defaultMarginFloor: 35,
};

// Sample price change log (IDs match Price.id in the catalog; dates coherent with Dec 2026)
export const SAMPLE_PRICE_CHANGE_LOG: PriceChangeLog[] = [
  { id: 'log-1', priceId: 'gpu-h100', timestamp: '2026-11-01T10:00:00Z', user: 'Sarah Chen', action: 'update', field: 'unitAmount', oldValue: 0.11500, newValue: 0.10833, note: 'Competitive adjustment' },
  { id: 'log-2', priceId: 'model-glm53-in', timestamp: '2026-10-15T14:30:00Z', user: 'Mike Johnson', action: 'create', note: 'New GLM-5.3 model launch' },
  { id: 'log-3', priceId: 'gpu-b200', timestamp: '2026-10-01T09:00:00Z', user: 'Emily Davis', action: 'publish', note: 'B200 GA launch' },
  { id: 'log-4', priceId: 'gpu-l4', timestamp: '2026-09-15T11:00:00Z', user: 'Sarah Chen', action: 'bulk_update', field: 'tiers', note: '+5% across GPU family' },
  { id: 'log-5', priceId: 'model-kimi-in', timestamp: '2026-09-01T16:00:00Z', user: 'Mike Johnson', action: 'update', field: 'unitAmount', oldValue: 2.80, newValue: 3.00, note: 'Premium pricing adjustment' },
];

/** Latest change-log date per priceId (YYYY-MM-DD), used to derive Price.effectiveFrom. */
export function latestEffectiveFromByPriceId(
  logs: PriceChangeLog[] = SAMPLE_PRICE_CHANGE_LOG
): Record<string, string> {
  const map: Record<string, string> = {};
  for (const log of [...logs].sort((a, b) => a.timestamp.localeCompare(b.timestamp))) {
    map[log.priceId] = log.timestamp.slice(0, 10);
  }
  return map;
}

/** Apply latest change-log dates onto catalog prices; default remaining to 2026-01-01. */
export function withDerivedEffectiveDates(prices: Price[]): Price[] {
  const fromLog = latestEffectiveFromByPriceId();
  return prices.map((p) => ({
    ...p,
    effectiveFrom: fromLog[p.id] ?? (p.effectiveFrom.startsWith('2024') || p.effectiveFrom.startsWith('2025') ? '2026-01-01' : p.effectiveFrom),
  }));
}

// Re-bind catalog so consumers see derived effective dates
export const CATALOG_PRICES: Price[] = withDerivedEffectiveDates(ALL_PRICES);

// Sample customers with detailed usage for analytics (illustrative)
export const SAMPLE_CUSTOMER_USAGE: CustomerUsageRecord[] = [
  {
    customerId: 'cust-3',
    customerName: 'MegaCorp Enterprise',
    segment: 'enterprise',
    rep: 'Sarah Chen',
    products: [
      { sku: 'H100', productFamily: 'dedicated_inference', listRevenue: 95000, realizedRevenue: 76000, cogs: 45600, volume: 14000, unit: 'GPU-hours', discountPercent: 20 },
      { sku: 'glm_5_3', productFamily: 'model_apis', listRevenue: 42000, realizedRevenue: 35700, cogs: 14280, volume: 30, unit: 'M tokens', discountPercent: 15 },
      { sku: 'kimi_k3', productFamily: 'model_apis', listRevenue: 18000, realizedRevenue: 15300, cogs: 6120, volume: 6, unit: 'M tokens', discountPercent: 15 },
      { sku: 'B200_TRAIN', productFamily: 'training', listRevenue: 12000, realizedRevenue: 10200, cogs: 6000, volume: 1200, unit: 'GPU-hours', discountPercent: 15 },
    ],
    totalListRevenue: 167000,
    totalRealizedRevenue: 137200,
    totalCogs: 72000,
    grossMargin: 65200,
    grossMarginPercent: 47.5,
    effectiveDiscount: 17.8,
    commitAmount: 500000,
    commitUsed: 150000,
    commitUtilization: 30,
    monthlyTrend: [
      { month: '2026-07', revenue: 18500, margin: 46 },
      { month: '2026-08', revenue: 21200, margin: 47 },
      { month: '2026-09', revenue: 24800, margin: 48 },
      { month: '2026-10', revenue: 28700, margin: 47 },
      { month: '2026-11', revenue: 32500, margin: 48 },
      { month: '2026-12', revenue: 11500, margin: 49 },
    ],
  },
  {
    customerId: 'cust-2',
    customerName: 'DataFlow Inc',
    segment: 'startup',
    rep: 'Mike Johnson',
    products: [
      { sku: 'A100', productFamily: 'dedicated_inference', listRevenue: 4800, realizedRevenue: 4320, cogs: 2160, volume: 1200, unit: 'GPU-hours', discountPercent: 10 },
      { sku: 'deepseek_v4_flash', productFamily: 'model_apis', listRevenue: 3600, realizedRevenue: 3240, cogs: 1296, volume: 12, unit: 'M tokens', discountPercent: 10 },
      { sku: 'vcpu', productFamily: 'sandboxes', listRevenue: 655, realizedRevenue: 590, cogs: 250, volume: 10000, unit: 'vCPU-hours', discountPercent: 10 },
    ],
    totalListRevenue: 9055,
    totalRealizedRevenue: 8150,
    totalCogs: 3706,
    grossMargin: 4444,
    grossMarginPercent: 54.5,
    effectiveDiscount: 10.0,
    commitAmount: 10000,
    monthlyTrend: [
      { month: '2026-07', revenue: 950, margin: 52 },
      { month: '2026-08', revenue: 1150, margin: 53 },
      { month: '2026-09', revenue: 1380, margin: 54 },
      { month: '2026-10', revenue: 1650, margin: 55 },
      { month: '2026-11', revenue: 1920, margin: 55 },
      { month: '2026-12', revenue: 1100, margin: 54 },
    ],
  },
  {
    customerId: 'cust-1',
    customerName: 'Acme AI Labs',
    segment: 'self_serve',
    products: [
      { sku: 'L4', productFamily: 'dedicated_inference', listRevenue: 280, realizedRevenue: 280, cogs: 160, volume: 330, unit: 'GPU-hours', discountPercent: 0 },
      { sku: 'gpt_oss_120b', productFamily: 'model_apis', listRevenue: 150, realizedRevenue: 150, cogs: 60, volume: 1.5, unit: 'M tokens', discountPercent: 0 },
    ],
    totalListRevenue: 430,
    totalRealizedRevenue: 430,
    totalCogs: 220,
    grossMargin: 210,
    grossMarginPercent: 48.8,
    effectiveDiscount: 0,
    monthlyTrend: [
      { month: '2026-07', revenue: 45, margin: 48 },
      { month: '2026-08', revenue: 55, margin: 49 },
      { month: '2026-09', revenue: 68, margin: 48 },
      { month: '2026-10', revenue: 82, margin: 49 },
      { month: '2026-11', revenue: 95, margin: 49 },
      { month: '2026-12', revenue: 85, margin: 49 },
    ],
  },
  {
    customerId: 'cust-4',
    customerName: 'Euro Tech GmbH',
    segment: 'startup',
    rep: 'Emily Davis',
    products: [
      { sku: 'H100', productFamily: 'dedicated_inference', listRevenue: 6500, realizedRevenue: 5850, cogs: 3510, volume: 1000, unit: 'GPU-hours', discountPercent: 10 },
      { sku: 'nemotron_3_ultra', productFamily: 'model_apis', listRevenue: 1800, realizedRevenue: 1620, cogs: 648, volume: 3, unit: 'M tokens', discountPercent: 10 },
    ],
    totalListRevenue: 8300,
    totalRealizedRevenue: 7470,
    totalCogs: 4158,
    grossMargin: 3312,
    grossMarginPercent: 44.3,
    effectiveDiscount: 10.0,
    monthlyTrend: [
      { month: '2026-08', revenue: 1200, margin: 43 },
      { month: '2026-09', revenue: 1450, margin: 44 },
      { month: '2026-10', revenue: 1700, margin: 44 },
      { month: '2026-11', revenue: 1920, margin: 45 },
      { month: '2026-12', revenue: 1200, margin: 44 },
    ],
  },
  // Additional sample customers for richer analytics
  {
    customerId: 'cust-5',
    customerName: 'TechStartup AI',
    segment: 'startup',
    rep: 'Mike Johnson',
    products: [
      { sku: 'A10G', productFamily: 'dedicated_inference', listRevenue: 2400, realizedRevenue: 2040, cogs: 1020, volume: 2000, unit: 'GPU-hours', discountPercent: 15 },
      { sku: 'glm_5_3', productFamily: 'model_apis', listRevenue: 2800, realizedRevenue: 2380, cogs: 952, volume: 2, unit: 'M tokens', discountPercent: 15 },
    ],
    totalListRevenue: 5200,
    totalRealizedRevenue: 4420,
    totalCogs: 1972,
    grossMargin: 2448,
    grossMarginPercent: 55.4,
    effectiveDiscount: 15.0,
    commitAmount: 50000,
    monthlyTrend: [
      { month: '2026-09', revenue: 680, margin: 54 },
      { month: '2026-10', revenue: 820, margin: 55 },
      { month: '2026-11', revenue: 1420, margin: 56 },
      { month: '2026-12', revenue: 1500, margin: 55 },
    ],
  },
  {
    customerId: 'cust-6',
    customerName: 'AIFirst Industries',
    segment: 'enterprise',
    rep: 'Sarah Chen',
    products: [
      { sku: 'H100', productFamily: 'dedicated_inference', listRevenue: 78000, realizedRevenue: 58500, cogs: 35100, volume: 12000, unit: 'GPU-hours', discountPercent: 25 },
      { sku: 'kimi_k3', productFamily: 'model_apis', listRevenue: 45000, realizedRevenue: 33750, cogs: 13500, volume: 15, unit: 'M tokens', discountPercent: 25 },
      { sku: 'B200_TRAIN', productFamily: 'training', listRevenue: 20000, realizedRevenue: 15000, cogs: 10000, volume: 2000, unit: 'GPU-hours', discountPercent: 25 },
    ],
    totalListRevenue: 143000,
    totalRealizedRevenue: 107250,
    totalCogs: 58600,
    grossMargin: 48650,
    grossMarginPercent: 45.4,
    effectiveDiscount: 25.0,
    commitAmount: 400000,
    commitUsed: 107250,
    commitUtilization: 26.8,
    monthlyTrend: [
      { month: '2026-07', revenue: 12000, margin: 44 },
      { month: '2026-08', revenue: 15500, margin: 45 },
      { month: '2026-09', revenue: 18200, margin: 45 },
      { month: '2026-10', revenue: 21500, margin: 46 },
      { month: '2026-11', revenue: 25050, margin: 45 },
      { month: '2026-12', revenue: 15000, margin: 46 },
    ],
  },
  {
    customerId: 'cust-7',
    customerName: 'SmallBiz Analytics',
    segment: 'self_serve',
    products: [
      { sku: 'L4', productFamily: 'dedicated_inference', listRevenue: 420, realizedRevenue: 420, cogs: 240, volume: 500, unit: 'GPU-hours', discountPercent: 0 },
    ],
    totalListRevenue: 420,
    totalRealizedRevenue: 420,
    totalCogs: 240,
    grossMargin: 180,
    grossMarginPercent: 42.9,
    effectiveDiscount: 0,
    monthlyTrend: [
      { month: '2026-10', revenue: 100, margin: 42 },
      { month: '2026-11', revenue: 180, margin: 43 },
      { month: '2026-12', revenue: 140, margin: 43 },
    ],
  },
  {
    customerId: 'cust-8',
    customerName: 'GlobalML Corp',
    segment: 'enterprise',
    rep: 'Emily Davis',
    products: [
      { sku: 'B200', productFamily: 'dedicated_inference', listRevenue: 50000, realizedRevenue: 40000, cogs: 24000, volume: 5000, unit: 'GPU-hours', discountPercent: 20 },
      { sku: 'glm_5_3', productFamily: 'model_apis', listRevenue: 28000, realizedRevenue: 22400, cogs: 8960, volume: 20, unit: 'M tokens', discountPercent: 20 },
      { sku: 'storage', productFamily: 'sandboxes', listRevenue: 2000, realizedRevenue: 1600, cogs: 500, volume: 10000, unit: 'GiB-months', discountPercent: 20 },
    ],
    totalListRevenue: 80000,
    totalRealizedRevenue: 64000,
    totalCogs: 33460,
    grossMargin: 30540,
    grossMarginPercent: 47.7,
    effectiveDiscount: 20.0,
    commitAmount: 300000,
    commitUsed: 64000,
    commitUtilization: 21.3,
    monthlyTrend: [
      { month: '2026-08', revenue: 8500, margin: 46 },
      { month: '2026-09', revenue: 10200, margin: 47 },
      { month: '2026-10', revenue: 14500, margin: 48 },
      { month: '2026-11', revenue: 18300, margin: 48 },
      { month: '2026-12', revenue: 12500, margin: 48 },
    ],
  },
];

// Sample discount analytics data
export const SAMPLE_DISCOUNT_ANALYTICS: DiscountAnalyticsData = {
  byProduct: [
    {
      sku: 'H100',
      productFamily: 'dedicated_inference',
      avgDiscount: 18.5,
      minDiscount: 0,
      maxDiscount: 25,
      dealCount: 15,
      listRevenue: 229500,
      realizedRevenue: 180350,
      discountDistribution: [
        { bucket: '0%', count: 2 },
        { bucket: '1-10%', count: 3 },
        { bucket: '11-20%', count: 6 },
        { bucket: '21-30%', count: 4 },
        { bucket: '>30%', count: 0 },
      ],
    },
    {
      sku: 'glm_5_3',
      productFamily: 'model_apis',
      avgDiscount: 16.2,
      minDiscount: 0,
      maxDiscount: 25,
      dealCount: 12,
      listRevenue: 72800,
      realizedRevenue: 60480,
      discountDistribution: [
        { bucket: '0%', count: 1 },
        { bucket: '1-10%', count: 2 },
        { bucket: '11-20%', count: 7 },
        { bucket: '21-30%', count: 2 },
        { bucket: '>30%', count: 0 },
      ],
    },
    {
      sku: 'A100',
      productFamily: 'dedicated_inference',
      avgDiscount: 10.0,
      minDiscount: 0,
      maxDiscount: 15,
      dealCount: 8,
      listRevenue: 48000,
      realizedRevenue: 43200,
      discountDistribution: [
        { bucket: '0%', count: 2 },
        { bucket: '1-10%', count: 4 },
        { bucket: '11-20%', count: 2 },
        { bucket: '21-30%', count: 0 },
        { bucket: '>30%', count: 0 },
      ],
    },
    {
      sku: 'kimi_k3',
      productFamily: 'model_apis',
      avgDiscount: 20.0,
      minDiscount: 15,
      maxDiscount: 25,
      dealCount: 5,
      listRevenue: 63000,
      realizedRevenue: 49050,
      discountDistribution: [
        { bucket: '0%', count: 0 },
        { bucket: '1-10%', count: 0 },
        { bucket: '11-20%', count: 2 },
        { bucket: '21-30%', count: 3 },
        { bucket: '>30%', count: 0 },
      ],
    },
    {
      sku: 'B200',
      productFamily: 'dedicated_inference',
      avgDiscount: 18.8,
      minDiscount: 15,
      maxDiscount: 25,
      dealCount: 6,
      listRevenue: 82000,
      realizedRevenue: 65200,
      discountDistribution: [
        { bucket: '0%', count: 0 },
        { bucket: '1-10%', count: 0 },
        { bucket: '11-20%', count: 4 },
        { bucket: '21-30%', count: 2 },
        { bucket: '>30%', count: 0 },
      ],
    },
  ],
  byCustomer: [
    { customerId: 'cust-3', customerName: 'MegaCorp Enterprise', segment: 'enterprise', rep: 'Sarah Chen', effectiveDiscount: 17.8, dealSize: 167000, outOfPolicy: false },
    { customerId: 'cust-6', customerName: 'AIFirst Industries', segment: 'enterprise', rep: 'Sarah Chen', effectiveDiscount: 25.0, dealSize: 143000, outOfPolicy: true, policyReason: 'Exceeds 20% threshold without CFO approval' },
    { customerId: 'cust-8', customerName: 'GlobalML Corp', segment: 'enterprise', rep: 'Emily Davis', effectiveDiscount: 20.0, dealSize: 80000, outOfPolicy: false },
    { customerId: 'cust-2', customerName: 'DataFlow Inc', segment: 'startup', rep: 'Mike Johnson', effectiveDiscount: 10.0, dealSize: 9055, outOfPolicy: false },
    { customerId: 'cust-5', customerName: 'TechStartup AI', segment: 'startup', rep: 'Mike Johnson', effectiveDiscount: 15.0, dealSize: 5200, outOfPolicy: false },
    { customerId: 'cust-4', customerName: 'Euro Tech GmbH', segment: 'startup', rep: 'Emily Davis', effectiveDiscount: 10.0, dealSize: 8300, outOfPolicy: false },
    { customerId: 'cust-1', customerName: 'Acme AI Labs', segment: 'self_serve', effectiveDiscount: 0, dealSize: 430, outOfPolicy: false },
    { customerId: 'cust-7', customerName: 'SmallBiz Analytics', segment: 'self_serve', effectiveDiscount: 0, dealSize: 420, outOfPolicy: false },
  ],
  leakageByRep: [
    { rep: 'Sarah Chen', deals: 12, avgDiscount: 21.4, outOfPolicyDeals: 2, leakageDollars: 8500, totalRevenue: 244450 },
    { rep: 'Mike Johnson', deals: 8, avgDiscount: 12.5, outOfPolicyDeals: 0, leakageDollars: 0, totalRevenue: 12570 },
    { rep: 'Emily Davis', deals: 10, avgDiscount: 15.0, outOfPolicyDeals: 0, leakageDollars: 0, totalRevenue: 71470 },
  ],
  leakageBySegment: [
    { segment: 'Enterprise', deals: 15, avgDiscount: 20.9, outOfPolicyDeals: 2, leakageDollars: 8500, totalRevenue: 308450 },
    { segment: 'Startup', deals: 12, avgDiscount: 11.7, outOfPolicyDeals: 0, leakageDollars: 0, totalRevenue: 20040 },
    { segment: 'Self-serve', deals: 8, avgDiscount: 0, outOfPolicyDeals: 0, leakageDollars: 0, totalRevenue: 850 },
  ],
};

// Calculate effective discount
export function calculateEffectiveDiscount(listRevenue: number, realizedRevenue: number): number {
  if (listRevenue === 0) return 0;
  return ((listRevenue - realizedRevenue) / listRevenue) * 100;
}

// Calculate gross margin
export function calculateGrossMargin(revenue: number, cogs: number): { margin: number; marginPercent: number } {
  const margin = revenue - cogs;
  const marginPercent = revenue > 0 ? (margin / revenue) * 100 : 0;
  return { margin, marginPercent };
}

/** Hours in a billing month used when converting monthly GPU lease → hourly COGS. */
export const GPU_HOURS_PER_MONTH = 730;

/**
 * Effective GPU COGS per billable hour at a given utilization.
 * Formula: costPerHour / (utilizationPercent / 100)
 * (Equivalent to monthlyLease / (GPU_HOURS_PER_MONTH × util/100) when costPerHour = monthlyLease / GPU_HOURS_PER_MONTH.)
 */
export function effectiveGpuCogsPerHour(
  costPerHour: number,
  utilizationPercent: number
): number {
  const util = Math.min(100, Math.max(1, utilizationPercent)) / 100;
  return costPerHour / util;
}

/**
 * Gross margin % at a utilization assumption:
 * (listPerHour − effectiveCogs) / listPerHour × 100
 */
export function marginAtUtilization(
  listPerHour: number,
  costPerHour: number,
  utilizationPercent: number
): number {
  if (listPerHour <= 0) return 0;
  const cogs = effectiveGpuCogsPerHour(costPerHour, utilizationPercent);
  return ((listPerHour - cogs) / listPerHour) * 100;
}

/** Utilization sweep points for margin vs utilization tables (40–95%). */
export const GPU_UTILIZATION_SWEEP = [40, 50, 60, 70, 80, 90, 95] as const;

/**
 * Self-serve PAYG vs annual commit breakeven.
 * monthlyCommitCost = annualCommit / 12
 * savesPerMonth = paygMonthly × (commitDiscountPercent / 100)
 * worthIt when a year of discounted PAYG-equivalent spend under the commit beats a year of PAYG
 * (or amortized commit ≤ current PAYG monthly with positive savings).
 * breakevenMonths = months of PAYG until cumulative spend reaches the annual commit.
 */
export function commitBreakeven(
  paygMonthly: number,
  annualCommit: number,
  commitDiscountPercent: number
): {
  monthlyCommitCost: number;
  savesPerMonth: number;
  worthIt: boolean;
  breakevenMonths: number;
} {
  const safePayg = Math.max(0, paygMonthly);
  const safeCommit = Math.max(0, annualCommit);
  const safeDiscount = Math.min(100, Math.max(0, commitDiscountPercent));
  const monthlyCommitCost = safeCommit / 12;
  const savesPerMonth = safePayg * (safeDiscount / 100);
  const annualPayg = safePayg * 12;
  const discountedAnnualUsage = annualPayg * (1 - safeDiscount / 100);
  // Prepaid commit is the floor; if discounted usage exceeds it, customer still pays usage (simplified: max)
  const costUnderCommit = Math.max(safeCommit, discountedAnnualUsage);
  const worthIt =
    safePayg > 0 &&
    (costUnderCommit < annualPayg ||
      (monthlyCommitCost <= safePayg && savesPerMonth > 0));
  const breakevenMonths = safePayg > 0 ? safeCommit / safePayg : Number.POSITIVE_INFINITY;
  return { monthlyCommitCost, savesPerMonth, worthIt, breakevenMonths };
}

// Calculate discount leakage (discount given beyond policy)
export function calculateDiscountLeakage(
  actualDiscount: number,
  policyMaxDiscount: number,
  dealSize: number
): number {
  if (actualDiscount <= policyMaxDiscount) return 0;
  const excessDiscountPercent = actualDiscount - policyMaxDiscount;
  return (excessDiscountPercent / 100) * dealSize;
}

// Get approval tier for discount
export function getApprovalTier(
  discountPercent: number,
  tcv: number,
  thresholds: ApprovalThreshold[]
): { tier: string; tierLabel: string; requiresSecondary: boolean } | null {
  const sortedThresholds = [...thresholds].sort((a, b) => a.maxDiscount - b.maxDiscount);
  
  for (const threshold of sortedThresholds) {
    if (discountPercent <= threshold.maxDiscount) {
      // Check TCV floors/ceilings
      if (threshold.tcvFloor && tcv < threshold.tcvFloor) continue;
      if (threshold.tcvCeiling && tcv > threshold.tcvCeiling) continue;
      return { tier: threshold.tier, tierLabel: threshold.tierLabel, requiresSecondary: threshold.requiresSecondary ?? false };
    }
  }
  
  // If discount exceeds all thresholds, return CFO
  const cfoTier = thresholds.find(t => t.tier === 'cfo');
  if (cfoTier) {
    return { tier: cfoTier.tier, tierLabel: cfoTier.tierLabel, requiresSecondary: cfoTier.requiresSecondary ?? true };
  }
  
  return null;
}

// Check if discount violates floor
export function checkDiscountFloor(
  sku: string,
  productFamily: ProductLine,
  listPrice: number,
  proposedPrice: number,
  cogs: number,
  floors: DiscountFloor[]
): { violated: boolean; reason?: string; floor?: DiscountFloor } {
  // Check SKU-specific floor first
  const skuFloor = floors.find(f => f.enabled && f.scope === 'sku' && f.scopeId === sku);
  if (skuFloor) {
    if (skuFloor.type === 'min_price' && proposedPrice < skuFloor.value) {
      return { violated: true, reason: `Price ${formatCurrency(proposedPrice)} below minimum ${formatCurrency(skuFloor.value)}`, floor: skuFloor };
    }
    if (skuFloor.type === 'min_margin') {
      const margin = cogs > 0 ? ((proposedPrice - cogs) / proposedPrice) * 100 : 100;
      if (margin < skuFloor.value) {
        return { violated: true, reason: `Margin ${margin.toFixed(1)}% below minimum ${skuFloor.value}%`, floor: skuFloor };
      }
    }
  }
  
  // Check family floor
  const familyFloor = floors.find(f => f.enabled && f.scope === 'family' && f.scopeId === productFamily);
  if (familyFloor) {
    if (familyFloor.type === 'min_margin') {
      const margin = cogs > 0 ? ((proposedPrice - cogs) / proposedPrice) * 100 : 100;
      if (margin < familyFloor.value) {
        return { violated: true, reason: `Margin ${margin.toFixed(1)}% below family minimum ${familyFloor.value}%`, floor: familyFloor };
      }
    }
  }
  
  // Check global floor
  const globalFloor = floors.find(f => f.enabled && f.scope === 'global');
  if (globalFloor && globalFloor.type === 'min_margin') {
    const margin = cogs > 0 ? ((proposedPrice - cogs) / proposedPrice) * 100 : 100;
    if (margin < globalFloor.value) {
      return { violated: true, reason: `Margin ${margin.toFixed(1)}% below global minimum ${globalFloor.value}%`, floor: globalFloor };
    }
  }
  
  return { violated: false };
}

// Generate margin waterfall data
export function generateMarginWaterfall(
  listRevenue: number,
  lineDiscounts: number,
  overallDiscount: number,
  cogs: number
): { label: string; value: number; cumulative: number; type: 'positive' | 'negative' | 'neutral' }[] {
  const afterLineDiscounts = listRevenue - lineDiscounts;
  const overallDiscountAmount = afterLineDiscounts * (overallDiscount / 100);
  const netRevenue = afterLineDiscounts - overallDiscountAmount;
  const grossMargin = netRevenue - cogs;
  
  return [
    { label: 'List Revenue', value: listRevenue, cumulative: listRevenue, type: 'positive' },
    { label: 'Line Discounts', value: -lineDiscounts, cumulative: afterLineDiscounts, type: 'negative' },
    { label: 'Overall Discount', value: -overallDiscountAmount, cumulative: netRevenue, type: 'negative' },
    { label: 'Net Revenue', value: 0, cumulative: netRevenue, type: 'neutral' },
    { label: 'COGS', value: -cogs, cumulative: grossMargin, type: 'negative' },
    { label: 'Gross Margin', value: 0, cumulative: grossMargin, type: grossMargin >= 0 ? 'positive' : 'negative' },
  ];
}

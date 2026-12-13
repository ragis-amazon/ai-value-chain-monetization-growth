import {
  Meter,
  Price,
  Plan,
  AddOn,
  Customer,
  DemoStep,
  Entitlement,
} from './types';

// Real Baseten GPU rates (from baseten.co/pricing, Dec 2026)
export const GPU_RATES: Price[] = [
  { id: 'gpu-l4', meterId: 'gpu_minute', sku: 'L4', name: 'L4 24 GiB', unitAmount: 0.01414, currency: 'USD', unit: '/min', dimensions: { gpu: 'L4', vram: '24' }, effectiveFrom: '2024-01-01', isBaseten: true },
  { id: 'gpu-a10g', meterId: 'gpu_minute', sku: 'A10G', name: 'A10G 24 GiB', unitAmount: 0.02012, currency: 'USD', unit: '/min', dimensions: { gpu: 'A10G', vram: '24' }, effectiveFrom: '2024-01-01', isBaseten: true },
  { id: 'gpu-h100-mig', meterId: 'gpu_minute', sku: 'H100_MIG', name: 'H100 MIG 40 GiB', unitAmount: 0.0625, currency: 'USD', unit: '/min', dimensions: { gpu: 'H100_MIG', vram: '40' }, effectiveFrom: '2024-01-01', isBaseten: true },
  { id: 'gpu-a100', meterId: 'gpu_minute', sku: 'A100', name: 'A100 80 GiB', unitAmount: 0.06667, currency: 'USD', unit: '/min', dimensions: { gpu: 'A100', vram: '80' }, effectiveFrom: '2024-01-01', isBaseten: true },
  { id: 'gpu-rtx6000', meterId: 'gpu_minute', sku: 'RTX_PRO_6000', name: 'RTX PRO 6000 96 GiB', unitAmount: 0.06667, currency: 'USD', unit: '/min', dimensions: { gpu: 'RTX_PRO_6000', vram: '96' }, effectiveFrom: '2024-01-01', isBaseten: true },
  { id: 'gpu-h100', meterId: 'gpu_minute', sku: 'H100', name: 'H100 80 GiB', unitAmount: 0.10833, currency: 'USD', unit: '/min', dimensions: { gpu: 'H100', vram: '80' }, effectiveFrom: '2024-01-01', isBaseten: true },
  { id: 'gpu-b200', meterId: 'gpu_minute', sku: 'B200', name: 'B200 192 GiB', unitAmount: 0.16633, currency: 'USD', unit: '/min', dimensions: { gpu: 'B200', vram: '192' }, effectiveFrom: '2024-01-01', isBaseten: true },
];

// Real Baseten Model API rates (from baseten.co/pricing, Dec 2026)
export const MODEL_API_RATES: Price[] = [
  { id: 'model-gptoss-in', meterId: 'token_input', sku: 'gpt_oss_120b', name: 'GPT OSS 120B Input', unitAmount: 0.10, currency: 'USD', unit: '/1M tokens', dimensions: { model: 'gpt_oss_120b' }, effectiveFrom: '2024-01-01', isBaseten: true },
  { id: 'model-gptoss-out', meterId: 'token_output', sku: 'gpt_oss_120b', name: 'GPT OSS 120B Output', unitAmount: 0.50, currency: 'USD', unit: '/1M tokens', dimensions: { model: 'gpt_oss_120b' }, effectiveFrom: '2024-01-01', isBaseten: true },
  { id: 'model-dsflash-in', meterId: 'token_input', sku: 'deepseek_v4_flash', name: 'DeepSeek V4.1 Flash Input', unitAmount: 0.30, currency: 'USD', unit: '/1M tokens', dimensions: { model: 'deepseek_v4_flash' }, effectiveFrom: '2024-01-01', isBaseten: true },
  { id: 'model-dsflash-out', meterId: 'token_output', sku: 'deepseek_v4_flash', name: 'DeepSeek V4.1 Flash Output', unitAmount: 1.20, currency: 'USD', unit: '/1M tokens', dimensions: { model: 'deepseek_v4_flash' }, effectiveFrom: '2024-01-01', isBaseten: true },
  { id: 'model-nemotron-in', meterId: 'token_input', sku: 'nemotron_3_ultra', name: 'NVIDIA Nemotron 3 Ultra Input', unitAmount: 0.60, currency: 'USD', unit: '/1M tokens', dimensions: { model: 'nemotron_3_ultra' }, effectiveFrom: '2024-01-01', isBaseten: true },
  { id: 'model-nemotron-out', meterId: 'token_output', sku: 'nemotron_3_ultra', name: 'NVIDIA Nemotron 3 Ultra Output', unitAmount: 2.40, currency: 'USD', unit: '/1M tokens', dimensions: { model: 'nemotron_3_ultra' }, effectiveFrom: '2024-01-01', isBaseten: true },
  { id: 'model-glm53-in', meterId: 'token_input', sku: 'glm_5_3', name: 'GLM-5.3 Input', unitAmount: 1.40, currency: 'USD', unit: '/1M tokens', dimensions: { model: 'glm_5_3' }, effectiveFrom: '2024-01-01', isBaseten: true },
  { id: 'model-glm53-out', meterId: 'token_output', sku: 'glm_5_3', name: 'GLM-5.3 Output', unitAmount: 4.40, currency: 'USD', unit: '/1M tokens', dimensions: { model: 'glm_5_3' }, effectiveFrom: '2024-01-01', isBaseten: true },
  { id: 'model-kimi-in', meterId: 'token_input', sku: 'kimi_k3', name: 'Kimi K3 Input', unitAmount: 3.00, currency: 'USD', unit: '/1M tokens', dimensions: { model: 'kimi_k3' }, effectiveFrom: '2024-01-01', isBaseten: true },
  { id: 'model-kimi-out', meterId: 'token_output', sku: 'kimi_k3', name: 'Kimi K3 Output', unitAmount: 15.00, currency: 'USD', unit: '/1M tokens', dimensions: { model: 'kimi_k3' }, effectiveFrom: '2024-01-01', isBaseten: true },
];

// Training GPU rates (from baseten.co/pricing)
export const TRAINING_RATES: Price[] = [
  { id: 'train-t4', meterId: 'training_gpu_minute', sku: 'T4', name: 'T4 Training', unitAmount: 0.01052, currency: 'USD', unit: '/min', dimensions: { gpu: 'T4' }, effectiveFrom: '2024-01-01', isBaseten: true },
  { id: 'train-b200', meterId: 'training_gpu_minute', sku: 'B200', name: 'B200 Training', unitAmount: 0.16633, currency: 'USD', unit: '/min', dimensions: { gpu: 'B200' }, effectiveFrom: '2024-01-01', isBaseten: true },
];

// Sandbox/Runtime rates (from baseten.co/pricing)
export const SANDBOX_RATES: Price[] = [
  { id: 'sandbox-vcpu', meterId: 'vcpu_hour', sku: 'vcpu', name: 'vCPU Hour', unitAmount: 0.0655, currency: 'USD', unit: '/vCPU-hr', effectiveFrom: '2024-01-01', isBaseten: true },
  { id: 'sandbox-mem', meterId: 'gib_hour', sku: 'memory', name: 'Memory GiB Hour', unitAmount: 0.0211, currency: 'USD', unit: '/GiB-hr', effectiveFrom: '2024-01-01', isBaseten: true },
  { id: 'sandbox-storage', meterId: 'gib_month', sku: 'storage', name: 'Snapshot Storage', unitAmount: 0.20, currency: 'USD', unit: '/GiB-mo', effectiveFrom: '2024-01-01', isBaseten: true },
];

export const ALL_PRICES: Price[] = [...GPU_RATES, ...MODEL_API_RATES, ...TRAINING_RATES, ...SANDBOX_RATES];

export const METERS: Meter[] = [
  { id: 'gpu_minute', name: 'GPU Minutes', unit: 'minutes', productLine: 'dedicated_inference', dimensions: ['gpu', 'region'] },
  { id: 'token_input', name: 'Input Tokens', unit: 'tokens', productLine: 'model_apis', dimensions: ['model', 'mode'] },
  { id: 'token_output', name: 'Output Tokens', unit: 'tokens', productLine: 'model_apis', dimensions: ['model', 'mode'] },
  { id: 'token_cached', name: 'Cached Tokens', unit: 'tokens', productLine: 'model_apis', dimensions: ['model'] },
  { id: 'training_gpu_minute', name: 'Training GPU Minutes', unit: 'minutes', productLine: 'training', dimensions: ['gpu'] },
  { id: 'vcpu_hour', name: 'vCPU Hours', unit: 'hours', productLine: 'sandboxes' },
  { id: 'gib_hour', name: 'Memory GiB Hours', unit: 'hours', productLine: 'sandboxes' },
  { id: 'gib_month', name: 'Storage GiB Months', unit: 'months', productLine: 'sandboxes' },
];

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
    ],
    isProposed: true,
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
    ],
    isProposed: true,
  },
];

export const ADD_ONS: AddOn[] = [
  {
    id: 'addon-priority',
    name: 'Priority Compute',
    description: 'Guaranteed low-latency inference with priority queue access',
    priceModifier: 25, // 25% markup
    entitlements: [
      { id: 'ent-pri-1', featureKey: 'priority_queue', name: 'Priority Queue', enabled: true },
    ],
    isProposed: true,
  },
  {
    id: 'addon-batch',
    name: 'Batch Inference',
    description: 'Model APIs at 50% off with 24-hour completion window',
    priceModifier: -50, // 50% discount
    entitlements: [
      { id: 'ent-batch-1', featureKey: 'batch_enabled', name: 'Batch API Access', enabled: true },
      { id: 'ent-batch-2', featureKey: 'batch_queue_limit', name: 'Batch Queue Limit', limit: 1000000000, unit: 'tokens', enabled: true },
    ],
    isProposed: true,
  },
];

// Sample Customers
export const SAMPLE_CUSTOMERS: Customer[] = [
  {
    id: 'cust-1',
    name: 'Acme AI Labs',
    email: 'billing@acmeai.com',
    segment: 'self_serve',
    planId: 'payg',
    addOnIds: [],
    creditBalance: 500,
    createdAt: '2024-06-01',
  },
  {
    id: 'cust-2',
    name: 'DataFlow Inc',
    email: 'finance@dataflow.io',
    segment: 'startup',
    planId: 'pro',
    addOnIds: [],
    creditBalance: 2500,
    createdAt: '2024-03-15',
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
    createdAt: '2024-01-01',
  },
];

// Demo Steps based on the 6-minute demo script
export const DEMO_STEPS: DemoStep[] = [
  {
    id: 'step-0',
    title: 'The Problem',
    description: 'Tokens, GPU-minutes, sandboxes and Grid are priced separately. See the unified price book.',
    route: '/price-book',
    duration: '0:45',
    completed: false,
  },
  {
    id: 'step-1',
    title: 'Self-Serve Flow',
    description: 'Developer signs up, buys credits, runs GLM-5.3, sees real-time spend and budget alerts.',
    route: '/usage',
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
    title: 'Launch Batch Inference',
    description: 'Add Batch SKU, simulate pricing, publish to plans, see it in quotes and invoices.',
    route: '/launch-batch',
    duration: '1:15',
    completed: false,
  },
  {
    id: 'step-5',
    title: 'Measure',
    description: 'Dashboard showing adoption, revenue, margin, and experiment results.',
    route: '/dashboard',
    duration: '0:45',
    completed: false,
  },
];

// Helper to calculate effective price with modifiers
export function calculateEffectivePrice(
  listPrice: number,
  planDiscount: number = 0,
  addOnModifier: number = 0,
  contractDiscount: number = 0,
  batchDiscount: number = 0
): { effectivePrice: number; breakdown: { list: number; planDiscount: number; addOnModifier: number; contractDiscount: number; batchDiscount: number } } {
  // Order: list price → plan discount → add-on markup → contract override → batch discount
  let price = listPrice;
  
  // Apply plan discount
  price = price * (1 - planDiscount / 100);
  
  // Apply add-on modifier (can be positive for markup or negative for discount)
  if (addOnModifier !== 0) {
    price = price * (1 + addOnModifier / 100);
  }
  
  // Apply contract discount
  price = price * (1 - contractDiscount / 100);
  
  // Apply batch discount
  price = price * (1 - batchDiscount / 100);
  
  return {
    effectivePrice: Math.max(0, price),
    breakdown: { list: listPrice, planDiscount, addOnModifier, contractDiscount, batchDiscount },
  };
}

// Format currency
export function formatCurrency(amount: number, decimals: number = 2): string {
  return '$' + amount.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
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

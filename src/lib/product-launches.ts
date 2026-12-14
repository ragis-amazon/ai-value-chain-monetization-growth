import type { Price, ProductLaunch } from './types';

export function calculateLaunchMargin(
  listPrice: number,
  priceModifierPercent: number,
  cogsPerUnit: number
): { netPrice: number; margin: number; marginPercent: number } {
  const netPrice = listPrice * (1 - priceModifierPercent / 100);
  const margin = netPrice - cogsPerUnit;
  const marginPercent = netPrice > 0 ? (margin / netPrice) * 100 : 0;
  return { netPrice, margin, marginPercent };
}

const defaultChecklist = (labels: string[]): ProductLaunch['checklist'] =>
  labels.map((label, i) => ({ id: `chk-${i + 1}`, label, done: false }));

export const PRODUCT_LAUNCH_PRESETS: ProductLaunch[] = [
  {
    id: 'launch-batch',
    name: 'Batch Inference',
    presetKey: 'batch',
    status: 'beta',
    description:
      'Asynchronous Model API inference with a completion window, priced below real-time for throughput-tolerant workloads.',
    isPreset: true,
    publishedToPriceBook: false,
    definition: {
      valueProposition:
        'Run large, non-latency-sensitive jobs at lower cost with a defined completion SLA.',
      meterName: 'Input / Output Tokens (mode=batch)',
      meterUnit: 'per 1M tokens',
      productFamily: 'model_apis',
      skuPrefix: 'batch',
    },
    pricing: {
      modelType: 'usage',
      listPrice: 0.7,
      currency: 'USD',
      unit: '/1M tokens (input, GLM-5.3 example)',
      priceModifierPercent: 50,
      cogsPerUnit: 0.28,
      targetMarginPercent: 55,
      comparisonBaselineLabel: 'Real-time GLM-5.3 input',
      comparisonBaselinePrice: 1.4,
    },
    packaging: {
      planIntegrations: [
        {
          planId: 'payg',
          planName: 'Pay-as-you-go',
          access: 'included',
          entitlement: 'batch_enabled + 1B queue tokens',
          notes: 'Self-serve; fair-use queue limits',
        },
        {
          planId: 'pro',
          planName: 'Pro',
          access: 'included',
          entitlement: 'batch_enabled + 5B queue tokens',
          notes: 'Higher concurrency',
        },
        {
          planId: 'enterprise',
          planName: 'Enterprise',
          access: 'included',
          entitlement: 'batch_enabled + 50B queue tokens',
          notes: 'Custom SLA and windows available',
        },
      ],
      mapsToPriceBook: true,
      mapsToQuotes: true,
      mapsToContracts: true,
      mapsToMetering: true,
      mapsToBilling: true,
      packagingNotes:
        'Reuses token_input / token_output meters with mode=batch. Appears in Quotes under Model APIs (Batch).',
    },
    rollout: [
      {
        phase: 'alpha',
        startDate: '2025-10-01',
        endDate: '2025-11-15',
        eligibility: 'Design partners on Enterprise',
        grandfathering: 'N/A — new dimension',
      },
      {
        phase: 'beta',
        startDate: '2025-11-16',
        endDate: '2025-12-31',
        eligibility: 'Pro + Enterprise opt-in',
        grandfathering: 'Existing real-time rates unchanged',
      },
      {
        phase: 'ga',
        startDate: '2026-01-15',
        eligibility: 'All plans',
        grandfathering: 'No migration required; additive SKU',
      },
    ],
    gtm: {
      targetSegments: ['Startup', 'Enterprise'],
      positioning: 'Same models, lower $/token when latency can wait up to 24h.',
      salesEnablement: 'One-pager + savings calculator; CPQ batch line templates.',
      pricingPageNotes: 'Show batch column next to real-time on Model APIs table.',
      launchComms: 'Blog + in-app banner + SFDC opportunity play for async workloads.',
    },
    metrics: {
      adoptionTarget: '25% of Model API accounts in 90 days',
      attachRateTarget: '40% of Enterprise quotes include a batch line',
      revenueTarget: '$250K MRR incremental',
      marginFloor: 50,
      cannibalizationGuardrail: 'Batch share of Model API revenue < 35% without net-new volume',
    },
    checklist: defaultChecklist([
      'SKU family + meters defined',
      'Rate card effective-dated',
      'Plan entitlements wired',
      'Quote templates updated',
      'Published to Price Book',
      'GTM assets live',
    ]),
  },
  {
    id: 'launch-fine-tuning',
    name: 'Fine-tuning Jobs',
    presetKey: 'fine_tuning',
    status: 'alpha',
    description:
      'Managed fine-tuning jobs billed per training GPU-hour with optional dataset storage.',
    isPreset: true,
    publishedToPriceBook: false,
    definition: {
      valueProposition:
        'Turn base models into domain specialists with metered training compute and clear job economics.',
      meterName: 'Training GPU Hours',
      meterUnit: 'GPU-hours',
      productFamily: 'training',
      skuPrefix: 'ft_job',
    },
    pricing: {
      modelType: 'hybrid',
      listPrice: 3.9,
      currency: 'USD',
      unit: '/GPU-hour',
      priceModifierPercent: 0,
      cogsPerUnit: 1.56,
      targetMarginPercent: 55,
      comparisonBaselineLabel: 'On-demand H100 training minute × 60',
      comparisonBaselinePrice: 6.5,
    },
    packaging: {
      planIntegrations: [
        {
          planId: 'payg',
          planName: 'Pay-as-you-go',
          access: 'add_on',
          entitlement: 'fine_tune.enabled (pay-per-job)',
          notes: 'Add-on; no included hours',
        },
        {
          planId: 'pro',
          planName: 'Pro',
          access: 'included',
          entitlement: '10 GPU-hours / month included',
          notes: 'Overage at list',
        },
        {
          planId: 'enterprise',
          planName: 'Enterprise',
          access: 'included',
          entitlement: 'Custom commit pool',
          notes: 'Can map to annual training commit',
        },
      ],
      mapsToPriceBook: true,
      mapsToQuotes: true,
      mapsToContracts: true,
      mapsToMetering: true,
      mapsToBilling: true,
      packagingNotes:
        'New training SKU in Price Book; Quotes product family Training; jobs emit training_gpu_minute events.',
    },
    rollout: [
      {
        phase: 'alpha',
        startDate: '2026-01-01',
        endDate: '2026-02-28',
        eligibility: 'Enterprise design partners',
        grandfathering: 'Prior custom training quotes honored through term',
      },
      {
        phase: 'beta',
        startDate: '2026-03-01',
        endDate: '2026-04-30',
        eligibility: 'Pro opt-in waitlist',
        grandfathering: 'No forced migration',
      },
      {
        phase: 'ga',
        startDate: '2026-05-15',
        eligibility: 'All plans (add-on on PAYG)',
        grandfathering: 'Legacy SOWs convert at renewal',
      },
    ],
    gtm: {
      targetSegments: ['Startup', 'Enterprise'],
      positioning: 'Production-grade fine-tunes with transparent GPU-hour pricing.',
      salesEnablement: 'Job cost estimator + sample SOW language.',
      pricingPageNotes: 'New Fine-tuning section under Training.',
      launchComms: 'Webinar + docs cookbook + partner ISV outreach.',
    },
    metrics: {
      adoptionTarget: '80 paying jobs in first quarter',
      attachRateTarget: '15% of Enterprise accounts run ≥1 job / quarter',
      revenueTarget: '$120K quarterly training revenue',
      marginFloor: 45,
      cannibalizationGuardrail: 'Do not discount below reserved training capacity rates',
    },
    checklist: defaultChecklist([
      'Meter + SKU in catalog',
      'Hybrid list + included hours defined',
      'Plan entitlements / add-on',
      'Job metering pipeline',
      'Publish to Price Book',
      'Sales calculator shipped',
    ]),
  },
  {
    id: 'launch-reserved-capacity',
    name: 'Dedicated Reserved Capacity',
    presetKey: 'reserved_capacity',
    status: 'draft',
    description:
      'Monthly reserved GPU capacity with burst overage, sold as a commit-friendly entitlement.',
    isPreset: true,
    publishedToPriceBook: false,
    definition: {
      valueProposition:
        'Guaranteed GPU capacity at a predictable monthly rate with burst for peaks.',
      meterName: 'Reserved GPU-month + Burst GPU-minute',
      meterUnit: 'GPU/month (+ burst /min)',
      productFamily: 'dedicated_inference',
      skuPrefix: 'reserved',
    },
    pricing: {
      modelType: 'commit',
      listPrice: 2184,
      currency: 'USD',
      unit: '/GPU-month (H100 example)',
      priceModifierPercent: 0,
      cogsPerUnit: 1400,
      targetMarginPercent: 35,
      comparisonBaselineLabel: 'On-demand H100 ≈ $/month at 70% util',
      comparisonBaselinePrice: 3120,
    },
    packaging: {
      planIntegrations: [
        {
          planId: 'payg',
          planName: 'Pay-as-you-go',
          access: 'none',
          entitlement: '—',
          notes: 'Not offered on PAYG',
        },
        {
          planId: 'pro',
          planName: 'Pro',
          access: 'add_on',
          entitlement: 'reserved_capacity (quote-only)',
          notes: 'Sold via CPQ',
        },
        {
          planId: 'enterprise',
          planName: 'Enterprise',
          access: 'included',
          entitlement: 'Reserved pool on contract',
          notes: 'Standard on enterprise ramps',
        },
      ],
      mapsToPriceBook: true,
      mapsToQuotes: true,
      mapsToContracts: true,
      mapsToMetering: true,
      mapsToBilling: true,
      packagingNotes:
        'Reserved fee on contract; burst meters to on-demand GPU rates. Capacity module owns utilization UI.',
    },
    rollout: [
      {
        phase: 'alpha',
        startDate: '2026-02-01',
        endDate: '2026-03-15',
        eligibility: 'Top 10 enterprise accounts',
        grandfathering: 'Existing reserved SOWs keep legacy rates until renewal',
      },
      {
        phase: 'beta',
        startDate: '2026-03-16',
        endDate: '2026-05-01',
        eligibility: 'All Enterprise + Pro via quote',
        grandfathering: 'Optional mid-term switch with proration',
      },
      {
        phase: 'ga',
        startDate: '2026-05-15',
        eligibility: 'Self-serve reserved for Pro (limited SKUs)',
        grandfathering: 'Migration playbook at renewal',
      },
    ],
    gtm: {
      targetSegments: ['Enterprise'],
      positioning: 'Capacity you can plan on — with burst when you need it.',
      salesEnablement: 'Reservation vs on-demand TCO sheet; Capacity dashboard demo.',
      pricingPageNotes: 'Reserved row under Dedicated Inference.',
      launchComms: 'AE enablement + customer migration emails.',
    },
    metrics: {
      adoptionTarget: '50 reserved GPUs sold in 2 quarters',
      attachRateTarget: '60% of new Enterprise contracts include reserved',
      revenueTarget: '$400K reserved MRR',
      marginFloor: 30,
      cannibalizationGuardrail: 'On-demand GPU revenue dip < 10% after attach',
    },
    checklist: defaultChecklist([
      'Reserved + burst rate cards',
      'Commit packaging in CPQ',
      'Capacity UI linked',
      'Grandfathering policy approved',
      'Publish to Price Book',
      'AE TCO sheet',
    ]),
  },
];

export function createBlankLaunch(id: string): ProductLaunch {
  return {
    id,
    name: 'Untitled product launch',
    presetKey: 'custom',
    status: 'draft',
    description: '',
    isPreset: false,
    publishedToPriceBook: false,
    definition: {
      valueProposition: '',
      meterName: '',
      meterUnit: '',
      productFamily: 'model_apis',
      skuPrefix: 'new_sku',
    },
    pricing: {
      modelType: 'usage',
      listPrice: 0,
      currency: 'USD',
      unit: '/unit',
      priceModifierPercent: 0,
      cogsPerUnit: 0,
      targetMarginPercent: 40,
    },
    packaging: {
      planIntegrations: [
        {
          planId: 'payg',
          planName: 'Pay-as-you-go',
          access: 'add_on',
          entitlement: '',
          notes: '',
        },
        {
          planId: 'pro',
          planName: 'Pro',
          access: 'included',
          entitlement: '',
          notes: '',
        },
        {
          planId: 'enterprise',
          planName: 'Enterprise',
          access: 'included',
          entitlement: '',
          notes: '',
        },
      ],
      mapsToPriceBook: true,
      mapsToQuotes: true,
      mapsToContracts: true,
      mapsToMetering: true,
      mapsToBilling: true,
      packagingNotes: '',
    },
    rollout: [
      {
        phase: 'alpha',
        startDate: '',
        eligibility: '',
        grandfathering: '',
      },
      {
        phase: 'beta',
        startDate: '',
        eligibility: '',
        grandfathering: '',
      },
      {
        phase: 'ga',
        startDate: '',
        eligibility: '',
        grandfathering: '',
      },
    ],
    gtm: {
      targetSegments: [],
      positioning: '',
      salesEnablement: '',
      pricingPageNotes: '',
      launchComms: '',
    },
    metrics: {
      adoptionTarget: '',
      attachRateTarget: '',
      revenueTarget: '',
      marginFloor: 35,
      cannibalizationGuardrail: '',
    },
    checklist: defaultChecklist([
      'Define value metric',
      'Set pricing model & margin',
      'Map packaging to plans',
      'Draft rollout phases',
      'GTM plan approved',
      'Publish to Price Book',
    ]),
  };
}

/** Build Price rows to publish a non-batch launch into the price book / quote catalog. */
export function buildLaunchPrices(launch: ProductLaunch): Price[] {
  if (launch.presetKey === 'batch') return [];

  const { netPrice, marginPercent } = calculateLaunchMargin(
    launch.pricing.listPrice,
    launch.pricing.priceModifierPercent,
    launch.pricing.cogsPerUnit
  );

  const meterId =
    launch.definition.productFamily === 'training'
      ? 'training_gpu_minute'
      : launch.definition.productFamily === 'dedicated_inference'
        ? 'gpu_minute'
        : 'token_input';

  const unitAmount =
    meterId === 'training_gpu_minute' || meterId === 'gpu_minute'
      ? netPrice / 60 // store per-minute when UI list is per hour / month-ish; for reserved keep as monthly unit
      : netPrice;

  // Reserved capacity: keep monthly list as unitAmount with unit /GPU-month
  const isReserved = launch.presetKey === 'reserved_capacity';
  const price: Price = {
    id: `launch-${launch.id}-sku`,
    meterId: isReserved ? 'gpu_minute' : meterId,
    sku: `${launch.definition.skuPrefix}_${launch.id.replace(/[^a-z0-9]/gi, '_')}`.slice(0, 48),
    name: launch.name,
    unitAmount: isReserved ? netPrice : unitAmount,
    currency: launch.pricing.currency,
    unit: launch.pricing.unit,
    dimensions: {
      source: 'product_launch',
      launchId: launch.id,
      launchName: launch.name,
      ...(launch.presetKey === 'fine_tuning' ? { job: 'fine_tune' } : {}),
      ...(isReserved ? { capacity: 'reserved' } : {}),
    },
    effectiveFrom: new Date().toISOString().slice(0, 10),
    isBaseten: false,
    cogs: {
      cogsPerUnit: isReserved ? launch.pricing.cogsPerUnit : launch.pricing.cogsPerUnit / (meterId.includes('minute') ? 60 : 1),
      utilizationAssumption: 70,
      marginPercent: Math.round(marginPercent),
    },
  };

  return [price];
}

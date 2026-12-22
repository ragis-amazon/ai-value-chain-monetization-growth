export type ProductLine = 'model_apis' | 'dedicated_inference' | 'training' | 'sandboxes' | 'serverless_loops' | 'dedicated_deployments';
export type Currency = 'USD' | 'EUR' | 'GBP';
export type FeaturePriority = 'P0' | 'P1' | 'P2';

export type OnboardingTrackId =
  | 'pricing'
  | 'customers'
  | 'sales'
  | 'new_customers'
  | 'metering';

export interface OnboardingChecklistItem {
  id: string;
  label: string;
  estimatedMinutes: number;
  /** Optional glossary tip for the checklist row */
  tipKey?: string;
}

export interface OnboardingTrack {
  id: OnboardingTrackId;
  name: string;
  description: string;
  estimatedMinutes: number;
  items: OnboardingChecklistItem[];
}

export interface ShadowInvoiceLine {
  description: string;
  quantity: number;
  unitAmount: number;
  total: number;
}

export interface ShadowInvoice {
  source: 'legacy' | 'platform';
  customerId: string;
  periodLabel: string;
  lines: ShadowInvoiceLine[];
  total: number;
}

export interface Meter {
  id: string;
  name: string;
  unit: string;
  productLine: ProductLine;
  dimensions?: string[];
}

// P1: Tiered pricing support
export interface PriceTier {
  minQuantity: number;
  maxQuantity?: number;
  unitAmount: number;
}

// P1: COGS per meter
export interface CostData {
  cogsPerUnit: number;
  utilizationAssumption: number; // percentage
  marginPercent: number;
}

export interface Price {
  id: string;
  meterId: string;
  sku: string;
  name: string;
  unitAmount: number;
  currency: Currency;
  unit: string;
  dimensions?: Record<string, string>;
  effectiveFrom: string;
  effectiveTo?: string;
  isBaseten: boolean;
  // P1: Tiered pricing
  tiers?: PriceTier[];
  tierType?: 'graduated' | 'volume';
  // P1: COGS
  cogs?: CostData;
  // P1: Multi-currency
  currencyRates?: Record<Currency, number>;
}

// P1: Promotions
export interface Promotion {
  id: string;
  name: string;
  description: string;
  discountPercent: number;
  productLines?: ProductLine[];
  skus?: string[];
  startDate: string;
  endDate: string;
  autoExpiry: boolean;
  isActive: boolean;
  priority: FeaturePriority;
}

// P1: Bundles
export interface Bundle {
  id: string;
  name: string;
  description: string;
  products: { productLine: ProductLine; sku?: string }[];
  discountPercent: number;
  isProposed: boolean;
  priority: FeaturePriority;
}

export interface PlanDiscount {
  productLine?: ProductLine;
  meterId?: string;
  discountPercent: number;
}

export interface Entitlement {
  id: string;
  featureKey: string;
  name: string;
  limit?: number;
  unit?: string;
  enabled: boolean;
}

// P1: Discount schedules
export interface DiscountSchedule {
  id: string;
  name: string;
  type: 'product_family' | 'commit_level' | 'sku';
  tiers: { minCommit?: number; maxCommit?: number; discountPercent: number }[];
  floor: number; // minimum margin floor
  priority: FeaturePriority;
}

export interface Plan {
  id: string;
  name: string;
  description: string;
  baseFee: number;
  baseFeeUnit: 'month' | 'year';
  discounts: PlanDiscount[];
  entitlements: Entitlement[];
  isProposed: boolean;
  bundleIds?: string[];
}

export interface AddOn {
  id: string;
  name: string;
  description: string;
  priceModifier?: number;
  entitlements: Entitlement[];
  isProposed: boolean;
}

// P1: Reserved capacity
export interface ReservedCapacity {
  id: string;
  customerId: string;
  gpuType: string;
  region: string;
  count: number;
  termMonths: number;
  monthlyFee: number;
  startDate: string;
  endDate: string;
  utilizationPercent: number;
  burstUsage: number; // GPU-minutes above reservation
  priority: FeaturePriority;
}

// P1: Spend controls
export interface SpendControl {
  id: string;
  customerId: string;
  type: 'budget' | 'alert' | 'hard_cap';
  scope: 'account' | 'project' | 'team';
  scopeId?: string;
  amount: number;
  alertThresholds?: number[]; // e.g., [50, 80, 100]
  currentSpend: number;
  period: 'monthly' | 'quarterly' | 'annual';
  priority: FeaturePriority;
}

// P1: Attribution tags
export interface AttributionTag {
  project?: string;
  environment?: string;
  team?: string;
  apiKey?: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  segment: 'self_serve' | 'startup' | 'enterprise';
  planId: string;
  addOnIds: string[];
  contractId?: string;
  creditBalance: number;
  createdAt: string;
  // P1: Multi-currency
  currency: Currency;
  // P1: Attribution
  attributionTags?: AttributionTag;
  // P1: Plan history
  planHistory?: { planId: string; changedAt: string; reason: string }[];
  // P2: Partner program
  partnerProgramId?: string;
}

// P1: Salesforce sync (simulated)
export interface SalesforceOpportunity {
  id: string;
  name: string;
  accountId: string;
  accountName: string;
  stage: 'Prospecting' | 'Qualification' | 'Proposal' | 'Negotiation' | 'Closed Won' | 'Closed Lost';
  amount: number;
  closeDate: string;
  quoteId?: string;
  contractId?: string;
  lastSynced: string;
  priority: FeaturePriority;
}

export interface QuoteLineItem {
  id: string;
  type: 'product' | 'commit' | 'reserved' | 'discount' | 'credit' | 'bundle';
  productFamily: ProductLine | 'commit' | 'reserved' | 'bundle';
  priceId?: string;
  sku?: string;
  name: string;
  quantity: number;
  unit: string;
  termMonths?: number;
  listPrice: number;
  discountPercent: number;
  netPrice: number;
  total: number;
  // P1: COGS visibility
  cogs?: number;
  margin?: number;
}

// P2: Deal guidance
export interface DealGuidance {
  suggestedDiscountMin: number;
  suggestedDiscountMax: number;
  comparableDeals: { customerId: string; discount: number; tcv: number; won: boolean }[];
  confidence: number;
  priority: FeaturePriority;
}

export interface Quote {
  id: string;
  customerId: string;
  customerName: string;
  status: 'draft' | 'pending_approval' | 'approved' | 'rejected' | 'signed';
  lineItems: QuoteLineItem[];
  commitAmount: number;
  commitTermMonths: number;
  rampSchedule?: { month: number; amount: number }[];
  discountPercent: number;
  reservedGPUs?: { type: string; count: number; region: string }[];
  totalContractValue: number;
  marginPercent: number;
  approvalRequired: boolean;
  approvalReason?: string;
  /** Deal-desk comment on approve/reject */
  approvalComment?: string;
  createdAt: string;
  approvedAt?: string;
  rejectedAt?: string;
  signedAt?: string;
  // P1: Salesforce
  salesforceOpportunityId?: string;
  // P1: Usage forecast
  usageForecast?: { month: number; amount: number }[];
  // P2: Deal guidance
  dealGuidance?: DealGuidance;
  // P1: Renewal
  isRenewal?: boolean;
  isExpansion?: boolean;
  previousContractId?: string;
}

export interface Contract {
  id: string;
  customerId: string;
  quoteId: string;
  status: 'active' | 'expired' | 'cancelled';
  commitAmount: number;
  commitUsed: number;
  commitTermMonths: number;
  startDate: string;
  endDate: string;
  discountPercent: number;
  priceOverrides: { priceId: string; overrideAmount: number }[];
  entitlements: Entitlement[];
  // P1: Reserved capacity
  reservedCapacity?: ReservedCapacity[];
  // P1: Renewal tracking
  renewalDate?: string;
  autoRenew?: boolean;
}

export interface UsageEvent {
  id: string;
  customerId: string;
  meterId: string;
  quantity: number;
  dimensions: Record<string, string>;
  timestamp: string;
  rated?: boolean;
  ratedAmount?: number;
  // P1: Attribution
  attribution?: AttributionTag;
  // P1: Real-time
  aggregatedAt?: string;
}

export interface CreditLedgerEntry {
  id: string;
  customerId: string;
  type: 'grant' | 'purchase' | 'drawdown' | 'expiry' | 'promo' | 'credit_note' | 'overage' | 'breakage';
  amount: number;
  balance: number;
  description: string;
  timestamp: string;
  relatedInvoiceId?: string;
  // P1: Credit notes
  creditNoteId?: string;
  // P1: Rev rec
  recognitionSchedule?: { date: string; amount: number }[];
  /** Double-entry debit account label */
  debitAccount?: string;
  /** Double-entry credit account label */
  creditAccount?: string;
}

// P1: Credit notes and disputes
export interface CreditNote {
  id: string;
  customerId: string;
  invoiceId: string;
  amount: number;
  reason: string;
  status: 'pending' | 'approved' | 'rejected' | 'applied';
  requestedAt: string;
  resolvedAt?: string;
  resolvedBy?: string;
  priority: FeaturePriority;
}

// P1: Revenue recognition
export interface RevenueRecognitionEntry {
  id: string;
  customerId: string;
  contractId?: string;
  type: 'commit' | 'usage' | 'breakage' | 'credit_expiry';
  amount: number;
  recognitionDate: string;
  journalEntry?: string; // Simulated NetSuite journal
  asc606Schedule?: { period: string; amount: number }[];
  priority: FeaturePriority;
}

export interface InvoiceLineItem {
  id: string;
  description: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  listPrice: number;
  planDiscount?: number;
  contractDiscount?: number;
  batchDiscount?: number;
  finalPrice: number;
  total: number;
  usageEventIds?: string[];
  // P1: COGS
  cogs?: number;
  margin?: number;
  // P1: Attribution
  attribution?: AttributionTag;
}

export interface Invoice {
  id: string;
  customerId: string;
  customerName: string;
  /** Human-readable invoice number */
  invoiceNumber?: string;
  period: { start: string; end: string };
  dueDate?: string;
  status: 'draft' | 'finalized' | 'paid' | 'disputed';
  lineItems: InvoiceLineItem[];
  subtotal: number;
  creditsApplied: number;
  /** Amount billed above remaining commit */
  overageAmount?: number;
  tax: number;
  total: number;
  createdAt: string;
  paidAt?: string;
  // P1: Multi-currency
  currency: Currency;
  exchangeRate?: number;
  // P1: Multi-entity
  billingEntity?: string;
  // P2: Marketplace
  marketplaceReported?: boolean;
}

// P2: Cloud marketplace
export interface MarketplaceOffer {
  id: string;
  customerId: string;
  provider: 'AWS' | 'GCP' | 'Azure';
  commitAmount: number;
  commitUsed: number;
  expiresAt: string;
  status: 'active' | 'expired';
  priority: FeaturePriority;
}

// P2: Partner programs
export interface PartnerProgram {
  id: string;
  name: string;
  type: 'startup' | 'partner' | 'accelerator';
  creditGrant: number;
  eligibilityRules: string[];
  graduationCriteria: string;
  duration: number; // months
  priority: FeaturePriority;
}

// P1: Pricing experiments
export interface PricingExperiment {
  id: string;
  name: string;
  type: 'ab' | 'geo' | 'cohort';
  status: 'draft' | 'running' | 'completed';
  variants: { id: string; name: string; priceModifier: number; sampleSize: number }[];
  primaryMetric: string;
  guardrailMetrics: string[];
  startDate: string;
  endDate?: string;
  results?: { variantId: string; metric: string; value: number; lift: number }[];
  priority: FeaturePriority;
}

// P2: WTP Research
export interface WTPSurveyResult {
  id: string;
  segment: string;
  method: 'van_westendorp' | 'gabor_granger';
  pricePoints: { price: number; tooCheap?: number; cheap?: number; expensive?: number; tooExpensive?: number; willingness?: number }[];
  optimalPrice?: number;
  acceptableRange?: { min: number; max: number };
  sampleSize: number;
  priority: FeaturePriority;
}

// P2: Price simulator
export interface PriceSimulation {
  id: string;
  name: string;
  draftPriceBookId: string;
  baselineDays: number;
  status: 'pending' | 'running' | 'completed';
  results?: {
    totalRevenueBefore: number;
    totalRevenueAfter: number;
    revenueDelta: number;
    customerImpacts: { customerId: string; name: string; before: number; after: number; delta: number }[];
  };
  priority: FeaturePriority;
}

export interface DemoStep {
  id: string;
  title: string;
  description: string;
  route: string;
  duration: string;
  completed: boolean;
  isDeepDive?: boolean;
  priority?: FeaturePriority;
}

// P1: Margin analytics
export interface MarginAnalytics {
  bySku: { sku: string; revenue: number; cogs: number; margin: number }[];
  byCustomer: { customerId: string; name: string; revenue: number; cogs: number; margin: number }[];
  byGpuType: { gpu: string; revenue: number; cogs: number; margin: number; utilization: number }[];
  reservedUtilization: { customerId: string; reserved: number; used: number; utilization: number }[];
}

// P1: Discount leakage
export interface DiscountLeakage {
  byRep: { rep: string; deals: number; avgDiscount: number; leakage: number }[];
  bySegment: { segment: string; deals: number; avgDiscount: number; leakage: number }[];
  bySku: { sku: string; listPrice: number; avgRealized: number; leakage: number }[];
}

// Pricing Admin: Price Versions
export interface PriceVersion {
  id: string;
  priceId: string;
  version: number;
  status: 'draft' | 'published' | 'archived';
  unitAmount: number;
  currency: Currency;
  tiers?: { minQuantity: number; maxQuantity?: number; unitAmount: number }[];
  tierType?: 'graduated' | 'volume';
  effectiveFrom: string;
  effectiveTo?: string;
  createdAt: string;
  createdBy: string;
  publishedAt?: string;
  publishedBy?: string;
}

// Pricing Admin: Change Log
export interface PriceChangeLog {
  id: string;
  priceId: string;
  timestamp: string;
  user: string;
  action: 'create' | 'update' | 'publish' | 'archive' | 'bulk_update';
  field?: string;
  oldValue?: string | number;
  newValue?: string | number;
  note?: string;
}

// Pricing Admin: Approval Thresholds
export interface ApprovalThreshold {
  id: string;
  tier: 'rep' | 'manager' | 'deal_desk' | 'cfo';
  tierLabel: string;
  maxDiscount: number;
  tcvFloor?: number;
  tcvCeiling?: number;
  requiresSecondary?: boolean;
}

// Pricing Admin: Discount Floor
export interface DiscountFloor {
  id: string;
  scope: 'global' | 'family' | 'sku';
  scopeId?: string;
  scopeName?: string;
  type: 'min_price' | 'min_margin';
  value: number;
  enabled: boolean;
}

// Pricing Admin: Cost Settings
export interface CostSettings {
  gpuCosts: { gpuType: string; costPerHour: number; utilization: number }[];
  tokenServingCosts: { model: string; inputCostPer1M: number; outputCostPer1M: number }[];
  overheadAllocation: { productFamily: ProductLine; overheadPercent: number }[];
  defaultMarginFloor: number;
}

// Pricing Admin: Sample Customer Usage (for analytics)
export interface CustomerUsageRecord {
  customerId: string;
  customerName: string;
  segment: 'self_serve' | 'startup' | 'enterprise';
  rep?: string;
  products: {
    sku: string;
    productFamily: ProductLine;
    listRevenue: number;
    realizedRevenue: number;
    cogs: number;
    volume: number;
    unit: string;
    discountPercent: number;
  }[];
  totalListRevenue: number;
  totalRealizedRevenue: number;
  totalCogs: number;
  grossMargin: number;
  grossMarginPercent: number;
  effectiveDiscount: number;
  commitAmount?: number;
  commitUsed?: number;
  commitUtilization?: number;
  monthlyTrend: { month: string; revenue: number; margin: number }[];
}

// Pricing Admin: Discount Analytics
export interface DiscountAnalyticsData {
  byProduct: {
    sku: string;
    productFamily: ProductLine;
    avgDiscount: number;
    minDiscount: number;
    maxDiscount: number;
    dealCount: number;
    listRevenue: number;
    realizedRevenue: number;
    discountDistribution: { bucket: string; count: number }[];
  }[];
  byCustomer: {
    customerId: string;
    customerName: string;
    segment: string;
    rep?: string;
    effectiveDiscount: number;
    dealSize: number;
    outOfPolicy: boolean;
    policyReason?: string;
  }[];
  leakageByRep: {
    rep: string;
    deals: number;
    avgDiscount: number;
    outOfPolicyDeals: number;
    leakageDollars: number;
    totalRevenue: number;
  }[];
  leakageBySegment: {
    segment: string;
    deals: number;
    avgDiscount: number;
    outOfPolicyDeals: number;
    leakageDollars: number;
    totalRevenue: number;
  }[];
}

// ── New Product Launch (GTM) workspace ──────────────────────────────────
export type PricingModelType = 'usage' | 'tiered' | 'commit' | 'seat' | 'hybrid';
export type LaunchStatus = 'draft' | 'alpha' | 'beta' | 'ga';
export type PlanAccessMode = 'included' | 'add_on' | 'none';
export type RolloutPhaseName = 'alpha' | 'beta' | 'ga';

export interface LaunchDefinition {
  valueProposition: string;
  meterName: string;
  meterUnit: string;
  productFamily: ProductLine;
  skuPrefix: string;
}

export interface LaunchPricing {
  modelType: PricingModelType;
  listPrice: number;
  currency: Currency;
  unit: string;
  /** Off-list modifier: positive = discount %, negative = markup % */
  priceModifierPercent: number;
  cogsPerUnit: number;
  targetMarginPercent: number;
  comparisonBaselineLabel?: string;
  comparisonBaselinePrice?: number;
}

export interface LaunchPlanIntegration {
  planId: string;
  planName: string;
  access: PlanAccessMode;
  entitlement: string;
  notes: string;
}

export interface LaunchPackaging {
  planIntegrations: LaunchPlanIntegration[];
  mapsToPriceBook: boolean;
  mapsToQuotes: boolean;
  mapsToContracts: boolean;
  mapsToMetering: boolean;
  mapsToBilling: boolean;
  packagingNotes: string;
}

export interface LaunchRolloutPhase {
  phase: RolloutPhaseName;
  startDate: string;
  endDate?: string;
  eligibility: string;
  grandfathering: string;
}

export interface LaunchGtm {
  targetSegments: string[];
  positioning: string;
  salesEnablement: string;
  pricingPageNotes: string;
  launchComms: string;
}

export interface LaunchSuccessMetrics {
  adoptionTarget: string;
  attachRateTarget: string;
  revenueTarget: string;
  marginFloor: number;
  cannibalizationGuardrail: string;
}

export interface LaunchChecklistItem {
  id: string;
  label: string;
  done: boolean;
}

export interface ProductLaunch {
  id: string;
  name: string;
  /** Stable key for presets (batch, fine_tuning, reserved_capacity) or custom */
  presetKey?: 'batch' | 'fine_tuning' | 'reserved_capacity' | 'custom';
  status: LaunchStatus;
  description: string;
  definition: LaunchDefinition;
  pricing: LaunchPricing;
  packaging: LaunchPackaging;
  rollout: LaunchRolloutPhase[];
  gtm: LaunchGtm;
  metrics: LaunchSuccessMetrics;
  checklist: LaunchChecklistItem[];
  publishedToPriceBook: boolean;
  isPreset: boolean;
}

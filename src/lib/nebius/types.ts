/** Nebius hyperscaler monetization types (company-agnostic catalog, commits, metering). */

export type GpuPlatform =
  | 'H100'
  | 'H200'
  | 'B200'
  | 'B300'
  | 'GB200'
  | 'L40S'
  | 'RTX_PRO_6000';

export type ConsumptionMode = 'on_demand' | 'spot' | 'reserved' | 'short_term';

export type Region = 'eu-north1' | 'eu-west2' | 'uk-south1' | 'us-north1' | 'us-central1';

export type MarginCohort = 'healthy' | 'compressed' | 'margin_inverted';

export type QuoteStatus =
  | 'draft'
  | 'pending_deal_desk'
  | 'approved'
  | 'rejected'
  | 'signed';

export type PlanId = 'payg' | 'reserved_self_serve' | 'enterprise' | 'tf_starter' | 'tf_enterprise';

export type EntryMotion = 'spot' | 'payg' | 'short_term' | 'reserved' | 'token_factory';

export type NebiusSurface = 'AI Cloud' | 'Token Factory' | 'Shared Filesystem' | 'Object Storage' | 'WEKA';

export type UsageMeter = 'gpu_hours' | 'spot_interval' | 'tokens' | 'storage_gib';

export type InvoiceSection = 'ai_cloud' | 'token_factory';

export type InvoiceLineSource =
  | 'reserved'
  | 'on_demand'
  | 'spot'
  | 'storage'
  | 'tokens'
  | 'prepayment'
  | 'credit';

export interface GpuSku {
  id: string;
  platform: GpuPlatform;
  name: string;
  vcpus: number;
  ramGb: number;
  /** Published on-demand $/GPU-hr; null when contact-sales only */
  onDemand: number | null;
  /** Spot floor $/GPU-hr; null when not offered */
  spotFloor: number | null;
  /** Illustrative COGS $/GPU-hr */
  cogsPerGpuHour: number;
  regions: Region[];
  notes?: string;
}

export interface StorageSku {
  id: string;
  name: string;
  class:
    | 'shared_fs'
    | 'weka'
    | 'object_standard'
    | 'object_warm'
    | 'object_cold'
    | 'object_enhanced'
    | 'block_norepl'
    | 'block_ec'
    | 'block_mirror'
    | 'block_local_ssd';
  /** $/GiB-month unless unit says otherwise */
  listPrice: number;
  unit: 'GiB-mo' | 'GiB-egress';
  cogs: number;
  notes?: string;
}

export interface TokenFactoryModel {
  id: string;
  name: string;
  listPer1MIn: number;
  listPer1MCached: number;
  listPer1MOut: number;
  cogsPer1MIn: number;
  cogsPer1MOut: number;
}

export interface NebiusPlan {
  id: PlanId;
  name: string;
  motion: 'self_serve' | 'sales';
  entitlements: string[];
}

export interface NebiusAccount {
  id: string;
  name: string;
  segment: 'startup' | 'mid_market' | 'enterprise';
  entryMotion: EntryMotion;
  planId: PlanId;
  surfaces: NebiusSurface[];
  gpuPlatform: GpuPlatform;
  region: Region;
  reservedGpus: number;
  reservationUtilization: number;
  mrr: number;
  priorMrr: number;
  nrr: number;
  blendedGm: number;
  marginCohort: MarginCohort;
  /** Nebius share of estimated GPU-cloud wallet vs CoreWeave/Lambda/others */
  shareOfWallet: number;
  competitorSpendMonthly: number;
  competitors: string[];
  prepaymentCoverage: number;
  tokenFactoryMonthly: number;
  storageGib: number;
}

export interface CapacityBlock {
  id: string;
  platform: GpuPlatform;
  region: Region;
  gpuCount: number;
  reservedGpus: number;
  utilization: number;
  /** GPUs reserved to a customer but unused this period */
  idleReservedGpus: number;
  /** Unsold GPUs available for on-demand, spot, or short-term */
  strandedGpus: number;
  accountId?: string;
}

export interface UsageEvent {
  id: string;
  accountId: string;
  meter: UsageMeter;
  platform?: GpuPlatform;
  region?: Region;
  mode?: ConsumptionMode;
  quantity: number;
  unit: string;
  revenue: number;
  cogs: number;
  reservationId?: string;
  spotIntervalId?: string;
  modelId?: string;
  ts: string;
  meta: string;
}

export interface QuoteGpuLine {
  skuId: string;
  platform: GpuPlatform;
  region: Region;
  mode: ConsumptionMode;
  quantity: number;
  unitPrice: number;
}

/**
 * Unified cross-product commit quote (PRD §5).
 * HybridQuote is the CPQ record; CommitQuote is the same shape.
 */
export interface HybridQuote {
  id: string;
  accountName: string;
  platform: GpuPlatform;
  region: Region;
  reservedGpus: number;
  termMonths: 12 | 36 | 60;
  /** Negotiated commit discount vs on-demand (ladder default may differ) */
  commitDiscount: number;
  reservationUtilization: number;
  burstHoursMonthly: number;
  spotShare: number;
  spotPrice: number;
  burstDiscount: number;
  storageListMonthly: number;
  tokenFactoryListMonthly: number;
  crossProductDiscount: number;
  prepaymentShare: number;
  gpuLines: QuoteGpuLine[];
  status: QuoteStatus;
  condition?: string | null;
}

export type CommitQuote = HybridQuote;

export interface InvoiceLine {
  id: string;
  description: string;
  section: InvoiceSection;
  source: InvoiceLineSource;
  quantity: number;
  unit: string;
  amount: number;
  eventIds: string[];
  contractVersion: string;
  cogsSnapshot: number;
}

export interface Invoice {
  id: string;
  accountId: string;
  accountName: string;
  period: string;
  status: 'draft' | 'open' | 'paid';
  lines: InvoiceLine[];
}

export interface CrossSellOpp {
  accountId: string;
  accountName: string;
  pitch: string;
  incrementalMrr: number;
  type: 'storage_attach' | 'token_factory_attach' | 'dedicated_endpoints' | 'reserved_upgrade';
}

export interface VolumeOpportunity {
  accountId: string;
  accountName: string;
  shareOfWallet: number;
  headroomTo50: number;
  competitorSpendMonthly: number;
  competitors: string[];
}

export interface HighGrowthCustomer {
  accountId: string;
  accountName: string;
  qoqGrowth: number;
  absoluteGrowth: number;
  mrr: number;
}

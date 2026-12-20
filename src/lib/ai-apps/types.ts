/** Perplexity + Cognition (Devin/Windsurf) AI Applications monetization types. */

export type CompanyId = 'perplexity' | 'cognition';

export type MarginCohort = 'healthy' | 'compressed' | 'margin_inverted';

export type QuoteStatus =
  | 'draft'
  | 'pending_deal_desk'
  | 'approved'
  | 'rejected'
  | 'signed';

export type BudgetLevel = 'account' | 'team' | 'user' | 'repository';

export interface SeatSku {
  id: string;
  company: CompanyId;
  name: string;
  monthlyPrice: number;
  annualPrice: number;
  includedCreditsOrAcus: number;
  unit: 'credits' | 'acus' | 'quota';
  notes?: string;
}

export interface ToolMeter {
  id: string;
  company: CompanyId;
  name: string;
  unit: string;
  listPrice: number;
  cogs: number;
  notes?: string;
}

export interface ModelCogsRow {
  id: string;
  company: CompanyId;
  model: string;
  vendor: string;
  listPer1MIn: number;
  listPer1MOut: number;
  cogsPer1MIn: number;
  cogsPer1MOut: number;
}

export interface QuotaEnvelope {
  id: string;
  plan: string;
  company: CompanyId;
  dailyMin: number;
  dailyMax: number;
  weeklyMin: number;
  weeklyMax: number;
  label: string;
}

export interface BudgetNode {
  id: string;
  level: BudgetLevel;
  name: string;
  parentId: string | null;
  capacity: number;
  spent: number;
  unit: 'credits' | 'acus' | 'usd';
  hardCap: boolean;
}

export interface RepoBillingRule {
  id: string;
  repo: string;
  billTo: string;
  triggerPolicy: 'manual' | 'pr_opened' | 'every_commit';
  monthlyCapAcus: number;
}

export interface AiAppsAccount {
  id: string;
  company: CompanyId;
  name: string;
  segment: 'plg' | 'teams' | 'enterprise';
  seats: { skuId: string; quantity: number; unitPrice: number }[];
  mrr: number;
  priorMrr: number;
  nrr: number;
  blendedGm: number;
  marginCohort: MarginCohort;
  invertedSeatShare: number;
  poolUtilization: number;
  surfaces: string[];
  shareOfWallet: number;
  competitorSpendMonthly: number;
  domain?: string;
}

export interface SessionEvent {
  id: string;
  company: CompanyId;
  accountId: string;
  sessionId: string;
  surface: string;
  meter: string;
  quantity: number;
  unit: string;
  revenue: number;
  cogs: number;
  modelId?: string;
  failed: boolean;
  /** ZDR-safe metadata only — never prompts/code */
  meta: string;
  ts: string;
}

export interface HybridQuote {
  id: string;
  company: CompanyId;
  accountName: string;
  seats: { skuId: string; name: string; quantity: number; unitPrice: number }[];
  poolCommitMonthly: number;
  overageEstimateMonthly: number;
  status: QuoteStatus;
  condition?: string | null;
}

export interface InvoiceLine {
  id: string;
  description: string;
  source: 'seat' | 'overage' | 'pool' | 'api' | 'credit';
  quantity: number;
  unit: string;
  amount: number;
  eventIds: string[];
  contractVersion: string;
  cogsSnapshot: number;
}

export interface AiAppsInvoice {
  id: string;
  company: CompanyId;
  accountId: string;
  accountName: string;
  period: string;
  status: 'draft' | 'open' | 'paid';
  lines: InvoiceLine[];
}

export interface CrossSellOpp {
  accountId: string;
  accountName: string;
  company: CompanyId;
  pitch: string;
  incrementalMrr: number;
  type: 'domain_consolidation' | 'ide_to_cloud' | 'max_upgrade' | 'api_attach';
}

export interface ExperimentVariant {
  id: string;
  company: CompanyId;
  name: string;
  conversion: number;
  arpuLift: number;
  gm: number;
  guardrail: 'pass' | 'watch' | 'fail';
}

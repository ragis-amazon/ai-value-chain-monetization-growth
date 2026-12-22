export type CompanyId = 'atlassian' | 'servicenow' | 'asana';

export type MigrationPhaseId =
  | 'assessment'
  | 'shadow'
  | 'pilot'
  | 'contract'
  | 'cutover'
  | 'decommission';

export type PhaseStatus = 'complete' | 'active' | 'upcoming' | 'blocked';

export type PackagingModelId =
  | 'seats_pooled'
  | 'multi_meter'
  | 'seat_uplift_assist'
  | 'pepm_bundled';

export interface CompanyProfile {
  id: CompanyId;
  name: string;
  shortName: string;
  tagline: string;
  billingStack: string;
  cpqStack: string;
  erpStack: string;
  publicFacts: string[];
}

export interface MarginAccount {
  id: string;
  name: string;
  segment: 'enterprise' | 'midmarket' | 'plg';
  monthlyRevenue: number;
  attributedCogs: number;
  feature: string;
  risk: 'healthy' | 'watch' | 'negative';
}

export interface PackagingSimResult {
  modelId: PackagingModelId;
  label: string;
  arrDeltaPct: number;
  nrrDeltaPct: number;
  marginDeltaPts: number;
  billShockOver20Pct: number;
  note: string;
}

export interface CreditAccount {
  id: string;
  name: string;
  poolLabel: string;
  balance: number;
  softCapPct: number;
  hardCap: number;
  burnRatePerDay: number;
  status: 'ok' | 'soft' | 'hard';
}

export interface HybridQuoteLine {
  label: string;
  amount: number;
  kind: 'seat' | 'commit' | 'drawdown' | 'overage';
}

export interface HybridQuote {
  id: string;
  accountName: string;
  seats: number;
  expectedWorkflows: number;
  commitCredits: number;
  grossMarginPct: number;
  bookingComp: number;
  drawdownComp: number;
  lines: HybridQuoteLine[];
  status: 'draft' | 'sent' | 'won';
}

export interface ShadowInvoiceRow {
  id: string;
  accountName: string;
  liveTotal: number;
  shadowTotal: number;
  matchPct: number;
}

export interface Asc606Bucket {
  id: string;
  label: string;
  amount: number;
  sharePct: number;
}

export interface MigrationPhase {
  id: MigrationPhaseId;
  order: number;
  name: string;
  window: string;
  status: PhaseStatus;
  entryCriteria: string[];
  exitCriteria: string[];
  owners: string[];
  rollback: string;
  activities: string;
}

export interface StackLayer {
  layer: string;
  current: string;
  proposed: string;
}

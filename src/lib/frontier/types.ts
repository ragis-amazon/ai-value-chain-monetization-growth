/** SpaceXAI + GrokBot Frontier monetization types (PRD Dec 17, 2026). */

export type FrontierSurface = 'api' | 'grok' | 'grok_build' | 'grok_bot' | 'x';

export type TokenType = 'input' | 'cached' | 'output' | 'reasoning';

export type ModelId = 'grok-4.7' | 'grok-4.6' | 'grok-4.5' | 'grok-4.3';

export type SeatTier = 'free' | 'plus' | 'premium' | 'super' | 'ultra';

export type WalletKind = 'seat_pool' | 'enterprise_pool' | 'prepaid' | 'overage';

export type QuoteApprovalStatus =
  | 'draft'
  | 'pending_deal_desk'
  | 'approved'
  | 'rejected'
  | 'signed';

export interface TokenRates {
  input: number;
  cached: number;
  output: number;
  /** Long-context rates once prompt ≥200k */
  longInput: number;
  longCached: number;
  longOutput: number;
}

export interface ModelRateCard {
  id: ModelId;
  name: string;
  contextWindow: number;
  rates: TokenRates;
  /** COGS per 1M tokens (illustrative) — input/cached/output */
  cogs: TokenRates;
  published: boolean;
}

export interface PriceModifier {
  id: string;
  name: string;
  description: string;
  /** Multiplicative factor applied after caching / long-context base */
  factor: number;
  /** Fixed order in the stack (lower = earlier) */
  order: number;
  appliesTo: string;
}

export interface ToolPrice {
  id: string;
  name: string;
  unit: string;
  listPrice: number;
  cogs: number;
  notes?: string;
}

export interface SeatPlan {
  tier: SeatTier;
  name: string;
  monthlyPrice: number;
  annualPrice: number;
  /** Multiple of Plus base weekly pool (proposed credits) */
  poolMultiple: number;
  /** Weekly pool in credits (proposed: Plus base = 800 credits) */
  weeklyPoolCredits: number;
  grokBot: boolean;
  apiAccess: boolean;
  entitlements: string[];
}

export interface EnterprisePoolTier {
  minAnnual: number;
  maxAnnual: number | null;
  discount: number;
  label: string;
  extras: string[];
}

export interface SubWallet {
  kind: WalletKind;
  label: string;
  balanceCredits: number;
  capacityCredits: number;
}

export interface FrontierAccount {
  id: string;
  name: string;
  segment: 'self_serve' | 'teams' | 'enterprise';
  surfaces: FrontierSurface[];
  seats: Partial<Record<SeatTier, number>>;
  wallets: SubWallet[];
  /** Share of wallet vs OpenAI/Anthropic/Google total frontier spend */
  shareOfWallet: number;
  competitorSpendMonthly: number;
  mrr: number;
  priorMrr: number;
  nrr: number;
  poolUtilization: number;
  autoTopUp: {
    enabled: boolean;
    thresholdCredits: number;
    topUpCredits: number;
    monthlyLimitUsd: number;
  };
  routineCaps: { routineId: string; routineName: string; capCredits: number; spentCredits: number }[];
}

export interface AgentRunChild {
  id: string;
  kind: 'subagent' | 'tool' | 'tokens' | 'box_minutes' | 'search';
  label: string;
  quantity: number;
  unit: string;
  revenue: number;
  cogs: number;
}

export interface AgentRun {
  id: string;
  accountId: string;
  botId: string;
  routineId: string;
  routineName: string;
  trigger: string;
  startedAt: string;
  durationMin: number;
  children: AgentRunChild[];
  /** Optional simulated spend cap in credits */
  simulatedCapCredits?: number | null;
}

export interface QuoteSeatLine {
  tier: SeatTier;
  quantity: number;
  unitPrice: number;
}

export interface FrontierQuote {
  id: string;
  accountName: string;
  seats: QuoteSeatLine[];
  /** Annual enterprise pool commit at list (USD) */
  enterprisePoolListAnnual: number;
  /** API commit portion of pool (USD annual list) */
  apiCommitListAnnual: number;
  status: QuoteApprovalStatus;
  /** Optional deal-desk condition */
  routineCapCondition?: string | null;
  notes?: string;
}

export interface InvoiceLine {
  id: string;
  description: string;
  billingGroup: string;
  quantity: number;
  unit: string;
  listAmount: number;
  billedAmount: number;
  source: 'seat' | 'usage' | 'pool_drawdown' | 'credit' | 'app_store';
}

export interface FrontierInvoice {
  id: string;
  accountId: string;
  accountName: string;
  period: string;
  status: 'draft' | 'open' | 'paid';
  lines: InvoiceLine[];
  channel: 'stripe' | 'invoice' | 'apple' | 'google';
}

export interface PriceBookVersion {
  id: string;
  label: string;
  effectiveDate: string;
  status: 'published' | 'draft';
}

export interface CrossSellOpportunity {
  accountId: string;
  accountName: string;
  hasApi: boolean;
  hasGrokBuild: boolean;
  hasGrokBot: boolean;
  hasEnterprise: boolean;
  pitch: string;
  incrementalMrr: number;
}

export interface VolumeOpportunity {
  accountId: string;
  accountName: string;
  shareOfWallet: number;
  headroomTo50: number;
  competitorSpendMonthly: number;
}

export interface HighGrowthCustomer {
  accountId: string;
  accountName: string;
  qoqGrowth: number;
  absoluteGrowth: number;
  mrr: number;
}

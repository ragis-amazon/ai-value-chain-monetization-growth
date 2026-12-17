/**
 * Frontier rating, modifier stack, drawdown, margin floor, and commit ladder.
 * Grounded in SpaceXAI + GrokBot PRD published Dec 17, 2026 rates.
 */

import type {
  EnterprisePoolTier,
  ModelRateCard,
  TokenType,
  WalletKind,
  AgentRun,
  AgentRunChild,
  QuoteSeatLine,
  SeatTier,
} from './types';

/** 1 credit = $0.01 at list (proposed). */
export const CREDIT_USD = 0.01;

/** Proposed gross-margin floor for enterprise quotes. */
export const MARGIN_FLOOR = 0.4;

/** Share-of-wallet threshold for volume-growth opportunities. */
export const SHARE_OF_WALLET_THRESHOLD = 50;

/** Modifier factors (published). */
export const MODIFIERS = {
  batch: 0.8, // 20% off
  priority: 2,
  usRegional: 1.1,
  fast: 2, // Grok 4.7 Fast — standard context
  fastLongContext: 1.5, // Fast long-context multiplier on long-context base
  longContext: 2, // once prompt ≥200k (already reflected in long rates on cards)
  guidelineViolationUsd: 0.05,
} as const;

export interface ModifierFlags {
  batch?: boolean;
  priority?: boolean;
  usRegional?: boolean;
  /** Grok Build Fast — grok-4.7 only */
  fast?: boolean;
  /** Prompt tokens ≥ 200k */
  longContext?: boolean;
}

/**
 * Fixed modifier stack order (PRD A):
 * 1. Resolve base rate (standard vs long-context card rates; caching is a token type, not a multiplier)
 * 2. Batch (−20%)
 * 3. Priority (2x)
 * 4. US regional (1.1x)
 * 5. Fast (2x standard / 1.5x on long-context base) — mutually exclusive with stacking oddly; applied last among multipliers
 *
 * Returns effective $/1M for the chosen token type.
 */
export function applyModifierStack(
  basePerMillion: number,
  longPerMillion: number,
  flags: ModifierFlags
): { effective: number; steps: { name: string; factor: number; after: number }[] } {
  const useLong = !!flags.longContext;
  let current = useLong ? longPerMillion : basePerMillion;
  const steps: { name: string; factor: number; after: number }[] = [
    {
      name: useLong ? 'Long-context base (≥200k)' : 'Standard base',
      factor: 1,
      after: current,
    },
  ];

  if (flags.batch) {
    current *= MODIFIERS.batch;
    steps.push({ name: 'Batch (−20%)', factor: MODIFIERS.batch, after: current });
  }
  if (flags.priority) {
    current *= MODIFIERS.priority;
    steps.push({ name: 'Priority (2x)', factor: MODIFIERS.priority, after: current });
  }
  if (flags.usRegional) {
    current *= MODIFIERS.usRegional;
    steps.push({ name: 'US regional (1.1x)', factor: MODIFIERS.usRegional, after: current });
  }
  if (flags.fast) {
    const factor = useLong ? MODIFIERS.fastLongContext : MODIFIERS.fast;
    current *= factor;
    steps.push({
      name: useLong ? 'Grok 4.7 Fast (1.5x long)' : 'Grok 4.7 Fast (2x)',
      factor,
      after: current,
    });
  }

  return { effective: roundMoney(current), steps };
}

export function rateForTokenType(
  card: ModelRateCard,
  tokenType: TokenType,
  long: boolean
): number {
  const r = card.rates;
  if (tokenType === 'input') return long ? r.longInput : r.input;
  if (tokenType === 'cached') return long ? r.longCached : r.cached;
  if (tokenType === 'output') return long ? r.longOutput : r.output;
  // reasoning billed as a token type — use output rates as proxy when not separately listed
  return long ? r.longOutput : r.output;
}

export function cogsForTokenType(
  card: ModelRateCard,
  tokenType: TokenType,
  long: boolean
): number {
  const r = card.cogs;
  if (tokenType === 'input') return long ? r.longInput : r.input;
  if (tokenType === 'cached') return long ? r.longCached : r.cached;
  if (tokenType === 'output') return long ? r.longOutput : r.output;
  return long ? r.longOutput : r.output;
}

/** Gross margin = (revenue − cogs) / revenue. */
export function grossMargin(revenue: number, cogs: number): number {
  if (revenue <= 0) return 0;
  return (revenue - cogs) / revenue;
}

export function isBelowMarginFloor(revenue: number, cogs: number, floor = MARGIN_FLOOR): boolean {
  return grossMargin(revenue, cogs) < floor;
}

export const ENTERPRISE_POOL_LADDER: EnterprisePoolTier[] = [
  {
    minAnnual: 0,
    maxAnnual: 250_000,
    discount: 0,
    label: 'Tier 1',
    extras: ['Pooled seats', 'One balance', 'Chargebacks'],
  },
  {
    minAnnual: 250_000,
    maxAnnual: 1_000_000,
    discount: 0.08,
    label: 'Tier 2',
    extras: ['+ 10% rollover'],
  },
  {
    minAnnual: 1_000_000,
    maxAnnual: 5_000_000,
    discount: 0.15,
    label: 'Tier 3',
    extras: ['+ priority at peak', 'named team'],
  },
  {
    minAnnual: 5_000_000,
    maxAnnual: null,
    discount: 0.22,
    label: 'Tier 4',
    extras: ['+ dedicated capacity', 'custom rate limits'],
  },
];

export function ladderForAnnualList(annualListUsd: number): EnterprisePoolTier {
  for (let i = ENTERPRISE_POOL_LADDER.length - 1; i >= 0; i--) {
    const tier = ENTERPRISE_POOL_LADDER[i]!;
    if (annualListUsd >= tier.minAnnual) return tier;
  }
  return ENTERPRISE_POOL_LADDER[0]!;
}

export function commitPrice(annualListUsd: number): {
  tier: EnterprisePoolTier;
  commitUsd: number;
  discount: number;
} {
  const tier = ladderForAnnualList(annualListUsd);
  const commitUsd = roundMoney(annualListUsd * (1 - tier.discount));
  return { tier, commitUsd, discount: tier.discount };
}

export const DRAWDOWN_ORDER: WalletKind[] = [
  'seat_pool',
  'enterprise_pool',
  'prepaid',
  'overage',
];

export interface WalletBalance {
  kind: WalletKind;
  balanceCredits: number;
}

export interface DrawdownStep {
  kind: WalletKind;
  drawnCredits: number;
  remainingRequestCredits: number;
}

/**
 * Deterministic drawdown: seat pool → enterprise pool → prepaid → overage.
 * Overage absorbs any remainder (may go negative conceptually as billed overage).
 */
export function drawdownCredits(
  wallets: WalletBalance[],
  requestCredits: number
): { steps: DrawdownStep[]; remainingBalances: WalletBalance[] } {
  const balances = DRAWDOWN_ORDER.map((kind) => {
    const found = wallets.find((w) => w.kind === kind);
    return { kind, balanceCredits: found?.balanceCredits ?? 0 };
  });

  let remaining = requestCredits;
  const steps: DrawdownStep[] = [];

  for (const wallet of balances) {
    if (remaining <= 0) {
      steps.push({ kind: wallet.kind, drawnCredits: 0, remainingRequestCredits: 0 });
      continue;
    }
    if (wallet.kind === 'overage') {
      steps.push({
        kind: 'overage',
        drawnCredits: remaining,
        remainingRequestCredits: 0,
      });
      wallet.balanceCredits -= remaining;
      remaining = 0;
      continue;
    }
    const drawn = Math.min(wallet.balanceCredits, remaining);
    wallet.balanceCredits -= drawn;
    remaining -= drawn;
    steps.push({
      kind: wallet.kind,
      drawnCredits: drawn,
      remainingRequestCredits: remaining,
    });
  }

  return { steps, remainingBalances: balances };
}

export function usdToCredits(usd: number): number {
  return Math.round(usd / CREDIT_USD);
}

export function creditsToUsd(credits: number): number {
  return roundMoney(credits * CREDIT_USD);
}

export function roundMoney(n: number): number {
  return Math.round(n * 100) / 100;
}

export function rollupAgentRun(run: AgentRun): {
  revenue: number;
  cogs: number;
  margin: number;
  belowFloor: boolean;
  children: (AgentRunChild & { margin: number; belowFloor: boolean })[];
} {
  const children = run.children.map((c) => {
    const margin = grossMargin(c.revenue, c.cogs);
    return {
      ...c,
      margin,
      belowFloor: isBelowMarginFloor(c.revenue, c.cogs),
    };
  });
  const revenue = children.reduce((s, c) => s + c.revenue, 0);
  const cogs = children.reduce((s, c) => s + c.cogs, 0);
  const margin = grossMargin(revenue, cogs);
  return {
    revenue,
    cogs,
    margin,
    belowFloor: isBelowMarginFloor(revenue, cogs),
    children,
  };
}

/** Cap a run's billable revenue to a credit cap (soft stop simulation). */
export function applyRoutineCap(
  revenueUsd: number,
  capCredits: number | null | undefined
): { billedUsd: number; capped: boolean } {
  if (capCredits == null || capCredits <= 0) {
    return { billedUsd: revenueUsd, capped: false };
  }
  const capUsd = creditsToUsd(capCredits);
  if (revenueUsd <= capUsd) return { billedUsd: revenueUsd, capped: false };
  return { billedUsd: capUsd, capped: true };
}

export const SEAT_MONTHLY: Record<Exclude<SeatTier, 'free'>, number> = {
  plus: 8,
  premium: 30,
  super: 100,
  ultra: 200,
};

export function seatLinesMonthlyTotal(seats: QuoteSeatLine[]): number {
  return seats.reduce((sum, s) => sum + s.quantity * s.unitPrice, 0);
}

/**
 * Illustrative COGS ratios from PRD calculator:
 * tokens 40%, tools 30%, seat usage 50%, agent runs 60%.
 */
export const ILLUSTRATIVE_COGS_RATIO = {
  tokens: 0.4,
  tools: 0.3,
  seats: 0.5,
  agentRuns: 0.6,
} as const;

export interface QuoteEconomicsInput {
  /** Monthly token list $ */
  tokensMonthly: number;
  toolsMonthly: number;
  seatsMonthly: number;
  agentRunsMonthly: number;
  /** Override annual list (if provided, used for ladder instead of 12× monthly) */
  annualListOverride?: number;
}

export interface QuoteEconomics {
  monthlyList: number;
  annualList: number;
  tier: EnterprisePoolTier;
  commitUsd: number;
  discount: number;
  projectedCogs: number;
  projectedGm: number;
  belowFloor: boolean;
  breakdown: {
    tokens: { list: number; cogs: number };
    tools: { list: number; cogs: number };
    seats: { list: number; cogs: number };
    agentRuns: { list: number; cogs: number };
  };
}

export function computeQuoteEconomics(input: QuoteEconomicsInput): QuoteEconomics {
  const monthlyList =
    input.tokensMonthly + input.toolsMonthly + input.seatsMonthly + input.agentRunsMonthly;
  const annualList = input.annualListOverride ?? monthlyList * 12;
  const { tier, commitUsd, discount } = commitPrice(annualList);

  const breakdown = {
    tokens: {
      list: input.tokensMonthly,
      cogs: roundMoney(input.tokensMonthly * ILLUSTRATIVE_COGS_RATIO.tokens),
    },
    tools: {
      list: input.toolsMonthly,
      cogs: roundMoney(input.toolsMonthly * ILLUSTRATIVE_COGS_RATIO.tools),
    },
    seats: {
      list: input.seatsMonthly,
      cogs: roundMoney(input.seatsMonthly * ILLUSTRATIVE_COGS_RATIO.seats),
    },
    agentRuns: {
      list: input.agentRunsMonthly,
      cogs: roundMoney(input.agentRunsMonthly * ILLUSTRATIVE_COGS_RATIO.agentRuns),
    },
  };

  const monthlyCogs =
    breakdown.tokens.cogs + breakdown.tools.cogs + breakdown.seats.cogs + breakdown.agentRuns.cogs;
  // Project GM on discounted commit vs annualized COGS
  const annualCogs = monthlyCogs * 12;
  const projectedGm = grossMargin(commitUsd, annualCogs);

  return {
    monthlyList: roundMoney(monthlyList),
    annualList: roundMoney(annualList),
    tier,
    commitUsd,
    discount,
    projectedCogs: roundMoney(annualCogs),
    projectedGm,
    belowFloor: projectedGm < MARGIN_FLOOR,
    breakdown,
  };
}

/**
 * PRD default scenario:
 * grok-4.7, 2,000M in / 400M out, 40% cached, 25% batch, 200k searches,
 * 150 Premium + 40 Super + 10 Ultra, 60,000 runs at $0.35
 * → tokens $4,940 + tools $1,000 + seats $10,500 + agent runs $21,000 = $37,440/mo
 */
export function defaultQuoteScenarioEconomics(): QuoteEconomics {
  // Published grok-4.7: in $2, cached $0.50, out $6 per 1M
  // 2000M in with 40% cached → 1200M @ $2 + 800M @ $0.50 = 2400 + 400 = 2800
  // 25% batch on tokens → 2800 * 0.75 + 2800 * 0.25 * 0.8 = 2100 + 560 = 2660? 
  // PRD says tokens $4,940 — let's reverse-engineer:
  // Full input without cache consideration: maybe they bill: 
  // Actually: 2000M in * $2 = 4000, but 40% cached means 800M of the 2000M are cached?
  // "40% cached" typically means 40% of input tokens hit cache:
  // 0.6*2000*$2 + 0.4*2000*$0.50 = 2400 + 400 = 2800 input side
  // 400M out * $6 = 2400
  // Total before batch = 5200
  // 25% batch: 0.75*5200 + 0.25*5200*0.8 = 3900 + 1040 = 4940 ✓
  const tokensMonthly = 4940;
  const toolsMonthly = 1000; // 200k searches * $5/1k = 1000
  const seatsMonthly = 150 * 30 + 40 * 100 + 10 * 200; // 4500+4000+2000 = 10500
  const agentRunsMonthly = 60_000 * 0.35; // 21000

  return computeQuoteEconomics({
    tokensMonthly,
    toolsMonthly,
    seatsMonthly,
    agentRunsMonthly,
  });
}

export function formatPct(ratio: number, digits = 1): string {
  return `${(ratio * 100).toFixed(digits)}%`;
}

export function formatUsd(n: number, digits = 0): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(n);
}

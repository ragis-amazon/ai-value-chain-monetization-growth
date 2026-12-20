/**
 * AI Applications rating, margin floor, hybrid packaging economics.
 * Grounded in Perplexity & Cognition PRD (verified Dec 17, 2026).
 */

/** Deal desk routes when projected blended GM falls below this floor (PRD D). */
export const MARGIN_FLOOR = 0.65;

/** Platform KPI targets from PRD §6. */
export const KPI_TARGETS = {
  blendedGm: 0.7,
  invertedSeatShareMax: 0.05,
  nrrMin: 1.3,
  billingAccuracy: 0.999,
} as const;

export const SHARE_OF_WALLET_THRESHOLD = 50;

/** Published Perplexity Max overage: $1 per 100 credits. */
export const PERPLEXITY_CREDIT_OVERAGE_PER_100 = 1;

/** Proposed Cognition ACU overage anchor. */
export const COGNITION_ACU_OVERAGE = 2;

/** Service-tier multipliers (Perplexity Agent API). */
export const SERVICE_TIERS = {
  flex: 0.5,
  standard: 1,
  priority: 2,
} as const;

export type ServiceTier = keyof typeof SERVICE_TIERS;

export function applyServiceTier(
  base: number,
  tier: ServiceTier
): { effective: number; factor: number } {
  const factor = SERVICE_TIERS[tier];
  return { effective: roundMoney(base * factor), factor };
}

export function grossMargin(revenue: number, cogs: number): number {
  if (revenue <= 0) return 0;
  return (revenue - cogs) / revenue;
}

export function isBelowMarginFloor(revenue: number, cogs: number, floor = MARGIN_FLOOR): boolean {
  return grossMargin(revenue, cogs) < floor;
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

export function roundMoney(n: number): number {
  return Math.round(n * 100) / 100;
}

export interface HybridEconomicsInput {
  seats: number;
  seatPrice: number;
  includedPoolPerSeat: number;
  powerUsers: number;
  powerUsage: number;
  standardUsage: number;
  overageUnitPrice: number;
  cogsPerUnitWithoutRouting: number;
  cogsPerUnitWithRouting: number;
}

export interface HybridEconomics {
  seatRevenue: number;
  totalUsageUnits: number;
  includedUnits: number;
  overageUnits: number;
  overageRevenue: number;
  monthlyRevenue: number;
  cogsWithoutRouting: number;
  cogsWithRouting: number;
  gmWithoutRouting: number;
  gmWithRouting: number;
  marginRecoveryPts: number;
  powerUserCogsWithout: number;
  seatInvertedWithoutRouting: boolean;
}

/**
 * PRD §5 worked economics calculator for hybrid seat + pooled credits/ACUs.
 */
export function computeHybridEconomics(input: HybridEconomicsInput): HybridEconomics {
  const standardUsers = input.seats - input.powerUsers;
  const totalUsageUnits =
    input.powerUsers * input.powerUsage + standardUsers * input.standardUsage;
  const includedUnits = input.seats * input.includedPoolPerSeat;
  const overageUnits = Math.max(0, totalUsageUnits - includedUnits);
  const seatRevenue = input.seats * input.seatPrice;
  const overageRevenue = overageUnits * input.overageUnitPrice;
  const monthlyRevenue = seatRevenue + overageRevenue;
  const cogsWithoutRouting = totalUsageUnits * input.cogsPerUnitWithoutRouting;
  const cogsWithRouting = totalUsageUnits * input.cogsPerUnitWithRouting;
  const gmWithoutRouting = grossMargin(monthlyRevenue, cogsWithoutRouting);
  const gmWithRouting = grossMargin(monthlyRevenue, cogsWithRouting);
  const powerUserCogsWithout = input.powerUsage * input.cogsPerUnitWithoutRouting;

  return {
    seatRevenue: roundMoney(seatRevenue),
    totalUsageUnits: roundMoney(totalUsageUnits),
    includedUnits: roundMoney(includedUnits),
    overageUnits: roundMoney(overageUnits),
    overageRevenue: roundMoney(overageRevenue),
    monthlyRevenue: roundMoney(monthlyRevenue),
    cogsWithoutRouting: roundMoney(cogsWithoutRouting),
    cogsWithRouting: roundMoney(cogsWithRouting),
    gmWithoutRouting,
    gmWithRouting,
    marginRecoveryPts: roundMoney((gmWithRouting - gmWithoutRouting) * 100),
    powerUserCogsWithout: roundMoney(powerUserCogsWithout),
    seatInvertedWithoutRouting: powerUserCogsWithout > input.seatPrice,
  };
}

/** PRD default: Perplexity 50 seats, credits in 100-packs. */
export function perplexityWorkedExample(): HybridEconomics {
  // 10 power @ 6500 credits, 40 std @ 800 = 97,000 credits = 970 × 100-packs
  // 50 * 1500 = 75,000 included = 750 packs → 220 overage packs @ $1
  return computeHybridEconomics({
    seats: 50,
    seatPrice: 40,
    includedPoolPerSeat: 15, // 1,500 credits = 15 × 100-packs
    powerUsers: 10,
    powerUsage: 65, // 6,500 credits / 100
    standardUsage: 8, // 800 / 100
    overageUnitPrice: PERPLEXITY_CREDIT_OVERAGE_PER_100,
    cogsPerUnitWithoutRouting: 0.72,
    cogsPerUnitWithRouting: 0.34,
  });
}

/** PRD default: Cognition 50 seats, ACUs. */
export function cognitionWorkedExample(): HybridEconomics {
  return computeHybridEconomics({
    seats: 50,
    seatPrice: 40,
    includedPoolPerSeat: 10,
    powerUsers: 10,
    powerUsage: 45,
    standardUsage: 5,
    overageUnitPrice: COGNITION_ACU_OVERAGE,
    cogsPerUnitWithoutRouting: 1.48,
    cogsPerUnitWithRouting: 0.78,
  });
}

export interface QuoteEconomicsInput {
  seatLines: { quantity: number; unitPrice: number }[];
  poolCommitMonthly: number;
  overageEstimateMonthly: number;
  /** Illustrative blended COGS ratio of usage (pool + overage) */
  usageCogsRatio: number;
  /** Illustrative seat COGS ratio */
  seatCogsRatio: number;
}

export interface QuoteEconomics {
  seatMrr: number;
  monthlyRevenue: number;
  projectedCogs: number;
  projectedGm: number;
  belowFloor: boolean;
}

export function computeQuoteEconomics(input: QuoteEconomicsInput): QuoteEconomics {
  const seatMrr = input.seatLines.reduce((s, l) => s + l.quantity * l.unitPrice, 0);
  const monthlyRevenue = seatMrr + input.poolCommitMonthly + input.overageEstimateMonthly;
  const projectedCogs =
    seatMrr * input.seatCogsRatio +
    (input.poolCommitMonthly + input.overageEstimateMonthly) * input.usageCogsRatio;
  const projectedGm = grossMargin(monthlyRevenue, projectedCogs);
  return {
    seatMrr: roundMoney(seatMrr),
    monthlyRevenue: roundMoney(monthlyRevenue),
    projectedCogs: roundMoney(projectedCogs),
    projectedGm,
    belowFloor: projectedGm < MARGIN_FLOOR,
  };
}

export interface OverageSimInput {
  capacity: number;
  spent: number;
  request: number;
  overageUnitPrice: number;
}

export interface OverageSimResult {
  fromPool: number;
  overageUnits: number;
  overageUsd: number;
  remainingCapacity: number;
}

/** Simulate draw from pool then overage at published/proposed rate. */
export function simulateOverage(input: OverageSimInput): OverageSimResult {
  const remaining = Math.max(0, input.capacity - input.spent);
  const fromPool = Math.min(remaining, input.request);
  const overageUnits = Math.max(0, input.request - fromPool);
  return {
    fromPool,
    overageUnits,
    overageUsd: roundMoney(overageUnits * input.overageUnitPrice),
    remainingCapacity: remaining - fromPool,
  };
}

export function classifyMarginCohort(gm: number): 'healthy' | 'compressed' | 'margin_inverted' {
  if (gm >= 0.7) return 'healthy';
  if (gm >= 0.4) return 'compressed';
  return 'margin_inverted';
}

/**
 * Nebius rating, commit ladder, unified-commit economics, and margin floor.
 * Grounded in the Hyperscaler PRD (verified Dec 17, 2026).
 */

import type { GpuPlatform } from './types';

/** Deal desk routes GPU cluster quotes when projected GM falls below this floor. */
export const MARGIN_FLOOR = 0.4;

/** Storage and reserved GPU-hours use 730 hours per month. */
export const HOURS_PER_MONTH = 730;

/** Share-of-wallet threshold for volume-growth opportunities. */
export const SHARE_OF_WALLET_THRESHOLD = 50;

/** Published on-demand $/GPU-hr (nebius.com/prices, Dec 17, 2026). GB200 is contact-sales. */
export const ON_DEMAND: Record<GpuPlatform, number | null> = {
  H100: 4.5,
  H200: 5.4,
  B200: 8.5,
  B300: 9.5,
  GB200: null,
  L40S: 1.55,
  RTX_PRO_6000: 1.8,
};

/**
 * Spot / preemptible floors $/GPU-hr.
 * L40S is billed at a flat preemptible rate (Intel from $0.74; AMD from $0.90).
 */
export const SPOT_FLOORS: Record<GpuPlatform, number | null> = {
  H100: 0.79,
  H200: 0.79,
  B200: 0.99,
  B300: 0.99,
  GB200: null,
  L40S: 0.74,
  RTX_PRO_6000: 0.79,
};

export const L40S_AMD_SPOT_FLAT = 0.9;
export const L40S_AMD_ON_DEMAND = 1.82;

export const STORAGE_RATES = {
  sharedFs: 0.08,
  weka: 0.1,
  objectStandard: 0.0147,
  objectStandardEgress: 0.015,
  objectWarm: 0.03,
  objectCold: 0.01,
  objectEnhanced: 0.11,
  blockNoRepl: 0.053,
  blockEc: 0.071,
  blockMirror: 0.118,
  blockLocalSsd: 0.065,
} as const;

/** Token Factory $ per 1M tokens (subset of the Dec 17, 2026 catalog). */
export const TOKEN_FACTORY_RATES = {
  'nemotron-3-nano': { input: 0.06, cached: 0.012, output: 0.24 },
  'gpt-oss-120b': { input: 0.15, cached: 0.1, output: 0.6 },
  'glm-5.3-flash': { input: 0.15, cached: 0.03, output: 0.5 },
  'deepseek-v4.1-flash': { input: 0.3, cached: 0.006, output: 1.2 },
  'deepseek-v4.1-flash-fast': { input: 0.6, cached: 0.012, output: 2.4 },
  'deepseek-v4-pro': { input: 1.32, cached: 0.04, output: 3.96 },
  'kimi-k3': { input: 3.0, cached: 0.3, output: 15.0 },
} as const;

/** Proposed commit ladder vs on-demand (PRD §5.3). */
export const COMMIT_LADDER = [
  { termMonths: 12 as const, discount: 0.2, prepaymentMin: 0.25, label: '12 months' },
  { termMonths: 36 as const, discount: 0.3, prepaymentMin: 0.5, label: '36 months' },
  { termMonths: 60 as const, discount: 0.35, prepaymentMin: 0.5, label: '60 months' },
] as const;

export const BURST_DISCOUNT = 0.1;
export const CROSS_PRODUCT_DISCOUNT = 0.1;

/** Illustrative COGS ratios for non-GPU meters. */
export const ILLUSTRATIVE_COGS_RATIO = {
  storage: 0.35,
  tokenFactory: 0.4,
  spot: 0.55,
  onDemand: 0.45,
} as const;

export function ladderForTerm(termMonths: number) {
  if (termMonths >= 60) return COMMIT_LADDER[2];
  if (termMonths >= 36) return COMMIT_LADDER[1];
  return COMMIT_LADDER[0];
}

export function onDemandRate(platform: GpuPlatform): number {
  const rate = ON_DEMAND[platform];
  if (rate == null) {
    throw new Error(`${platform} is contact-sales only`);
  }
  return rate;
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

function roundUsd(n: number): number {
  return Math.round(n);
}

export interface UnifiedCommitInput {
  reservedGpus: number;
  onDemandRate: number;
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
  termMonths: number;
  gpuCogsPerHour: number;
}

export interface UnifiedCommitLine {
  name: string;
  amount: number;
}

export interface UnifiedCommitEconomics {
  reservedRate: number;
  reservedGpuHours: number;
  usedReservedHours: number;
  idleReservedHours: number;
  reservedFee: number;
  spotBurstHours: number;
  onDemandBurstHours: number;
  spotBurst: number;
  onDemandBurst: number;
  storage: number;
  tokenFactory: number;
  monthlyTotal: number;
  baseline: number;
  savings: number;
  savingsPct: number;
  effectivePerGpuHour: number;
  idleReservedValue: number;
  annualCommit: number;
  prepaid: number;
  breakEvenUtilization: number;
  projectedCogs: number;
  projectedGm: number;
  belowFloor: boolean;
  lines: UnifiedCommitLine[];
}

/**
 * PRD §5.5 unified commit calculator.
 * Reserved GPUs bill for the full 730 hours whether used or not.
 */
export function computeUnifiedCommit(input: UnifiedCommitInput): UnifiedCommitEconomics {
  const reservedRate = roundMoney(input.onDemandRate * (1 - input.commitDiscount));
  const reservedGpuHours = input.reservedGpus * HOURS_PER_MONTH;
  const usedReservedHours = reservedGpuHours * input.reservationUtilization;
  const idleReservedHours = reservedGpuHours - usedReservedHours;
  const reservedFee = reservedGpuHours * reservedRate;

  const spotBurstHours = input.burstHoursMonthly * input.spotShare;
  const onDemandBurstHours = input.burstHoursMonthly * (1 - input.spotShare);
  const spotBurst = spotBurstHours * input.spotPrice;
  const onDemandBurst =
    onDemandBurstHours * input.onDemandRate * (1 - input.burstDiscount);

  const storage = roundUsd(input.storageListMonthly * (1 - input.crossProductDiscount));
  const tokenFactory = roundUsd(
    input.tokenFactoryListMonthly * (1 - input.crossProductDiscount)
  );

  const monthlyTotal = roundUsd(
    reservedFee + spotBurst + onDemandBurst + storage + tokenFactory
  );

  const usedGpuHours = usedReservedHours + input.burstHoursMonthly;
  const baseline = roundUsd(
    usedGpuHours * input.onDemandRate +
      input.storageListMonthly +
      input.tokenFactoryListMonthly
  );
  const savings = baseline - monthlyTotal;
  const savingsPct = baseline > 0 ? savings / baseline : 0;
  const effectivePerGpuHour = usedGpuHours > 0 ? monthlyTotal / usedGpuHours : 0;
  const idleReservedValue = idleReservedHours * reservedRate;
  const annualCommit = monthlyTotal * 12;
  const prepaid = annualCommit * input.prepaymentShare;

  const burstCost = spotBurst + onDemandBurst;
  const breakEvenNumerator =
    reservedFee + burstCost - input.burstHoursMonthly * input.onDemandRate;
  const breakEvenDenom = reservedGpuHours * input.onDemandRate;
  const breakEvenUtilization = breakEvenDenom > 0 ? breakEvenNumerator / breakEvenDenom : 0;

  const gpuCogs =
    (usedReservedHours + onDemandBurstHours) * input.gpuCogsPerHour +
    spotBurstHours * input.gpuCogsPerHour * (ILLUSTRATIVE_COGS_RATIO.spot / ILLUSTRATIVE_COGS_RATIO.onDemand);
  const projectedCogs =
    gpuCogs +
    input.storageListMonthly * ILLUSTRATIVE_COGS_RATIO.storage +
    input.tokenFactoryListMonthly * ILLUSTRATIVE_COGS_RATIO.tokenFactory;
  const projectedGm = grossMargin(monthlyTotal, projectedCogs);

  return {
    reservedRate,
    reservedGpuHours,
    usedReservedHours: roundMoney(usedReservedHours),
    idleReservedHours: roundMoney(idleReservedHours),
    reservedFee: roundUsd(reservedFee),
    spotBurstHours,
    onDemandBurstHours,
    spotBurst: roundUsd(spotBurst),
    onDemandBurst: roundUsd(onDemandBurst),
    storage,
    tokenFactory,
    monthlyTotal,
    baseline,
    savings,
    savingsPct,
    effectivePerGpuHour: roundMoney(effectivePerGpuHour),
    idleReservedValue: roundUsd(idleReservedValue),
    annualCommit,
    prepaid: roundUsd(prepaid),
    breakEvenUtilization,
    projectedCogs: roundMoney(projectedCogs),
    projectedGm,
    belowFloor: projectedGm < MARGIN_FLOOR,
    lines: [
      { name: 'Reserved capacity', amount: roundUsd(reservedFee) },
      { name: 'Spot burst', amount: roundUsd(spotBurst) },
      { name: 'On-demand burst', amount: roundUsd(onDemandBurst) },
      { name: 'Storage', amount: storage },
      { name: 'Token Factory', amount: tokenFactory },
    ],
  };
}

/** Shared Filesystem list for 128 TiB at $0.08/GiB-month. */
export const WORKED_EXAMPLE_STORAGE_LIST = 128 * 1024 * STORAGE_RATES.sharedFs;

/**
 * PRD §5.4 worked example:
 * 256 H200 × 12 months at 25% off $5.40; 90% utilization;
 * 20,000 burst GPU-hours (60% spot at $1.50); 128 TiB Shared FS; $8,000 Token Factory;
 * 10% burst/cross-product discounts; 50% prepayment.
 * Monthly unified commit total ≈ $830,381.
 */
export function unifiedCommitWorkedExample(): UnifiedCommitEconomics {
  return computeUnifiedCommit({
    reservedGpus: 256,
    onDemandRate: ON_DEMAND.H200!,
    commitDiscount: 0.25,
    reservationUtilization: 0.9,
    burstHoursMonthly: 20_000,
    spotShare: 0.6,
    spotPrice: 1.5,
    burstDiscount: BURST_DISCOUNT,
    storageListMonthly: WORKED_EXAMPLE_STORAGE_LIST,
    tokenFactoryListMonthly: 8_000,
    crossProductDiscount: CROSS_PRODUCT_DISCOUNT,
    prepaymentShare: 0.5,
    termMonths: 12,
    gpuCogsPerHour: 2.4,
  });
}

export interface QuoteEconomicsInput {
  reservedGpus: number;
  onDemandRate: number;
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
  termMonths: number;
  gpuCogsPerHour: number;
}

export interface QuoteEconomics extends UnifiedCommitEconomics {
  annualList: number;
  ladderDiscount: number;
  discountVsLadder: number;
}

export function computeQuoteEconomics(input: QuoteEconomicsInput): QuoteEconomics {
  const econ = computeUnifiedCommit(input);
  const ladder = ladderForTerm(input.termMonths);
  const usedGpuHours =
    input.reservedGpus * HOURS_PER_MONTH * input.reservationUtilization +
    input.burstHoursMonthly;
  const monthlyList =
    usedGpuHours * input.onDemandRate +
    input.storageListMonthly +
    input.tokenFactoryListMonthly;
  return {
    ...econ,
    annualList: roundMoney(monthlyList * 12),
    ladderDiscount: ladder.discount,
    discountVsLadder: roundMoney(input.commitDiscount - ladder.discount),
  };
}

export interface BurstSimInput {
  reservedGpuHours: number;
  usedReservedHours: number;
  extraHours: number;
  spotShare: number;
  spotPrice: number;
  onDemandRate: number;
  burstDiscount: number;
}

export interface BurstSimResult {
  leftoverReservedHours: number;
  absorbedByReservation: number;
  spotHours: number;
  onDemandHours: number;
  spotUsd: number;
  onDemandUsd: number;
  burstUsd: number;
}

/** Simulate burst above a reservation: leftover reserved hours first, then spot / on-demand split. */
export function simulateBurst(input: BurstSimInput): BurstSimResult {
  const leftoverReservedHours = Math.max(0, input.reservedGpuHours - input.usedReservedHours);
  const absorbedByReservation = Math.min(leftoverReservedHours, input.extraHours);
  const overflow = Math.max(0, input.extraHours - absorbedByReservation);
  const spotHours = overflow * input.spotShare;
  const onDemandHours = overflow * (1 - input.spotShare);
  const spotUsd = roundMoney(spotHours * input.spotPrice);
  const onDemandUsd = roundMoney(
    onDemandHours * input.onDemandRate * (1 - input.burstDiscount)
  );
  return {
    leftoverReservedHours,
    absorbedByReservation,
    spotHours,
    onDemandHours,
    spotUsd,
    onDemandUsd,
    burstUsd: roundMoney(spotUsd + onDemandUsd),
  };
}

export function classifyMarginCohort(gm: number): 'healthy' | 'compressed' | 'margin_inverted' {
  if (gm >= 0.5) return 'healthy';
  if (gm >= MARGIN_FLOOR) return 'compressed';
  return 'margin_inverted';
}

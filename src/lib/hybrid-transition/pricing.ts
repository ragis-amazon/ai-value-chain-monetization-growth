import type { MarginAccount, PackagingModelId } from './types';
import { PACKAGING_RESULTS } from './data';

export function formatUsd(n: number, digits = 0): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: digits,
  }).format(n);
}

export function formatPct(n: number, digits = 1): string {
  return `${n.toFixed(digits)}%`;
}

export function accountGrossMarginPct(row: MarginAccount): number {
  if (row.monthlyRevenue <= 0) return 0;
  return Math.round(((row.monthlyRevenue - row.attributedCogs) / row.monthlyRevenue) * 1000) / 10;
}

/** Model-swap: shift share of COGS to open-weight (lower) models. */
export function simulateModelSwap(
  rows: MarginAccount[],
  openWeightSharePct: number
): { blendedMarginPct: number; recoveredUsd: number } {
  const share = Math.min(100, Math.max(0, openWeightSharePct)) / 100;
  const openWeightFactor = 0.55; // illustrative COGS reduction on swapped traffic
  let rev = 0;
  let cogs = 0;
  let baselineCogs = 0;
  for (const r of rows) {
    rev += r.monthlyRevenue;
    baselineCogs += r.attributedCogs;
    cogs += r.attributedCogs * (1 - share) + r.attributedCogs * share * openWeightFactor;
  }
  const blendedMarginPct = rev <= 0 ? 0 : Math.round(((rev - cogs) / rev) * 1000) / 10;
  return { blendedMarginPct, recoveredUsd: Math.max(0, baselineCogs - cogs) };
}

export function packagingFor(modelId: PackagingModelId) {
  return PACKAGING_RESULTS.find((p) => p.modelId === modelId) ?? PACKAGING_RESULTS[0];
}

/** PEPM bundling fails when AI GM falls below this illustrative breakpoint. */
export const PEPM_MARGIN_BREAKPOINT_PCT = 48;

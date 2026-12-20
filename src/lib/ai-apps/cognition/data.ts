/**
 * Cognition-only catalog views over the shared AI Apps seed.
 */

import {
  BUDGET_TREES,
  experimentsFor,
  MODEL_COGS,
  QUOTA_ENVELOPES,
  REPO_RULES,
  SAMPLE_ACCOUNTS,
  SAMPLE_INVOICES,
  SAMPLE_QUOTES,
  SAMPLE_SESSIONS,
  SEAT_SKUS,
  TOOL_METERS,
  accountsFor,
  buildCrossSellOpportunities,
  buildHighGrowth,
  buildVolumeOpportunities,
  cohortCounts,
  getSalesOpportunityHighlightSummary,
  revenueByProduct,
} from '../data';

export const COMPANY_ID = 'cognition' as const;

export const SEATS = SEAT_SKUS.filter((s) => s.company === COMPANY_ID);
export const TOOLS = TOOL_METERS.filter((t) => t.company === COMPANY_ID);
export const MODELS = MODEL_COGS.filter((m) => m.company === COMPANY_ID);
export const QUOTAS = QUOTA_ENVELOPES.filter((q) => q.company === COMPANY_ID);
export const ACCOUNTS = SAMPLE_ACCOUNTS.filter((a) => a.company === COMPANY_ID);
export const SESSIONS = SAMPLE_SESSIONS.filter((e) => e.company === COMPANY_ID);
export const INVOICES = SAMPLE_INVOICES.filter((i) => i.company === COMPANY_ID);
export const QUOTES = SAMPLE_QUOTES.filter((q) => q.company === COMPANY_ID);
export const BUDGET_TREE = BUDGET_TREES.cognition;
export const REPO_BILLING_RULES = REPO_RULES;
export const EXPERIMENTS = experimentsFor(COMPANY_ID);

export function accounts() {
  return accountsFor(COMPANY_ID);
}
export function products() {
  return revenueByProduct(COMPANY_ID);
}
export function cohorts() {
  return cohortCounts(COMPANY_ID);
}
export function crossSell() {
  return buildCrossSellOpportunities(COMPANY_ID);
}
export function volumeOpps() {
  return buildVolumeOpportunities(COMPANY_ID);
}
export function highGrowth() {
  return buildHighGrowth(COMPANY_ID);
}
export function salesHighlights(topN = 3) {
  return getSalesOpportunityHighlightSummary(COMPANY_ID, topN);
}

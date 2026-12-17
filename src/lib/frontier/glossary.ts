/** Hover glossary for Frontier demo metrics and fields. */

export const FRONTIER_GLOSSARY = {
  nrr: 'Net Revenue Retention — expansion across API, seats, Grok Bot and pools vs prior period (illustrative).',
  surfaces_per_account: 'Average number of Grok surfaces (API, Grok, Grok Build, Grok Bot, X) adopted per account.',
  pool_utilization: 'Credits drawn ÷ pool capacity over the period. Target band 70–90%.',
  gm_by_surface: 'Gross margin by surface after token, tool, seat-usage and agent-run COGS.',
  quote_cycle_time: 'Days from quote creation to signature on hybrid Enterprise deals.',
  billing_accuracy: 'Share of invoices without disputes — seats, rated usage, and pool drawdowns.',
  unified_pool: 'One annual credit commit every surface draws from after seat weekly pools.',
  credit_unit: 'Proposed: 1 credit = $0.01 at list. Discounts come only from the commit ladder.',
  modifier_stack: 'Fixed order: base (or long-context) → Batch −20% → Priority 2x → US regional 1.1x → Fast 2x/1.5x.',
  long_context: 'Once a prompt reaches 200k tokens, all tokens bill at long-context (2x) rates.',
  drawdown_order: 'Seat pool → enterprise pool → prepaid → overage at contract rate.',
  margin_floor: 'Proposed 40% projected GM. Breaches route to Deal Desk for approval.',
  commit_ladder: '<$250k list; $250k–$1M 8% + 10% rollover; $1M–$5M 15%; $5M+ 22%.',
  seat_pool: 'Weekly usage pool per paid seat for first-party models across Grok, Grok Build and Grok Bot.',
  pooled_teams: 'Proposed mid-market add-on: shared team pool between Teams and Enterprise.',
  agent_run: 'Grok Bot routine run with child subagents, tool calls, tokens and box-minutes.',
  box_minutes: 'Cloud computer active minutes metered on agent sessions.',
  share_of_wallet: 'Your MRR ÷ total frontier spend (OpenAI + Anthropic + Google + you). Flag <50%.',
  cross_sell: 'Accounts missing Grok Build, Grok Bot or Enterprise Pool attach opportunities.',
  high_growth: 'Customers with ≥25% QoQ MRR growth.',
  sales_opportunities: 'Cross-sell, volume growth (<50% SoW), and high revenue growth plays.',
  auto_top_up: 'When prepaid balance falls below threshold, buy a fixed credit top-up up to a monthly USD limit.',
  routine_cap: 'Soft spend cap per routine in credits — does not stop a Bot mid-run; used for alerts and quote conditions.',
  list_transparency: 'Every pool drawdown shows the underlying list amount so customers can audit the commit.',
  app_store_recon: 'Reconcile Apple/Google seat receipts with internal ledger and store fees.',
  cogs: 'Illustrative cost rates (GPU-second, pass-through, search vendor, box-minutes) for margin views.',
  batch_api: 'Published 20% off all token types; image/video at standard rates.',
  priority: '2x standard tokens when response confirms service_tier priority.',
  us_regional: '1.1x global rates on grok-4.7 and 4.6 US endpoints.',
  fast_model: 'Grok 4.7 Fast (Grok Build): 2x standard, 1.5x long context.',
  dash_cross_sell_tile: 'Accounts that can attach another Grok surface or Enterprise Pool.',
  dash_volume_growth_tile: 'Accounts under 50% share of wallet vs OpenAI/Anthropic/Google.',
  dash_high_growth_tile: 'Accounts with ≥25% quarter-over-quarter MRR growth.',
  breakage: 'Unused pool credits that expire — rollover capped at 10% for Tier 2+.',
  experiment_pooled: 'A/B: Pooled Teams rollover 0% vs 10% and ladder entry $100k vs $250k.',
} as const;

export type FrontierGlossaryKey = keyof typeof FRONTIER_GLOSSARY;

export function getFrontierTip(key: FrontierGlossaryKey): string {
  return FRONTIER_GLOSSARY[key];
}

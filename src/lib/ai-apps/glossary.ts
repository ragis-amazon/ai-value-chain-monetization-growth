export const AI_APPS_GLOSSARY = {
  blended_gm: 'Blended gross margin across seats, credits/ACUs, and API meters. Target ≥70%.',
  inverted_seats: 'Flat-rate seats whose upstream COGS exceed seat price — power-user margin inversion.',
  pool_utilization: 'Credits or ACUs consumed ÷ pool capacity. Target 70–90%.',
  nrr: 'Net revenue retention from seat upgrades, overages, and multi-product attach.',
  margin_floor: 'Deal Desk routes quotes when projected blended GM falls below 65%.',
  service_tier: 'Perplexity Agent API tiers: flex 0.5x, standard 1x, priority 2x.',
  sandbox_block: 'Started 20-minute sandbox block at $0.03 (+ optional SDK search).',
  acu: 'Agent Compute Unit — Cognition Enterprise unit for VM + inference + network.',
  hierarchical_budget: 'Account → Team → User spend limits, plus repository billing rules.',
  zdr: 'Zero Data Retention — meter counts, model IDs, and tool types only; never prompts or code.',
  margin_aware_routing: 'Route routine work to high-margin models once a seat hits its COGS envelope.',
  mix_match_seats: 'Combine Enterprise Pro ($40) and Enterprise Max ($325) on one subscription.',
  share_of_wallet: 'Your MRR ÷ total AI search/coding spend vs ChatGPT, Cursor, Copilot, Claude Code.',
  cross_sell: 'Domain consolidation, IDE→Devin Cloud, Max upgrades, Agent API attach.',
  cohorts: 'Power-user profitability: healthy (≥70% GM), compressed (40–70%), margin-inverted (<40%).',
  sales_opportunities: 'PLG→Enterprise, IDE→Cloud, Max upgrades, and volume growth under 50% SoW.',
  overage: 'Usage past included pool at published/proposed rates ($1/100 credits or ~$2/ACU).',
  experiment_lab: 'A/B test quota envelopes, overage pricing, and routing thresholds with live GM.',
  billing_traceability: 'Every invoice line links to events, contract version, and COGS snapshot.',
  dash_cross_sell_tile: 'Accounts missing a surface or ready for Enterprise consolidation.',
  dash_volume_growth_tile: 'Accounts under 50% share of wallet vs ChatGPT/Cursor/Copilot/Claude Code.',
  dash_high_growth_tile: 'Accounts with ≥25% quarter-over-quarter MRR growth.',
} as const;

export type AiAppsGlossaryKey = keyof typeof AI_APPS_GLOSSARY;

export function getAiAppsTip(key: AiAppsGlossaryKey): string {
  return AI_APPS_GLOSSARY[key];
}

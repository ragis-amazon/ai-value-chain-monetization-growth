import type { CompanyId } from './types';

export const AI_APPS_GLOSSARY = {
  blended_gm: 'Blended gross margin across seats, usage pools, and API meters. Target ≥70%.',
  inverted_seats: 'Flat-rate seats whose upstream COGS exceed seat price — power-user margin inversion.',
  pool_utilization: 'Pool units consumed ÷ pool capacity. Target 70–90%.',
  nrr: 'Net revenue retention from seat upgrades, overages, and multi-product attach.',
  margin_floor: 'Deal Desk routes quotes when projected blended GM falls below 65%.',
  service_tier: 'Agent API tiers: flex 0.5x, standard 1x, priority 2x.',
  sandbox_block: 'Started 20-minute sandbox block at $0.03 (+ optional SDK search).',
  acu: 'Agent Compute Unit — Cognition Enterprise unit for VM + inference + network.',
  hierarchical_budget: 'Account → Team → User spend limits with soft alerts and optional hard caps.',
  zdr: 'Zero Data Retention — meter counts, model IDs, and tool types only; never prompts or code.',
  margin_aware_routing: 'Route routine work to high-margin models once a seat hits its COGS envelope.',
  mix_match_seats: 'Combine Enterprise Pro ($40) and Enterprise Max ($325) on one subscription.',
  share_of_wallet: 'Your MRR ÷ total category AI spend vs primary competitors.',
  cross_sell: 'Domain consolidation, surface attach, upgrades, and API attach opportunities.',
  cohorts: 'Power-user profitability: healthy (≥70% GM), compressed (40–70%), margin-inverted (<40%).',
  sales_opportunities: 'PLG→Enterprise, surface attach, upgrades, and volume growth under 50% SoW.',
  overage: 'Usage past the included pool at published or proposed overage rates.',
  experiment_lab: 'A/B test quota envelopes, overage pricing, and routing thresholds with live GM.',
  billing_traceability: 'Every invoice line links to events, contract version, and COGS snapshot.',
  dash_cross_sell_tile: 'Accounts missing a surface or ready for Enterprise consolidation.',
  dash_volume_growth_tile: 'Accounts under 50% share of wallet vs primary competitors.',
  dash_high_growth_tile: 'Accounts with ≥25% quarter-over-quarter MRR growth.',
  tool_meters: 'Editable list price and COGS for billable meters with live gross margin.',
} as const;

export type AiAppsGlossaryKey = keyof typeof AI_APPS_GLOSSARY;

const PERPLEXITY_OVERRIDES: Partial<Record<AiAppsGlossaryKey, string>> = {
  blended_gm: 'Blended gross margin across seats, agent credits, and Sonar/Agent API meters. Target ≥70%.',
  pool_utilization: 'Credits consumed ÷ credit pool capacity. Target 70–90%.',
  service_tier: 'Perplexity Agent API tiers: flex 0.5x, standard 1x, priority 2x.',
  hierarchical_budget: 'Account → Team → User credit budgets with soft alerts and optional hard caps.',
  share_of_wallet: 'Your MRR ÷ total AI search/answer spend vs ChatGPT and peers.',
  cross_sell: 'Domain consolidation, Max upgrades, Comet attach, and Agent/Search API attach.',
  sales_opportunities: 'PLG→Enterprise, Max upgrades, API attach, and volume growth under 50% SoW.',
  overage: 'Usage past included credits at $1 per 100 credits (Pro/Max/Ent).',
  dash_volume_growth_tile: 'Accounts under 50% share of wallet vs ChatGPT and other AI search tools.',
  tool_meters: 'Editable list & COGS for web_search, sandbox blocks, Search/Context APIs.',
};

const COGNITION_OVERRIDES: Partial<Record<AiAppsGlossaryKey, string>> = {
  blended_gm: 'Blended gross margin across Windsurf seats, Devin ACUs, and Review meters. Target ≥70%.',
  pool_utilization: 'ACUs consumed ÷ ACU pool capacity. Target 70–90%.',
  hierarchical_budget:
    'Account → Team → User ACU budgets, plus repository billing rules for Devin Review.',
  share_of_wallet: 'Your MRR ÷ total coding-AI spend vs Cursor, GitHub Copilot, and Claude Code.',
  cross_sell: 'IDE→Devin Cloud attach, Review attach, Max upgrades, and Teams hybrid packaging.',
  sales_opportunities: 'IDE→Cloud, Review attach, Max upgrades, and volume growth under 50% SoW.',
  overage: 'Usage past included ACUs at ~$2 per ACU (proposed hybrid / Enterprise).',
  dash_volume_growth_tile:
    'Accounts under 50% share of wallet vs Cursor, GitHub Copilot, and Claude Code.',
  tool_meters: 'Editable list & COGS for ACUs and Devin Review triggers.',
  mix_match_seats: 'Combine Windsurf Teams seats with pooled Devin ACUs on one hybrid quote.',
};

export function getAiAppsTip(key: AiAppsGlossaryKey, company?: CompanyId): string {
  if (company === 'perplexity') {
    return PERPLEXITY_OVERRIDES[key] ?? AI_APPS_GLOSSARY[key];
  }
  if (company === 'cognition') {
    return COGNITION_OVERRIDES[key] ?? AI_APPS_GLOSSARY[key];
  }
  return AI_APPS_GLOSSARY[key];
}

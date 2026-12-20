/** Hover glossary for Nebius hyperscaler demo metrics and fields. */

export const NEBIUS_GLOSSARY = {
  spot_interval:
    '15-minute dynamic preemptible price per GPU platform and region. Rated at the interval in force; floors apply, and prices can rise above on-demand.',
  capacity_reservation:
    'Capacity block group of N GPUs × platform × region × interval, linked to a contract. VMs fall back to PAYG when the block is exhausted.',
  unified_commit:
    'Dollar commit that draws down across reserved GPUs, on-demand burst, spot burst, storage, and Token Factory at contract rates.',
  token_factory:
    'Per-token open-model inference (formerly AI Studio). Starter uses shared endpoints; Enterprise adds dedicated endpoints and a token commit.',
  prepayment_coverage:
    'Prepaid share of contract value versus associated capex. Q3 2026 Nebius deals covered over 100% of capex.',
  reservation_utilization:
    'GPU-hours consumed inside a reservation ÷ reserved GPU-hours. Target ≥85% on committed customers.',
  stranded_capacity:
    'Unsold GPUs in a region/platform plus idle reserved hours that could be lent to spot, subject to recall.',
  margin_floor:
    'Hyperscaler GPU deals route to Deal Desk when projected gross margin falls below 40%.',
  share_of_wallet:
    'Nebius MRR ÷ estimated GPU-cloud spend vs CoreWeave, Lambda, and other GPU clouds. Flag under 50%.',
  cross_sell:
    'GPU customers missing Shared Filesystem/WEKA or Token Factory; Token Factory Starter accounts ready for dedicated endpoints.',
  commit_ladder:
    'Proposed discounts vs on-demand: 12 months 20%, 36 months 30%, 60 months 35%. Short-term 3–6 month clusters price at a premium.',
  burst:
    'Usage above the reservation. On-demand burst draws at list less 10%; spot burst draws at the realized spot price.',
  on_demand:
    'Published PAYG $/GPU-hr billed per second: H100 $4.50, H200 $5.40, B200 $8.50, B300 $9.50.',
  shared_filesystem:
    'Nebius Shared Filesystem at $0.08/GiB-month; WEKA at $0.10/GiB-month. Eligible for commit discounts today.',
  idle_reserved:
    'Reserved GPU-hours the customer pays for but does not consume. Shown in the quote because break-even utilization is ~70%.',
  nrr: 'Net revenue retention from commit expansions, generation swaps, and Token Factory / storage attach.',
  high_growth: 'Accounts growing ≥25% quarter over quarter above a revenue floor.',
  sales_opportunities:
    'Cross-sell, share-of-wallet volume growth, and high revenue growth plays for Nebius AEs.',
  dash_cross_sell_tile: 'Accounts missing storage, Token Factory, or a reserved commit.',
  dash_volume_growth_tile: 'Accounts under 50% share of wallet vs CoreWeave, Lambda, and other GPU clouds.',
  dash_high_growth_tile: 'Accounts with ≥25% quarter-over-quarter MRR growth.',
  cogs: 'Illustrative cost per GPU-hour by platform and region, plus storage and Token Factory cost ratios.',
  billing_traceability:
    'Every invoice line traces to GPU-seconds, spot intervals, reservation intervals, storage GiB, or tokens, with a COGS snapshot.',
  effective_rate: 'Unified commit monthly total ÷ GPU-hours actually used (reserved used + burst).',
} as const;

export type NebiusGlossaryKey = keyof typeof NEBIUS_GLOSSARY;

export function getNebiusTip(key: NebiusGlossaryKey): string {
  return NEBIUS_GLOSSARY[key];
}

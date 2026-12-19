/**
 * AI value-chain public list averages for the landing diagram.
 * Source of truth: checked Dec 18, 2026 (unweighted means across named providers).
 */

export const VALUE_CHAIN_CHECKED = '2026-12-18';

export const VALUE_CHAIN_BREAKDOWN_HREF =
  'https://cursor.com/canvas/store-be168d1e-995d-40a6-a818-dd09467e3cd1/c9041304-49bd-48f8-84ba-15fced2a72ce';

export type ValueChainProduct = {
  id: string;
  shortLabel: string;
  /** Formatted price for display; never invent — from avg or display string */
  priceLabel: string;
};

export type ValueChainLayer = {
  id: 'hyperscalers' | 'inference' | 'ai-applications';
  shortLabel: string;
  metric: string;
  headline: string;
  products: readonly ValueChainProduct[];
};

/** Compact diagram layers — short labels and averages only from the research JSON. */
export const VALUE_CHAIN_LAYERS: readonly ValueChainLayer[] = [
  {
    id: 'hyperscalers',
    shortLabel: 'HYPERSCALERS / NEOCLOUDS',
    metric: 'GPU-hour',
    headline: 'H100 ~$7.90/GPU-hr',
    products: [
      { id: 'h100-od', shortLabel: 'H100 on-demand', priceLabel: '$7.90' },
      { id: 'h200-od', shortLabel: 'H200 on-demand', priceLabel: '$8.53' },
      { id: 'b200-od', shortLabel: 'B200 on-demand', priceLabel: '$11.20' },
      { id: 'h100-spot', shortLabel: 'H100 spot', priceLabel: '$3.11' },
    ],
  },
  {
    id: 'inference',
    shortLabel: 'INFERENCE PLATFORMS',
    metric: '1M tokens',
    headline: '$0.30 / $1.20 per 1M',
    products: [
      { id: 'deepseek-flash-in', shortLabel: 'DeepSeek input', priceLabel: '$0.30' },
      { id: 'deepseek-flash-out', shortLabel: 'DeepSeek output', priceLabel: '$1.20' },
      { id: 'ded-h100', shortLabel: 'Dedicated H100', priceLabel: '$6.66' },
      { id: 'flag-in', shortLabel: 'Flagship $8 / $40', priceLabel: 'per 1M' },
    ],
  },
  {
    id: 'ai-applications',
    shortLabel: 'AI APPLICATIONS',
    metric: 'seat-month',
    headline: 'Entry plan ~$21/mo',
    products: [
      { id: 'pplx-pro', shortLabel: 'Perplexity Pro', priceLabel: '$17/mo' },
      { id: 'pplx-ent-pro', shortLabel: 'Ent Pro seat', priceLabel: '$40' },
      { id: 'chatgpt', shortLabel: 'ChatGPT Plus', priceLabel: '$20/mo' },
      { id: 'pplx-search', shortLabel: 'Search API /1K', priceLabel: '$5' },
    ],
  },
] as const;

/** Exact averages used in tests (from JSON avgPricePerUnit / summary). */
export const VALUE_CHAIN_TEST_ANCHORS = {
  h100Od: 7.898,
  h200Od: 8.531,
  b200Od: 11.203,
  h100Spot: 3.107,
  deepseekIn: 0.3,
  deepseekOut: 1.2,
  dedicatedH100: 6.663,
  entryPlan: 21.0,
  entPro: 40,
  searchApi: 5.0,
  pplxPro: 17,
  chatgptPlus: 20,
} as const;

import { unifiedCommitWorkedExample, type UnifiedCommitEconomics } from './pricing';

export type ProductId = 'nebius';

export interface ProductConfig {
  id: ProductId;
  name: string;
  shortName: string;
  tagline: string;
  basePath: string;
  prdHref: string;
  accent: 'lime';
  /** Share-of-wallet competitor framing */
  sowCompetitors: string;
  workedExample: () => UnifiedCommitEconomics;
  navLabel: string;
}

export const NEBIUS_PRODUCT: ProductConfig = {
  id: 'nebius',
  name: 'Nebius',
  shortName: 'NBX',
  tagline: 'GPU commits, Token Factory, and spot — one margin view.',
  basePath: '/nebius',
  prdHref: '/prds/hyperscalers',
  accent: 'lime',
  sowCompetitors: 'CoreWeave, Lambda, and other GPU clouds',
  workedExample: unifiedCommitWorkedExample,
  navLabel: 'Nebius',
};

export const NEBIUS_PAGES = [
  'dashboard',
  'price-book',
  'plans',
  'credits',
  'usage',
  'quotes',
  'billing',
  'insights',
] as const;

export type NebiusPage = (typeof NEBIUS_PAGES)[number];

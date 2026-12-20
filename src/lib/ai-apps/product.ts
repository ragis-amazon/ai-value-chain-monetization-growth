import type { CompanyId } from './types';
import {
  cognitionWorkedExample,
  COGNITION_ACU_OVERAGE,
  PERPLEXITY_CREDIT_OVERAGE_PER_100,
  perplexityWorkedExample,
  type HybridEconomics,
} from './pricing';

export type ProductId = CompanyId;

export interface ProductConfig {
  id: ProductId;
  name: string;
  shortName: string;
  tagline: string;
  basePath: string;
  prdHref: string;
  accent: 'teal' | 'violet';
  /** Share-of-wallet competitor framing */
  sowCompetitors: string;
  overageUnitLabel: string;
  overageUnitPrice: number;
  workedExample: () => HybridEconomics;
  navLabel: string;
}

export const PERPLEXITY_PRODUCT: ProductConfig = {
  id: 'perplexity',
  name: 'Perplexity',
  shortName: 'PPLX',
  tagline: 'Seats, agent credits, Sonar & Agent API — one margin view.',
  basePath: '/perplexity',
  prdHref: '/prds/ai-applications',
  accent: 'teal',
  sowCompetitors: 'ChatGPT and other AI search/answer tools',
  overageUnitLabel: '100-credit packs',
  overageUnitPrice: PERPLEXITY_CREDIT_OVERAGE_PER_100,
  workedExample: perplexityWorkedExample,
  navLabel: 'Perplexity',
};

export const COGNITION_PRODUCT: ProductConfig = {
  id: 'cognition',
  name: 'Cognition',
  shortName: 'DEVIN',
  tagline: 'Devin ACUs, Windsurf, Cloud & Review — one margin view.',
  basePath: '/cognition',
  prdHref: '/prds/ai-applications',
  accent: 'violet',
  sowCompetitors: 'Cursor, GitHub Copilot, and Claude Code',
  overageUnitLabel: 'ACUs',
  overageUnitPrice: COGNITION_ACU_OVERAGE,
  workedExample: cognitionWorkedExample,
  navLabel: 'Cognition',
};

export function productById(id: ProductId): ProductConfig {
  return id === 'perplexity' ? PERPLEXITY_PRODUCT : COGNITION_PRODUCT;
}

export const AI_APPS_PAGES = [
  'dashboard',
  'price-book',
  'plans',
  'credits',
  'sessions',
  'quotes',
  'billing',
  'insights',
] as const;

export type AiAppsPage = (typeof AI_APPS_PAGES)[number];

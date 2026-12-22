import type { CompanyId } from './types';
import { COMPANIES } from './data';

export const HYBRID_BASE_PATH = '/hybrid-transition';
export const HYBRID_PRD_HREF = '/prds/hybrid-transition';

export const HYBRID_PAGES = [
  'dashboard',
  'unit-cost',
  'packaging',
  'credits',
  'quotes',
  'billing',
  'migration',
] as const;

export type HybridPage = (typeof HYBRID_PAGES)[number];

export function companyHref(companyId: CompanyId, page: HybridPage = 'dashboard'): string {
  return `${HYBRID_BASE_PATH}/${page}?company=${companyId}`;
}

export function companyLabel(companyId: CompanyId): string {
  return COMPANIES.find((c) => c.id === companyId)?.name ?? companyId;
}

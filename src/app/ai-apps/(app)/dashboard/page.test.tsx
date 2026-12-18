import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { AI_APPS_NAV } from '@/components/ai-apps/sidebar';
import { TooltipProvider } from '@/components/ui/tooltip';

vi.mock('next/navigation', () => ({
  usePathname: () => '/ai-apps/dashboard',
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock('@/lib/ai-apps/store', () => ({
  useAiAppsStore: (sel?: (s: { company: string }) => unknown) => {
    const state = { company: 'perplexity' as const, setCompany: () => {} };
    return typeof sel === 'function' ? sel(state) : state;
  },
}));

import AiAppsDashboardPage from './page';

describe('AI Apps dashboard', () => {
  it('renders KPIs, Moneti, sales opportunities and product rollup', () => {
    const html = renderToStaticMarkup(
      <TooltipProvider>
        <AiAppsDashboardPage />
      </TooltipProvider>
    );
    expect(html).toContain('AI Applications Dashboard');
    expect(html).toContain('Moneti');
    expect(html).toContain('Sales Opportunities');
    expect(html).toContain('Blended Gross Margin');
    expect(html).toContain('Margin-Inverted Seats');
    expect(html).toContain('Revenue');
    expect(html).toContain('/ai-apps/insights?section=customer#sales-opportunities');
  });

  it('exposes all ai-apps nav routes', () => {
    expect(AI_APPS_NAV.map((n) => n.href)).toEqual([
      '/ai-apps/dashboard',
      '/ai-apps/price-book',
      '/ai-apps/plans',
      '/ai-apps/credits',
      '/ai-apps/sessions',
      '/ai-apps/quotes',
      '/ai-apps/billing',
      '/ai-apps/insights',
    ]);
  });
});

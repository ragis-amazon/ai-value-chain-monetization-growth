import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { ProductProvider } from '@/components/ai-apps/product-provider';
import { AiAppsDashboardScreen } from '@/components/ai-apps/screens/dashboard';
import { navHrefsFor } from '@/components/ai-apps/sidebar';
import { TooltipProvider } from '@/components/ui/tooltip';

vi.mock('next/navigation', () => ({
  usePathname: () => '/perplexity/dashboard',
}));

vi.mock('@/lib/ai-apps/store', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/ai-apps/store')>();
  const state = {
    company: 'perplexity' as const,
    toolMeters: [],
    modelCogs: [],
    quotes: [],
    activeQuoteId: '',
    overageSimRequest: 100,
    updateToolMeter: () => {},
    updateModelCogs: () => {},
    setQuoteStatus: () => {},
    updateQuoteSeats: () => {},
    getQuoteEconomics: () => ({
      seatMrr: 0,
      monthlyRevenue: 0,
      projectedCogs: 0,
      projectedGm: 0.7,
      belowFloor: false,
    }),
    setOverageSimRequest: () => {},
  };
  const useStore = (sel?: (s: typeof state) => unknown) => (sel ? sel(state) : state);
  return {
    ...actual,
    usePerplexityStore: useStore,
    useCognitionStore: useStore,
  };
});

describe('Perplexity dashboard', () => {
  it('renders Perplexity branding and sales opportunities link', () => {
    const html = renderToStaticMarkup(
      <TooltipProvider>
        <ProductProvider productId="perplexity">
          <AiAppsDashboardScreen />
        </ProductProvider>
      </TooltipProvider>
    );
    expect(html).toContain('Perplexity');
    expect(html).toContain('/perplexity/insights?section=customer#sales-opportunities');
    expect(html).not.toContain('Company workspace');
  });

  it('exposes all perplexity nav routes', () => {
    expect(navHrefsFor('/perplexity')).toEqual([
      '/perplexity/dashboard',
      '/perplexity/price-book',
      '/perplexity/plans',
      '/perplexity/credits',
      '/perplexity/sessions',
      '/perplexity/quotes',
      '/perplexity/billing',
      '/perplexity/insights',
    ]);
  });
});

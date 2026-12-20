import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { ProductProvider } from '@/components/ai-apps/product-provider';
import { AiAppsDashboardScreen } from '@/components/ai-apps/screens/dashboard';
import { navHrefsFor } from '@/components/ai-apps/sidebar';
import { TooltipProvider } from '@/components/ui/tooltip';

vi.mock('next/navigation', () => ({
  usePathname: () => '/cognition/dashboard',
}));

vi.mock('@/lib/ai-apps/store', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/ai-apps/store')>();
  const state = {
    company: 'cognition' as const,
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

describe('Cognition dashboard', () => {
  it('renders Cognition branding and sales opportunities link', () => {
    const html = renderToStaticMarkup(
      <TooltipProvider>
        <ProductProvider productId="cognition">
          <AiAppsDashboardScreen />
        </ProductProvider>
      </TooltipProvider>
    );
    expect(html).toContain('Cognition');
    expect(html).toContain('/cognition/insights?section=customer#sales-opportunities');
    expect(html).toContain('Cursor');
  });

  it('exposes all cognition nav routes', () => {
    expect(navHrefsFor('/cognition')).toEqual([
      '/cognition/dashboard',
      '/cognition/price-book',
      '/cognition/plans',
      '/cognition/credits',
      '/cognition/sessions',
      '/cognition/quotes',
      '/cognition/billing',
      '/cognition/insights',
    ]);
  });
});

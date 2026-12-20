import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { AiAppsSidebar, navHrefsFor } from '@/components/ai-apps/sidebar';
import { ProductProvider } from '@/components/ai-apps/product-provider';

vi.mock('next/navigation', () => ({
  usePathname: () => '/perplexity/dashboard',
}));

describe('AiAppsSidebar', () => {
  it('brands Perplexity alone (no company switcher)', () => {
    const html = renderToStaticMarkup(
      <ProductProvider productId="perplexity">
        <AiAppsSidebar />
      </ProductProvider>
    );
    expect(html).toContain('Perplexity');
    expect(html).not.toContain('Perplexity + Cognition');
    expect(html).not.toContain('Company workspace');
    expect(html).toContain('href="/"');
    expect(html).toContain('href="/prds/ai-applications"');
    expect(html).toContain('href="/perplexity/dashboard"');
  });

  it('brands Cognition alone with cognition routes', () => {
    const html = renderToStaticMarkup(
      <ProductProvider productId="cognition">
        <AiAppsSidebar />
      </ProductProvider>
    );
    expect(html).toContain('Cognition');
    expect(html).toContain('href="/cognition/dashboard"');
    expect(html).not.toContain('href="/perplexity/dashboard"');
  });

  it('exposes eight nav hrefs per product', () => {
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

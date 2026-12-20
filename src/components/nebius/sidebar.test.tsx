import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { NebiusSidebar, navHrefsForNebius } from '@/components/nebius/sidebar';

vi.mock('next/navigation', () => ({
  usePathname: () => '/nebius/dashboard',
}));

describe('NebiusSidebar', () => {
  it('brands Nebius with lime nav and PRD link', () => {
    const html = renderToStaticMarkup(<NebiusSidebar />);
    expect(html).toContain('Nebius');
    expect(html).toContain('href="/nebius/dashboard"');
    expect(html).toContain('href="/prds/hyperscalers"');
    expect(html).toContain('href="/"');
    expect(html).not.toContain('Perplexity');
    expect(html).not.toContain('Cognition');
    expect(html).not.toContain('Baseten');
  });

  it('exposes eight Nebius routes', () => {
    expect(navHrefsForNebius()).toEqual([
      '/nebius/dashboard',
      '/nebius/price-book',
      '/nebius/plans',
      '/nebius/credits',
      '/nebius/usage',
      '/nebius/quotes',
      '/nebius/billing',
      '/nebius/insights',
    ]);
  });
});

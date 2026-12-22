import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { HybridSidebar, HYBRID_NAV, navHrefsForHybrid } from './sidebar';

vi.mock('next/navigation', () => ({
  usePathname: () => '/hybrid-transition/dashboard',
  useSearchParams: () => new URLSearchParams('company=atlassian'),
  useRouter: () => ({ replace: vi.fn() }),
}));

describe('Hybrid transition sidebar', () => {
  it('renders brand, company switcher, PRD link, and all nav hrefs', () => {
    const html = renderToStaticMarkup(<HybridSidebar />);
    expect(html).toContain('Hybrid Transition');
    expect(html).toContain('Atlassian');
    expect(html).toContain('ServiceNow');
    expect(html).toContain('Asana');
    expect(html).toContain('href="/prds/hybrid-transition"');
    expect(html).toContain('Back to Ragi');
    for (const href of navHrefsForHybrid()) {
      expect(html).toContain(`href="${href}?company=atlassian"`);
    }
    expect(HYBRID_NAV).toHaveLength(7);
  });
});

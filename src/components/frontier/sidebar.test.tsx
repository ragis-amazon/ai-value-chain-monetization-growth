import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';

vi.mock('next/navigation', () => ({
  usePathname: () => '/frontier/dashboard',
}));

import { FrontierSidebar, FRONTIER_NAV } from './sidebar';

describe('FrontierSidebar', () => {
  it('brands SpaceXAI + GrokBot and links back to garage and PRD', () => {
    const html = renderToStaticMarkup(<FrontierSidebar />);
    expect(html).toContain('SpaceXAI + GrokBot');
    expect(html).toContain('One commit. Every Grok surface.');
    expect(html).toContain('href="/"');
    expect(html).toContain('Back to Ragi');
    expect(html).toContain('href="/prds/frontier-models"');
    for (const item of FRONTIER_NAV) {
      expect(html).toContain(`href="${item.href}"`);
    }
  });
});

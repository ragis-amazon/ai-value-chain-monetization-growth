import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';

vi.mock('next/navigation', () => ({
  usePathname: () => '/dashboard',
}));

import { NAVIGATION, Sidebar } from './sidebar';

describe('Sidebar mobile nav', () => {
  it('exposes all primary routes in NAVIGATION', () => {
    const hrefs = NAVIGATION.map((n) => n.href);
    expect(hrefs).toContain('/dashboard');
    expect(hrefs).toContain('/quotes');
    expect(hrefs).toContain('/pricing-admin');
    expect(hrefs).toContain('/onboarding');
  });

  it('hides desktop rail on small screens and shows a menu control', () => {
    const html = renderToStaticMarkup(<Sidebar />);
    expect(html).toContain('hidden');
    expect(html).toContain('lg:flex');
    expect(html).toContain('lg:hidden');
    expect(html).toContain('aria-label="Open navigation menu"');
    expect(html).toContain('Dashboard');
    expect(html).toContain('Pricing &amp; Margin Manager');
  });

  it('keeps New Product Launch (GTM) on one line in a wider rail', () => {
    const html = renderToStaticMarkup(<Sidebar />);
    expect(html).toContain('New Product Launch (GTM)');
    expect(html).toContain('w-72');
    expect(html).toContain('whitespace-nowrap');
    expect(html).not.toContain('break-words');
  });
});


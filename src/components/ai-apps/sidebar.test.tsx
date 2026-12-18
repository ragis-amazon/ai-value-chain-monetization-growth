import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';

vi.mock('next/navigation', () => ({
  usePathname: () => '/ai-apps/dashboard',
}));

vi.mock('@/lib/ai-apps/store', () => ({
  useAiAppsStore: () => ({ company: 'perplexity', setCompany: () => {} }),
}));

import { AiAppsSidebar, AI_APPS_NAV } from './sidebar';

describe('AiAppsSidebar', () => {
  it('brands Perplexity + Cognition and links garage + PRD', () => {
    const html = renderToStaticMarkup(<AiAppsSidebar />);
    expect(html).toContain('Perplexity + Cognition');
    expect(html).toContain('href="/"');
    expect(html).toContain('Back to Ragi');
    expect(html).toContain('href="/prds/ai-applications"');
    for (const item of AI_APPS_NAV) {
      expect(html).toContain(`href="${item.href}"`);
    }
  });
});

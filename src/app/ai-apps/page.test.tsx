import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import AiAppsChooserPage from './page';
import { AI_APPS_PAGES } from '@/lib/ai-apps/product';

describe('AI Apps chooser and legacy redirects', () => {
  it('renders a chooser linking both product demos', () => {
    const html = renderToStaticMarkup(<AiAppsChooserPage />);
    expect(html).toContain('Choose a live demo');
    expect(html).toContain('href="/perplexity/dashboard"');
    expect(html).toContain('href="/cognition/dashboard"');
    expect(html).toContain('Open Perplexity Demo');
    expect(html).toContain('Open Cognition Demo');
    expect(html).toContain('href="/prds/ai-applications"');
  });

  it('lists the eight legacy page slugs redirected in next.config to /perplexity/*', () => {
    expect([...AI_APPS_PAGES]).toEqual([
      'dashboard',
      'price-book',
      'plans',
      'credits',
      'sessions',
      'quotes',
      'billing',
      'insights',
    ]);
  });
});

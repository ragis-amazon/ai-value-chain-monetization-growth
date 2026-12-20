import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { NebiusDashboardScreen } from '@/components/nebius/screens/dashboard';
import { navHrefsForNebius } from '@/components/nebius/sidebar';
import { TooltipProvider } from '@/components/ui/tooltip';

vi.mock('next/navigation', () => ({
  usePathname: () => '/nebius/dashboard',
}));

describe('Nebius dashboard', () => {
  it('renders Nebius KPIs, Moneti, and sales opportunities link', () => {
    const html = renderToStaticMarkup(
      <TooltipProvider>
        <NebiusDashboardScreen />
      </TooltipProvider>
    );
    expect(html).toContain('Nebius');
    expect(html).toContain('Moneti');
    expect(html).toContain('/nebius/insights?section=customer#sales-opportunities');
    expect(html).toContain('Committed ARR');
    expect(html).not.toContain('Perplexity');
    expect(html).not.toContain('Baseten');
  });

  it('exposes all Nebius nav routes', () => {
    expect(navHrefsForNebius()).toHaveLength(8);
    expect(navHrefsForNebius()).toContain('/nebius/usage');
    expect(navHrefsForNebius()).toContain('/nebius/credits');
  });
});

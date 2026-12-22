import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { TooltipProvider } from '@/components/ui/tooltip';
import HybridDashboardPage from './page';
import { HYBRID_NAV } from '@/components/hybrid-transition/sidebar';

vi.mock('next/navigation', () => ({
  usePathname: () => '/hybrid-transition/dashboard',
  useSearchParams: () => new URLSearchParams('company=atlassian'),
  useRouter: () => ({ replace: vi.fn() }),
}));

describe('Hybrid transition dashboard', () => {
  it('renders overview, phase tracker, Moneti, and demo badge', () => {
    const html = renderToStaticMarkup(
      <TooltipProvider>
        <HybridDashboardPage />
      </TooltipProvider>
    );
    expect(html).toContain('Transition overview');
    expect(html).toContain('Demo data');
    expect(html).toContain('6-phase migration tracker');
    expect(html).toContain('Assessment');
    expect(html).toContain('Baseline');
    expect(html).toContain('Moneti');
    expect(html).toContain('Atlassian');
    expect(HYBRID_NAV.length).toBe(7);
  });
});

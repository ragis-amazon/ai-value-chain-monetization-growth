import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { FRONTIER_NAV } from '@/components/frontier/sidebar';

const { mockAccounts } = vi.hoisted(() => {
  // Minimal accounts shape for dashboard KPIs / pool burn-down
  const mockAccounts = [
    {
      id: 'acct-nova',
      name: 'Nova Robotics',
      surfaces: ['api', 'grok_build', 'grok_bot'],
      nrr: 124,
      poolUtilization: 0.72,
      wallets: [
        {
          kind: 'enterprise_pool',
          label: 'Enterprise pool',
          balanceCredits: 18_000_000,
          capacityCredits: 41_300_000,
        },
      ],
    },
    {
      id: 'acct-lumen',
      name: 'Lumen Health',
      surfaces: ['api', 'grok', 'grok_build', 'grok_bot', 'x'],
      nrr: 138,
      poolUtilization: 0.48,
      wallets: [
        {
          kind: 'enterprise_pool',
          label: 'Enterprise pool',
          balanceCredits: 42_000_000,
          capacityCredits: 120_000_000,
        },
      ],
    },
  ];
  return { mockAccounts };
});

vi.mock('next/navigation', () => ({
  usePathname: () => '/frontier/dashboard',
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock('@/lib/frontier/store', () => ({
  useFrontierStore: () => ({
    accounts: mockAccounts,
  }),
}));

import FrontierDashboardPage from './page';
import { TooltipProvider } from '@/components/ui/tooltip';

describe('Frontier dashboard', () => {
  it('renders KPIs, Moneti, sales opportunities and pool burn-down', () => {
    const html = renderToStaticMarkup(
      <TooltipProvider>
        <FrontierDashboardPage />
      </TooltipProvider>
    );
    expect(html).toContain('Frontier Revenue Dashboard');
    expect(html).toContain('Moneti');
    expect(html).toContain('Sales Opportunities');
    expect(html).toContain('Cross-sell across surfaces');
    expect(html).toContain('Net Revenue Retention');
    expect(html).toContain('Surfaces per Account');
    expect(html).toContain('Pool Utilization');
    expect(html).toContain('Unified Pool burn-down');
    expect(html).toContain('See more');
    expect(html).toContain('/frontier/insights?section=customer#sales-opportunities');
  });

  it('exposes all frontier nav routes', () => {
    const hrefs = FRONTIER_NAV.map((n) => n.href);
    expect(hrefs).toEqual([
      '/frontier/dashboard',
      '/frontier/price-book',
      '/frontier/plans',
      '/frontier/wallet',
      '/frontier/agent-runs',
      '/frontier/quotes',
      '/frontier/billing',
      '/frontier/insights',
    ]);
  });
});

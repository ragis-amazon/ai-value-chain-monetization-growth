import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { TooltipProvider } from '@/components/ui/tooltip';
import { ProductProvider } from '@/components/ai-apps/product-provider';
import { AiAppsSidebar } from '@/components/ai-apps/sidebar';
import { AiAppsBanner } from '@/components/ai-apps/banner';
import { AiAppsDashboardScreen } from '@/components/ai-apps/screens/dashboard';
import { AiAppsPriceBookScreen } from '@/components/ai-apps/screens/price-book';
import { AiAppsPlansScreen } from '@/components/ai-apps/screens/plans';
import { AiAppsCreditsScreen } from '@/components/ai-apps/screens/credits';
import { AiAppsSessionsScreen } from '@/components/ai-apps/screens/sessions';
import { AiAppsQuotesScreen } from '@/components/ai-apps/screens/quotes';
import { AiAppsBillingScreen } from '@/components/ai-apps/screens/billing';
import { AiAppsInsightsInner } from '@/components/ai-apps/screens/insights';
import type { ProductId } from '@/lib/ai-apps/product';
import { NebiusSidebar } from '@/components/nebius/sidebar';
import { NebiusBanner } from '@/components/nebius/banner';
import { NebiusDashboardScreen } from '@/components/nebius/screens/dashboard';
import { NebiusPriceBookScreen } from '@/components/nebius/screens/price-book';
import { NebiusPlansScreen } from '@/components/nebius/screens/plans';
import { NebiusCreditsScreen } from '@/components/nebius/screens/credits';
import { NebiusUsageScreen } from '@/components/nebius/screens/usage';
import { NebiusQuotesScreen } from '@/components/nebius/screens/quotes';
import { NebiusBillingScreen } from '@/components/nebius/screens/billing';
import { AiNebiusInsightsInner } from '@/components/nebius/screens/insights';

let mockSection = 'product';
let mockPath = '/nebius/dashboard';

vi.mock('next/navigation', () => ({
  usePathname: () => mockPath,
  useSearchParams: () => new URLSearchParams(`section=${mockSection}`),
}));

const CROSS_APP_FORBIDDEN_ON_NEBIUS = [
  /\bPerplexity\b/,
  /\bCognition\b/,
  /\bBaseten\b/,
  /\bSpaceXAI\b/,
  /\bDevin\b/,
  /\bComet\b/,
  /\bSonar\b/,
  /\bWindsurf\b/,
  /\bACUs?\b/i,
];

const NEBIUS_FORBIDDEN_ON_AI_APPS = [/\bNebius\b/, /\bToken Factory\b/, /\bCoreWeave\b/];

function assertNoMatches(html: string, patterns: RegExp[], label: string) {
  for (const pattern of patterns) {
    const match = html.match(pattern);
    expect(match, `${label} leaked term matching ${pattern}: ${match?.[0] ?? ''}`).toBeNull();
  }
}

function renderNebius(): string {
  mockPath = '/nebius/dashboard';
  mockSection = 'product';
  const a = renderToStaticMarkup(
    <TooltipProvider>
      <NebiusSidebar />
      <NebiusBanner />
      <NebiusDashboardScreen />
      <NebiusPriceBookScreen />
      <NebiusPlansScreen />
      <NebiusCreditsScreen />
      <NebiusUsageScreen />
      <NebiusQuotesScreen />
      <NebiusBillingScreen />
      <AiNebiusInsightsInner />
    </TooltipProvider>
  );
  mockSection = 'customer';
  const b = renderToStaticMarkup(
    <TooltipProvider>
      <AiNebiusInsightsInner />
    </TooltipProvider>
  );
  return a + b;
}

function renderAiApps(productId: ProductId): string {
  mockPath = `/${productId}/dashboard`;
  mockSection = 'product';
  const shell = (
    <TooltipProvider>
      <ProductProvider productId={productId}>
        <AiAppsSidebar />
        <AiAppsBanner />
        <AiAppsDashboardScreen />
        <AiAppsPriceBookScreen />
        <AiAppsPlansScreen />
        <AiAppsCreditsScreen />
        <AiAppsSessionsScreen />
        <AiAppsQuotesScreen />
        <AiAppsBillingScreen />
        <AiAppsInsightsInner />
      </ProductProvider>
    </TooltipProvider>
  );
  const a = renderToStaticMarkup(shell);
  mockSection = 'customer';
  const b = renderToStaticMarkup(shell);
  return a + b;
}

describe('Nebius terminology isolation', () => {
  it('keeps other-demo terms off Nebius rendered pages', () => {
    const html = renderNebius();
    expect(html).toContain('Nebius');
    expect(html).toContain('Token Factory');
    expect(html).toContain('/nebius/');
    assertNoMatches(html, CROSS_APP_FORBIDDEN_ON_NEBIUS, 'Nebius');
  });

  it('keeps Nebius terms off Perplexity and Cognition demos', () => {
    assertNoMatches(renderAiApps('perplexity'), NEBIUS_FORBIDDEN_ON_AI_APPS, 'Perplexity');
    assertNoMatches(renderAiApps('cognition'), NEBIUS_FORBIDDEN_ON_AI_APPS, 'Cognition');
  });
});

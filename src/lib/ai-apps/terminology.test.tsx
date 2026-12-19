import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { ProductProvider } from '@/components/ai-apps/product-provider';
import { TooltipProvider } from '@/components/ui/tooltip';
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

let mockSection = 'product';

vi.mock('next/navigation', () => ({
  usePathname: () => '/perplexity/dashboard',
  useSearchParams: () => new URLSearchParams(`section=${mockSection}`),
}));

const PERPLEXITY_FORBIDDEN = [/\bDevin\b/, /\bACUs?\b/i, /\bWindsurf\b/, /\bNebius\b/];
const COGNITION_FORBIDDEN = [/\bSonar\b/, /\bComet\b/, /\bPerplexity\b/, /\bNebius\b/];

function renderShell(productId: ProductId): string {
  return renderToStaticMarkup(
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
}

function renderProduct(productId: ProductId): string {
  mockSection = 'product';
  const productHtml = renderShell(productId);
  mockSection = 'customer';
  const customerHtml = renderShell(productId);
  return productHtml + customerHtml;
}

function assertNoMatches(html: string, patterns: RegExp[], label: string) {
  for (const pattern of patterns) {
    const match = html.match(pattern);
    expect(match, `${label} leaked term matching ${pattern}: ${match?.[0] ?? ''}`).toBeNull();
  }
}

describe('company-scoped terminology', () => {
  it('keeps Cognition-only terms off Perplexity rendered pages', () => {
    const html = renderProduct('perplexity');
    expect(html).toContain('Tokens, search/tool calls, Comet agent actions');
    expect(html).not.toContain('Tokens, tools, sandbox blocks, ACUs');
    assertNoMatches(html, PERPLEXITY_FORBIDDEN, 'Perplexity');
  });

  it('keeps Perplexity-only terms off Cognition rendered pages', () => {
    const html = renderProduct('cognition');
    expect(html).toContain('Tokens, ACUs, Devin Review runs');
    assertNoMatches(html, COGNITION_FORBIDDEN, 'Cognition');
  });
});

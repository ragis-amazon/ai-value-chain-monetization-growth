import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import Home from './page';

describe("Ragi's Garage landing page", () => {
  it('renders welcome copy and five value-chain tools', () => {
    const html = renderToStaticMarkup(<Home />);
    expect(html).toContain('Welcome to Ragi');
    expect(html).toContain('world');
    expect(html).toContain('AI Value Chain');
    expect(html).toContain('GTM');
    expect(html).toContain('billing');
    expect(html).toContain('One product');
    expect(html).toContain('Monetization for Hyperscalers');
    expect(html).toContain('Monetization for Inference Platforms');
    expect(html).toContain('Monetization for Frontier Models');
    expect(html).toContain('Monetization for AI Applications');
    expect(html).toContain('Monetization for Personal Assistants (B2B and B2C)');
    expect(html).toContain('ragis-garage.dev');
  });

  it('links only Inference Platforms to the dashboard as Live', () => {
    const html = renderToStaticMarkup(<Home />);
    expect(html).toContain('href="/dashboard"');
    expect(html).toContain('[LIVE]');
    expect(html).toContain('[UNDER CONSTRUCTION]');
    // Under-construction tools are not links to dashboard (dashboard may appear in PRD row CTA text)
    const dashboardLinks = html.split('href="/dashboard"').length - 1;
    expect(dashboardLinks).toBe(1);
  });

  it('links each vertical to its PRD under the row', () => {
    const html = renderToStaticMarkup(<Home />);
    expect(html).toContain('href="/prds/hyperscalers"');
    expect(html).toContain('[PRD] Nebius — Hyperscaler Monetization');
    expect(html).toContain('href="/prds/inference"');
    expect(html).toContain('[PRD] Baseten — Inference Platform Monetization');
    expect(html).toContain('href="/prds/frontier-models"');
    expect(html).toContain('[PRD] SpaceXAI + GrokBot — Frontier Models Monetization');
    expect(html).toContain('href="/prds/ai-applications"');
    expect(html).toContain('[PRD] Perplexity &amp; Cognition — AI Applications Monetization');
    expect(html).toContain('href="/prds/personal-assistants"');
    expect(html).toContain('[PRD] Instinct &amp; Muse — Personal Assistants Monetization');
  });
});

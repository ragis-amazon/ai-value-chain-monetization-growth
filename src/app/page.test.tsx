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
    expect(html).toContain('Ragi');
    expect(html).toContain('Garage');
  });

  it('uses SpaceX-careers list styling cues without Matrix theme', () => {
    const html = renderToStaticMarkup(<Home />);
    expect(html).toContain('landing-sx');
    expect(html).toContain('AI Value Chain');
    expect(html).not.toContain('matrix-landing');
    expect(html).not.toContain('MatrixRain');
    expect(html).not.toContain('#00ff41');
    expect(html).toContain('© 2026 Ragi');
  });

  it('links Nebius, Inference, Frontier, Perplexity, and Cognition demos as Live', () => {
    const html = renderToStaticMarkup(<Home />);
    expect(html).toContain('href="/nebius/dashboard"');
    expect(html).toContain('href="/dashboard"');
    expect(html).toContain('href="/frontier/dashboard"');
    expect(html).toContain('href="/perplexity/dashboard"');
    expect(html).toContain('href="/cognition/dashboard"');
    expect(html).not.toContain('href="/ai-apps/dashboard"');
    expect(html).toContain('LIVE');
    expect(html).toContain('UNDER CONSTRUCTION');
    expect(html).not.toContain('[LIVE]');
    expect(html).not.toContain('[UNDER CONSTRUCTION]');
    // Nebius + Inference + Frontier + Perplexity + Cognition = 5 LIVE labels
    const liveLabels = html.split('>LIVE<').length - 1;
    expect(liveLabels).toBe(5);
    const wipLabels = html.split('>UNDER CONSTRUCTION<').length - 1;
    expect(wipLabels).toBe(1);
  });

  it('shows Nebius as a LIVE sub-row under Hyperscalers', () => {
    const html = renderToStaticMarkup(<Home />);
    expect(html).toContain('>Nebius<');
    expect(html).toContain('sx-sublist');
    expect(html).toContain('sx-subrow');
  });

  it('shows Perplexity and Cognition as separate LIVE sub-rows under AI Applications', () => {
    const html = renderToStaticMarkup(<Home />);
    expect(html).toContain('>Perplexity<');
    expect(html).toContain('>Cognition<');
  });

  it('links each vertical to its PRD under the row', () => {
    const html = renderToStaticMarkup(<Home />);
    expect(html).toContain('href="/prds/hyperscalers"');
    expect(html).toContain('Nebius — Hyperscaler Monetization');
    expect(html).toContain('href="/prds/inference"');
    expect(html).toContain('Baseten — Inference Platform Monetization');
    expect(html).toContain('href="/prds/frontier-models"');
    expect(html).toContain('SpaceXAI + GrokBot — Frontier Models Monetization');
    expect(html).toContain('href="/prds/ai-applications"');
    expect(html).toContain('Perplexity &amp; Cognition — AI Applications Monetization');
    expect(html).toContain('href="/prds/personal-assistants"');
    expect(html).toContain('Instinct &amp; Muse — Personal Assistants Monetization');
  });

  it('exposes top nav and footer routes', () => {
    const html = renderToStaticMarkup(<Home />);
    expect(html).toContain('Inference Platforms');
    expect(html).toContain('Frontier Models');
    expect(html).toContain('href="/docs"');
    expect(html).toContain('Open Live Demo');
  });

  it('renders the AI value chain diagram with three layers and list prices', () => {
    const html = renderToStaticMarkup(<Home />);
    expect(html).toContain('HYPERSCALERS / NEOCLOUDS');
    expect(html).toContain('INFERENCE PLATFORMS');
    expect(html).toContain('AI APPLICATIONS');
    expect(html).toContain('GPU-hour');
    expect(html).toContain('1M tokens');
    expect(html).toContain('seat-month');
    expect(html).toContain('H100 ~$7.90/GPU-hr');
    expect(html).toContain('H100 on-demand');
    expect(html).toContain('$7.90');
    expect(html).toContain('H200 on-demand');
    expect(html).toContain('$8.53');
    expect(html).toContain('B200 on-demand');
    expect(html).toContain('$11.20');
    expect(html).toContain('H100 spot');
    expect(html).toContain('$3.11');
    expect(html).toContain('DeepSeek input');
    expect(html).toContain('$0.30');
    expect(html).toContain('DeepSeek output');
    expect(html).toContain('$1.20');
    expect(html).toContain('Dedicated H100');
    expect(html).toContain('$6.66');
    expect(html).toContain('Entry plan ~$21/mo');
    expect(html).toContain('Perplexity Pro');
    expect(html).toContain('$17/mo');
    expect(html).toContain('Ent Pro seat');
    expect(html).toContain('$40');
    expect(html).toContain('Search API /1K');
    expect(html).toContain('$5');
    expect(html).toContain('Avg. public list prices, checked Dec 18, 2026');
    expect(html).toContain('Full breakdown');
    expect(html).toContain(
      'href="https://cursor.com/canvas/store-be168d1e-995d-40a6-a818-dd09467e3cd1/c9041304-49bd-48f8-84ba-15fced2a72ce"'
    );
  });
});


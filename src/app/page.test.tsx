import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import Home from './page';

describe("Ragi's Garage landing page", () => {
  it('renders welcome copy and six monetization tool rows', () => {
    const html = renderToStaticMarkup(<Home />);
    expect(html).toContain('Welcome to Ragi');
    expect(html).toContain('Price it. Sell it. Meter it. Grow it.');
    expect(html).toContain('The monetization and growth engine for AI builders, from GPU to app.');
    expect(html).toContain('How companies monetize across AI value chain');
    expect(html).toContain(
      'What each layer sells, the unit it charges for, and the average public list price per'
    );
    expect(html).toContain('Deep dive into the Pricing, Monetization and GTM Tool');
    expect(html).toContain('A PRD and a working demo for each layer of the value chain.');
    expect(html).toContain('7 modules');
    expect(html).toContain('Monetization for Hyperscalers');
    expect(html).toContain('Monetization for Inference Platforms');
    expect(html).toContain('Monetization for Frontier Models');
    expect(html).toContain('Monetization for AI Applications');
    expect(html).toContain('Monetization for Personal Assistants (B2B and B2C)');
    expect(html).toContain('Monetization for Physical AI');
    expect(html).toContain('Monetization for Incumbent SaaS → Hybrid Pricing');
    expect(html).toContain('Atlassian Demo');
    expect(html).toContain('ServiceNow Demo');
    expect(html).toContain('Asana Demo');
    expect(html).toContain('href="/hybrid-transition/dashboard?company=atlassian"');
    expect(html).toContain('href="/prds/hybrid-transition"');
    expect(html).toContain('ragis-garage.dev');
    expect(html).toContain('Ragi');
    expect(html).toContain('Garage');
  });

  it('uses SpaceX-careers list styling cues without Matrix theme', () => {
    const html = renderToStaticMarkup(<Home />);
    expect(html).toContain('landing-sx');
    expect(html).toContain('How companies monetize across AI value chain');
    expect(html).toContain('sx-section-break');
    expect(html).not.toContain('matrix-landing');
    expect(html).not.toContain('MatrixRain');
    expect(html).not.toContain('#00ff41');
    expect(html).toContain('© 2026 Ragi');
  });

  it('marks the two section headlines for bright D-DIN titles and dim meta', () => {
    const html = renderToStaticMarkup(<Home />);
    expect(html).toContain('sx-section-title');
    expect(html).toContain('sx-section-title-long');
    expect(html).toContain('sx-section-sub');
    expect(html).toContain('sx-section-meta');
    expect(html).toContain('7 modules');
    expect(html).toMatch(
      /<(span)[^>]*id="sx-chain-heading"[^>]*class="[^"]*sx-section-title[^"]*"[^>]*>\s*How companies monetize across AI value chain/
    );
    expect(html).toMatch(
      /<(span)[^>]*id="sx-tools-heading"[^>]*class="[^"]*sx-section-title[^"]*"[^>]*>\s*Deep dive into the Pricing, Monetization and GTM Tool/
    );
    expect(html).toMatch(/class="[^"]*sx-section-meta[^"]*"[^>]*>\s*7 modules/);
    expect(html.match(/sx-section-sub/g)?.length).toBeGreaterThanOrEqual(2);
  });

  it('exposes prominent PRD and demo action pills', () => {
    const html = renderToStaticMarkup(<Home />);
    expect(html).toContain('sx-pill');
    expect(html).toContain('href="/prds/hyperscalers"');
    expect(html).toContain('href="/prds/inference"');
    expect(html).toContain('href="/prds/frontier-models"');
    expect(html).toContain('href="/prds/ai-applications"');
    expect(html).toContain('href="/prds/personal-assistants"');
    expect(html).toContain('href="/nebius/dashboard"');
    expect(html).toContain('href="/dashboard"');
    expect(html).toContain('href="/frontier/dashboard"');
    expect(html).toContain('href="/perplexity/dashboard"');
    expect(html).toContain('href="/cognition/dashboard"');
    expect(html).not.toContain('href="/ai-apps/dashboard"');
    expect(html).toContain('Nebius Demo');
    expect(html).toContain('Baseten Demo');
    expect(html).toContain('SpaceXAI + GrokBot Demo');
    expect(html).toContain('Perplexity Demo');
    expect(html).toContain('Cognition Demo');
    expect(html).toContain('>PRD<');
    expect(html).toContain('Under Construction');
    expect(html).not.toContain('PRD ·');
    expect(html).not.toContain('>LIVE<');
    expect(html).not.toContain('[LIVE]');
    expect(html).not.toContain('[UNDER CONSTRUCTION]');
  });

  it('keeps personal-assistants demo inactive while PRD stays linked', () => {
    const html = renderToStaticMarkup(<Home />);
    expect(html).toContain('sx-pill-dim');
    expect(html).toContain('Under Construction');
    const agentsBlock = html.split('Personal Assistants')[1]?.split('Physical AI')[0] ?? '';
    expect(agentsBlock).toContain('href="/prds/personal-assistants"');
    expect(agentsBlock).toContain('sx-pill-dim');
  });

  it('shows Physical AI with dim PRD and demo pills and no links', () => {
    const html = renderToStaticMarkup(<Home />);
    expect(html).toContain('Monetization for Physical AI');
    const physicalIdx = html.indexOf('Monetization for Physical AI');
    const rowStart = html.lastIndexOf('sx-row-disabled', physicalIdx);
    expect(rowStart).toBeGreaterThan(-1);
    const nextRow = html.indexOf('data-row="hybrid-transition"', physicalIdx);
    const physicalRow = html.slice(rowStart, nextRow === -1 ? physicalIdx + 400 : nextRow);
    const dimCount = physicalRow.split('sx-pill-dim').length - 1;
    expect(dimCount).toBe(2);
    expect(physicalRow).not.toContain('href="/prds/');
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
    expect(html).toContain('href="/value-chain"');
    expect(html).not.toContain('cursor.com/canvas');
  });

  it('exposes Value Chain in the primary nav', () => {
    const html = renderToStaticMarkup(<Home />);
    expect(html).toContain('>Value Chain<');
    expect(html).toContain('href="/value-chain"');
  });
});


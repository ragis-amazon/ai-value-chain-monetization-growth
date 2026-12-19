import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import ValueChainPage from './page';

describe('AI value chain breakdown page', () => {
  it('renders all three layers and known public list prices', () => {
    const html = renderToStaticMarkup(<ValueChainPage />);
    expect(html).toContain('Hyperscalers &amp; Neoclouds');
    expect(html).toContain('Inference Platforms');
    expect(html).toContain('AI Applications');
    expect(html).toContain('HYPERSCALERS / NEOCLOUDS');
    expect(html).toContain('INFERENCE PLATFORMS');
    expect(html).toContain('AI APPLICATIONS');
    expect(html).toContain('NVIDIA H100 on-demand');
    expect(html).toContain('$7.898');
    expect(html).toContain('DeepSeek V4.1 Flash, input');
    expect(html).toContain('$0.3');
    expect(html).toContain('Perplexity Pro');
    expect(html).toContain('$17');
    expect(html).toContain('not public');
    expect(html).toContain('not listed');
    expect(html).toContain('Estimate');
    expect(html).toContain('Not estimated');
    expect(html).toContain('Tokens to seats');
    expect(html).toContain('Sonar Chat Completions support ended Sep 27, 2026');
    expect(html).toContain('Devin ACU');
    expect(html).toContain('href="/"');
    expect(html).toContain('Back to Ragi');
  });

  it('links product sources in a new tab', () => {
    const html = renderToStaticMarkup(<ValueChainPage />);
    expect(html).toContain('href="https://nebius.com/prices"');
    expect(html).toContain('target="_blank"');
    expect(html).toContain('Source');
  });
});

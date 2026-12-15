import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { DashboardAssistant } from './dashboard-assistant';

describe('DashboardAssistant mobile layout', () => {
  it('renders full-width card with 16px input and 44px tap targets', () => {
    const html = renderToStaticMarkup(<DashboardAssistant />);

    expect(html).toContain('Ask the demo');
    expect(html).toContain('w-full');
    expect(html).toContain('max-w-full');
    // iOS Safari zoom prevention
    expect(html).toContain('text-base');
    // 44px tap targets (min-h-11 = 2.75rem)
    expect(html).toContain('min-h-11');
    expect(html).toContain('aria-label="Ask the demo"');
    expect(html).toContain('aria-label="Send question"');
    expect(html).toContain('aria-label="Collapse assistant"');
  });

  it('suggestion chips scroll horizontally in a single row', () => {
    const html = renderToStaticMarkup(<DashboardAssistant />);
    expect(html).toContain('overflow-x-auto');
    expect(html).toContain('whitespace-nowrap');
    expect(html).toContain('shrink-0');
  });

  it('input row keeps send button beside a flexing field', () => {
    const html = renderToStaticMarkup(<DashboardAssistant />);
    expect(html).toContain('min-w-0 flex-1');
    expect(html).toContain('aria-label="Send question"');
    // Input appears before suggestion chips in the markup (above-the-fold on mobile)
    const inputIdx = html.indexOf('aria-label="Ask the demo"');
    const chipIdx = html.indexOf('How do I build a quote?');
    expect(inputIdx).toBeGreaterThan(-1);
    expect(chipIdx).toBeGreaterThan(inputIdx);
  });

  it('does not use the tiny mobile thread cap that clipped answers', () => {
    const html = renderToStaticMarkup(<DashboardAssistant />);
    expect(html).not.toContain('max-h-[min(36vh,14rem)]');
    expect(html).not.toContain('max-h-80');
    // Latest-answer anchor exists only after turns; structure is covered by Playwright.
    // Guard against regressing to the previous 14rem / 36vh mobile clamp in source markup defaults.
    expect(html.includes('36vh')).toBe(false);
  });
});

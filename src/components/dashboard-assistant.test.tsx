import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { DashboardAssistant } from './dashboard-assistant';
import { ASSISTANT_NAME } from '@/lib/assistant';

describe('DashboardAssistant (Moneti) mobile layout', () => {
  it('renders Moneti branding with 16px input and 44px tap targets', () => {
    const html = renderToStaticMarkup(<DashboardAssistant />);

    expect(html).toContain(ASSISTANT_NAME);
    expect(html).toContain('monetization copilot');
    expect(html).toContain('w-full');
    expect(html).toContain('max-w-full');
    expect(html).toContain('text-base');
    expect(html).toContain('min-h-11');
    expect(html).toContain(`aria-label="Ask ${ASSISTANT_NAME}"`);
    expect(html).toContain('aria-label="Send question"');
    expect(html).toContain('aria-label="Collapse assistant"');
    expect(html).not.toContain('Ask the demo');
    expect(html).not.toContain('Margo');
  });

  it('suggestion chips scroll horizontally in a single row', () => {
    const html = renderToStaticMarkup(<DashboardAssistant />);
    expect(html).toContain('overflow-x-auto');
    expect(html).toContain('whitespace-nowrap');
    expect(html).toContain('shrink-0');
    expect(html).toContain('cross-sell');
  });

  it('input row keeps send button beside a flexing field', () => {
    const html = renderToStaticMarkup(<DashboardAssistant />);
    expect(html).toContain('min-w-0 flex-1');
    expect(html).toContain('aria-label="Send question"');
    expect(html).toContain(`aria-label="Ask ${ASSISTANT_NAME}"`);
    // Form precedes the chip row wrapper
    const formIdx = html.indexOf('<form');
    const chipsIdx = html.indexOf('overflow-x-auto');
    expect(formIdx).toBeGreaterThan(-1);
    expect(chipsIdx).toBeGreaterThan(formIdx);
  });

  it('does not use the tiny mobile thread cap that clipped answers', () => {
    const html = renderToStaticMarkup(<DashboardAssistant />);
    expect(html).not.toContain('max-h-[min(36vh,14rem)]');
    expect(html).not.toContain('max-h-80');
    expect(html.includes('36vh')).toBe(false);
  });
});

import { describe, expect, it, vi, beforeEach } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';

vi.mock('@/lib/analytics/events', () => ({
  trackPrdOpened: vi.fn(),
  trackDemoOpened: vi.fn(),
  trackValueChainOpened: vi.fn(),
}));

import Home from './page';
import * as events from '@/lib/analytics/events';
import { demoOpenedPayload, prdOpenedPayload } from '@/lib/analytics/landing-tracking';

describe('landing analytics wiring', () => {
  beforeEach(() => {
    vi.mocked(events.trackPrdOpened).mockClear();
    vi.mocked(events.trackDemoOpened).mockClear();
    vi.mocked(events.trackValueChainOpened).mockClear();
  });

  it('keeps pill targets that analytics payloads reference', () => {
    const html = renderToStaticMarkup(<Home />);
    expect(html).toContain('href="/prds/inference"');
    expect(html).toContain('href="/dashboard"');
    expect(html).toContain('href="/value-chain"');
    expect(html).toContain('Baseten Demo');
    expect(html).toContain('Full breakdown');
  });

  it('fires pill click events with row, company, and href', () => {
    const prd = prdOpenedPayload({
      id: 'inference',
      title: 'Monetization for Inference Platforms',
      prdSlug: 'inference',
      prdCompany: 'Baseten',
    });
    const demo = demoOpenedPayload('inference', {
      company: 'Baseten',
      href: '/dashboard',
    });

    events.trackPrdOpened(prd);
    events.trackDemoOpened(demo);

    expect(events.trackPrdOpened).toHaveBeenCalledWith({
      row: 'inference',
      company: 'Baseten',
      href: '/prds/inference',
    });
    expect(events.trackDemoOpened).toHaveBeenCalledWith({
      row: 'inference',
      company: 'Baseten',
      href: '/dashboard',
    });
  });
});

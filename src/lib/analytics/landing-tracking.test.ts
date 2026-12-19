import { describe, expect, it, vi, beforeEach } from 'vitest';
import { demoOpenedPayload, prdOpenedPayload } from './landing-tracking';
import {
  setAnalyticsCapture,
  trackDemoOpened,
  trackPrdOpened,
} from './events';

describe('landing pill analytics payloads', () => {
  const capture = vi.fn();

  beforeEach(() => {
    capture.mockReset();
    setAnalyticsCapture(capture);
  });

  it('fires prd_opened and demo_opened for Baseten inference pills', () => {
    const tool = {
      id: 'inference',
      title: 'Monetization for Inference Platforms',
      prdSlug: 'inference',
      prdCompany: 'Baseten',
    };
    const demo = { company: 'Baseten', href: '/dashboard' };

    trackPrdOpened(prdOpenedPayload(tool));
    trackDemoOpened(demoOpenedPayload(tool.id, demo));

    expect(capture).toHaveBeenCalledWith('prd_opened', {
      row: 'inference',
      company: 'Baseten',
      href: '/prds/inference',
    });
    expect(capture).toHaveBeenCalledWith('demo_opened', {
      row: 'inference',
      company: 'Baseten',
      href: '/dashboard',
    });
  });
});

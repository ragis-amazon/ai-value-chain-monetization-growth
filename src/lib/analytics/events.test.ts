import { describe, expect, it, vi, beforeEach } from 'vitest';
import {
  setAnalyticsCapture,
  trackDemoOpened,
  trackMonetiMessageSent,
  trackPrdOpened,
  trackValueChainOpened,
} from './events';

describe('analytics named events', () => {
  const capture = vi.fn();

  beforeEach(() => {
    capture.mockReset();
    setAnalyticsCapture(capture);
  });

  it('fires prd_opened and demo_opened with row, company, href', () => {
    trackPrdOpened({ row: 'inference', company: 'Baseten', href: '/prds/inference' });
    trackDemoOpened({ row: 'inference', company: 'Baseten', href: '/dashboard' });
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

  it('fires value_chain_opened and moneti_message_sent', () => {
    trackValueChainOpened({ href: '/value-chain' });
    trackMonetiMessageSent('Nebius');
    expect(capture).toHaveBeenCalledWith('value_chain_opened', { href: '/value-chain' });
    expect(capture).toHaveBeenCalledWith('moneti_message_sent', { company: 'Nebius' });
  });

  it('is a no-op when capture is unset', () => {
    setAnalyticsCapture(null);
    trackPrdOpened({ row: 'x', company: 'y', href: '/z' });
    expect(capture).not.toHaveBeenCalled();
  });
});

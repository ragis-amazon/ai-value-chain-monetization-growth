import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';

const init = vi.fn();
const capture = vi.fn();
const register = vi.fn();
const identify = vi.fn();
const set_once = vi.fn();
const set = vi.fn();

vi.mock('posthog-js', () => ({
  default: {
    init,
    capture,
    register,
    identify,
    people: { set_once, set },
  },
}));

describe('initPosthogIfConfigured', () => {
  beforeEach(() => {
    vi.resetModules();
    init.mockReset();
    capture.mockReset();
    register.mockReset();
    identify.mockReset();
    set_once.mockReset();
    set.mockReset();
  });

  afterEach(() => {
    // @ts-expect-error test cleanup
    delete globalThis.window;
  });

  it('skips init when the key is missing', async () => {
    const { initPosthogIfConfigured } = await import('./posthog');
    const result = initPosthogIfConfigured({
      key: '',
      host: 'https://us.i.posthog.com',
    });
    expect(result).toBe('skipped');
    expect(init).not.toHaveBeenCalled();
  });

  it('skips init when the host is missing', async () => {
    const { initPosthogIfConfigured } = await import('./posthog');
    const result = initPosthogIfConfigured({
      key: 'phc_test',
      host: null,
    });
    expect(result).toBe('skipped');
    expect(init).not.toHaveBeenCalled();
  });

  it('initializes with required options and applies ref when window is present', async () => {
    // @ts-expect-error minimal window for init path
    globalThis.window = {
      location: { search: '?ref=steven-forth' },
    };

    const { initPosthogIfConfigured } = await import('./posthog');
    const result = initPosthogIfConfigured({
      key: 'phc_test',
      host: 'https://us.i.posthog.com',
    });

    expect(result).toBe('initialized');
    expect(init).toHaveBeenCalledWith(
      'phc_test',
      expect.objectContaining({
        api_host: 'https://us.i.posthog.com',
        person_profiles: 'always',
        capture_pageview: 'history_change',
        capture_pageleave: true,
        autocapture: true,
        session_recording: { maskAllInputs: true },
      })
    );
    expect(register).toHaveBeenCalledWith({ ref: 'steven-forth' });
    expect(identify).toHaveBeenCalledWith('steven-forth');
  });
});

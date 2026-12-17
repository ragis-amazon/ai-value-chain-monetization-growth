import { describe, expect, it } from 'vitest';
import {
  FRONTIER_BANNER_STORAGE_KEY,
  dismissFrontierBanner,
  isFrontierBannerDismissed,
} from '@/components/frontier/banner';

describe('Frontier banner dismissal', () => {
  it('uses a dedicated sessionStorage key', () => {
    expect(FRONTIER_BANNER_STORAGE_KEY).toBe('frontier-coming-up-banner-dismissed');
  });

  it('round-trips dismiss state', () => {
    const store = new Map<string, string>();
    const storage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, v);
      },
    };
    expect(isFrontierBannerDismissed(storage)).toBe(false);
    dismissFrontierBanner(storage);
    expect(isFrontierBannerDismissed(storage)).toBe(true);
  });
});

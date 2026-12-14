import { describe, expect, it } from 'vitest';
import {
  COMING_UP_BANNER_STORAGE_KEY,
  dismissComingUpBanner,
  isComingUpBannerDismissed,
} from './coming-up-banner';

function memoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear: () => map.clear(),
    getItem: (k) => (map.has(k) ? map.get(k)! : null),
    setItem: (k, v) => {
      map.set(k, String(v));
    },
    removeItem: (k) => {
      map.delete(k);
    },
    key: (i) => [...map.keys()][i] ?? null,
  };
}

describe('coming-up banner dismissal', () => {
  it('is not dismissed by default', () => {
    expect(isComingUpBannerDismissed(memoryStorage())).toBe(false);
  });

  it('persists dismissal in session storage', () => {
    const storage = memoryStorage();
    dismissComingUpBanner(storage);
    expect(storage.getItem(COMING_UP_BANNER_STORAGE_KEY)).toBe('1');
    expect(isComingUpBannerDismissed(storage)).toBe(true);
  });

  it('handles missing storage safely', () => {
    expect(isComingUpBannerDismissed(null)).toBe(false);
    expect(() => dismissComingUpBanner(null)).not.toThrow();
  });
});

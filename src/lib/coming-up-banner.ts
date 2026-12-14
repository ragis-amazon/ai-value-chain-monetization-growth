/** Session-scoped dismissal for the app-wide Coming up next banner. */
export const COMING_UP_BANNER_STORAGE_KEY = 'monetize-coming-up-banner-dismissed';

export function isComingUpBannerDismissed(
  storage: Pick<Storage, 'getItem'> | null = typeof window !== 'undefined' ? window.sessionStorage : null
): boolean {
  if (!storage) return false;
  return storage.getItem(COMING_UP_BANNER_STORAGE_KEY) === '1';
}

export function dismissComingUpBanner(
  storage: Pick<Storage, 'setItem'> | null = typeof window !== 'undefined' ? window.sessionStorage : null
): void {
  storage?.setItem(COMING_UP_BANNER_STORAGE_KEY, '1');
}

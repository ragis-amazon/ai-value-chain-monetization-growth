'use client';

import { useCallback, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

export const NEBIUS_BANNER_STORAGE_KEY = 'nebius-demo-banner-dismissed';

export function isNebiusBannerDismissed(
  storage: Pick<Storage, 'getItem'> | null =
    typeof window !== 'undefined' ? window.sessionStorage : null
): boolean {
  if (!storage) return false;
  return storage.getItem(NEBIUS_BANNER_STORAGE_KEY) === '1';
}

const listeners = new Set<() => void>();

export function dismissNebiusBanner(
  storage: Pick<Storage, 'setItem'> | null =
    typeof window !== 'undefined' ? window.sessionStorage : null
): void {
  storage?.setItem(NEBIUS_BANNER_STORAGE_KEY, '1');
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function NebiusBanner() {
  const visible = useSyncExternalStore(
    subscribe,
    () => !isNebiusBannerDismissed(),
    () => true
  );

  const onDismiss = useCallback(() => dismissNebiusBanner(), []);

  if (!visible) return null;

  return (
    <div role="status" className={cn('shrink-0 border-b border-lime-100 bg-lime-50 text-lime-950')}>
      <div className="flex items-center gap-3 px-4 py-2 sm:px-6">
        <p className="min-w-0 flex-1 text-xs leading-snug sm:text-sm">
          <span className="font-medium">Demo tip:</span> Dec 17, 2026 Nebius GPU rates, unified
          commits, and Token Factory packaging —{' '}
          <Link
            href="/prds/hyperscalers"
            className="font-medium underline underline-offset-2 hover:text-lime-900"
          >
            read the PRD
          </Link>
          .
        </p>
        <button
          type="button"
          aria-label="Dismiss Nebius demo banner"
          className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg text-lime-700 hover:bg-lime-100"
          onClick={onDismiss}
        >
          <X className="h-4 w-4" aria-hidden />
        </button>
      </div>
      <span className="sr-only" data-storage-key={NEBIUS_BANNER_STORAGE_KEY} />
    </div>
  );
}

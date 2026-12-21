'use client';

import { useCallback, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { X } from 'lucide-react';

export const FRONTIER_BANNER_STORAGE_KEY = 'frontier-coming-up-banner-dismissed';

export function isFrontierBannerDismissed(
  storage: Pick<Storage, 'getItem'> | null =
    typeof window !== 'undefined' ? window.sessionStorage : null
): boolean {
  if (!storage) return false;
  return storage.getItem(FRONTIER_BANNER_STORAGE_KEY) === '1';
}

export function dismissFrontierBanner(
  storage: Pick<Storage, 'setItem'> | null =
    typeof window !== 'undefined' ? window.sessionStorage : null
): void {
  storage?.setItem(FRONTIER_BANNER_STORAGE_KEY, '1');
  listeners.forEach((l) => l());
}

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getClientSnapshot() {
  return !isFrontierBannerDismissed();
}

function getServerSnapshot() {
  return true;
}

export function FrontierBanner() {
  const visible = useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);

  const onDismiss = useCallback(() => {
    dismissFrontierBanner();
  }, []);

  if (!visible) return null;

  return (
    <div
      role="status"
      className="shrink-0 border-b border-slate-200 bg-slate-50 text-slate-900"
    >
      <div className="flex items-center gap-3 px-4 py-2 sm:px-6">
        <p className="min-w-0 flex-1 text-xs leading-snug sm:text-sm">
          <span className="font-medium">Demo tip:</span> published Dec 17, 2026 Grok rates +
          proposed Unified Enterprise Credit Pool —{' '}
          <Link
            href="/prds/frontier-models"
            className="font-medium text-indigo-700 underline underline-offset-2 hover:text-indigo-900"
          >
            read the PRD
          </Link>
          .
        </p>
        <button
          type="button"
          aria-label="Dismiss frontier demo banner"
          className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          onClick={onDismiss}
        >
          <X className="h-4 w-4" aria-hidden />
        </button>
      </div>
      <span className="sr-only" data-storage-key={FRONTIER_BANNER_STORAGE_KEY} />
    </div>
  );
}

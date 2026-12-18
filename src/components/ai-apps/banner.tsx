'use client';

import { useCallback, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { X } from 'lucide-react';

export const AI_APPS_BANNER_STORAGE_KEY = 'ai-apps-banner-dismissed';

export function isAiAppsBannerDismissed(
  storage: Pick<Storage, 'getItem'> | null =
    typeof window !== 'undefined' ? window.sessionStorage : null
): boolean {
  if (!storage) return false;
  return storage.getItem(AI_APPS_BANNER_STORAGE_KEY) === '1';
}

const listeners = new Set<() => void>();

export function dismissAiAppsBanner(
  storage: Pick<Storage, 'setItem'> | null =
    typeof window !== 'undefined' ? window.sessionStorage : null
): void {
  storage?.setItem(AI_APPS_BANNER_STORAGE_KEY, '1');
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function AiAppsBanner() {
  const visible = useSyncExternalStore(
    subscribe,
    () => !isAiAppsBannerDismissed(),
    () => true
  );

  const onDismiss = useCallback(() => dismissAiAppsBanner(), []);

  if (!visible) return null;

  return (
    <div role="status" className="shrink-0 border-b border-teal-100 bg-teal-50 text-teal-950">
      <div className="flex items-center gap-3 px-4 py-2 sm:px-6">
        <p className="min-w-0 flex-1 text-xs leading-snug sm:text-sm">
          <span className="font-medium">Demo tip:</span> Dec 17, 2026 Perplexity &amp; Cognition
          rates + hybrid packaging —{' '}
          <Link
            href="/prds/ai-applications"
            className="font-medium underline underline-offset-2 hover:text-teal-900"
          >
            read the PRD
          </Link>
          .
        </p>
        <button
          type="button"
          aria-label="Dismiss AI apps demo banner"
          className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg text-teal-600 hover:bg-teal-100"
          onClick={onDismiss}
        >
          <X className="h-4 w-4" aria-hidden />
        </button>
      </div>
      <span className="sr-only" data-storage-key={AI_APPS_BANNER_STORAGE_KEY} />
    </div>
  );
}

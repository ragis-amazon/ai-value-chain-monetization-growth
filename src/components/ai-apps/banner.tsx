'use client';

import { useCallback, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { X } from 'lucide-react';
import { useProduct } from '@/components/ai-apps/product-provider';
import { cn } from '@/lib/utils';

export function bannerStorageKey(productId: string): string {
  return `${productId}-demo-banner-dismissed`;
}

export function isAiAppsBannerDismissed(
  productId: string,
  storage: Pick<Storage, 'getItem'> | null =
    typeof window !== 'undefined' ? window.sessionStorage : null
): boolean {
  if (!storage) return false;
  return storage.getItem(bannerStorageKey(productId)) === '1';
}

const listeners = new Set<() => void>();

export function dismissAiAppsBanner(
  productId: string,
  storage: Pick<Storage, 'setItem'> | null =
    typeof window !== 'undefined' ? window.sessionStorage : null
): void {
  storage?.setItem(bannerStorageKey(productId), '1');
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** @deprecated use bannerStorageKey('perplexity') — kept for any leftover imports */
export const AI_APPS_BANNER_STORAGE_KEY = 'ai-apps-banner-dismissed';

export function AiAppsBanner() {
  const product = useProduct();
  const visible = useSyncExternalStore(
    subscribe,
    () => !isAiAppsBannerDismissed(product.id),
    () => true
  );

  const onDismiss = useCallback(() => dismissAiAppsBanner(product.id), [product.id]);

  if (!visible) return null;

  const band =
    product.accent === 'violet'
      ? 'border-violet-100 bg-violet-50 text-violet-950'
      : 'border-teal-100 bg-teal-50 text-teal-950';
  const link =
    product.accent === 'violet' ? 'hover:text-violet-900' : 'hover:text-teal-900';
  const btn =
    product.accent === 'violet'
      ? 'text-violet-600 hover:bg-violet-100'
      : 'text-teal-600 hover:bg-teal-100';

  return (
    <div role="status" className={cn('shrink-0 border-b', band)}>
      <div className="flex items-center gap-3 px-4 py-2 sm:px-6">
        <p className="min-w-0 flex-1 text-xs leading-snug sm:text-sm">
          <span className="font-medium">Demo tip:</span> Dec 17, 2026 {product.name} rates + hybrid
          packaging —{' '}
          <Link
            href={product.prdHref}
            className={cn('font-medium underline underline-offset-2', link)}
          >
            read the PRD
          </Link>
          .
        </p>
        <button
          type="button"
          aria-label={`Dismiss ${product.name} demo banner`}
          className={cn(
            'inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg',
            btn
          )}
          onClick={onDismiss}
        >
          <X className="h-4 w-4" aria-hidden />
        </button>
      </div>
      <span className="sr-only" data-storage-key={bannerStorageKey(product.id)} />
    </div>
  );
}

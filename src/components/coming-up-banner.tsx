'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { X } from 'lucide-react';
import {
  COMING_UP_BANNER_STORAGE_KEY,
  dismissComingUpBanner,
  isComingUpBannerDismissed,
} from '@/lib/coming-up-banner';

export function ComingUpBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(!isComingUpBannerDismissed());
  }, []);

  if (!visible) return null;

  return (
    <div
      role="status"
      className="shrink-0 border-b border-indigo-100 bg-indigo-50 text-indigo-900"
    >
      <div className="flex items-center gap-3 px-4 py-2 sm:px-6">
        <p className="min-w-0 flex-1 text-xs sm:text-sm leading-snug">
          <span className="font-medium">Coming up next:</span>{' '}
          monetization across the AI value chain — AI applications, personal agents, and physical
          AI.{' '}
          <Link
            href="/docs#coming-up-value-chain"
            className="font-medium text-indigo-700 underline underline-offset-2 hover:text-indigo-900"
          >
            Learn more
          </Link>
        </p>
        <button
          type="button"
          aria-label="Dismiss coming up next banner"
          className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg text-indigo-500 hover:bg-indigo-100 hover:text-indigo-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          onClick={() => {
            dismissComingUpBanner();
            setVisible(false);
          }}
        >
          <X className="h-4 w-4" aria-hidden />
        </button>
      </div>
      {/* Keep key discoverable for tests / debugging */}
      <span className="sr-only" data-storage-key={COMING_UP_BANNER_STORAGE_KEY} />
    </div>
  );
}

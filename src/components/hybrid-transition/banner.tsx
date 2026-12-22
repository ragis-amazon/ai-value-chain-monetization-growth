'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { X } from 'lucide-react';
import { HYBRID_PRD_HREF } from '@/lib/hybrid-transition/product';

const KEY = 'hybrid-transition-banner-dismissed';

export function HybridBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(KEY) !== '1') setVisible(true);
    } catch {
      setVisible(true);
    }
  }, []);

  if (!visible) return null;

  return (
    <div className="shrink-0 border-b border-orange-100 bg-orange-50 text-orange-950">
      <div className="flex items-start gap-3 px-4 py-2.5 sm:px-6">
        <p className="min-w-0 flex-1 text-sm leading-snug">
          Illustrative demo of the Hybrid Transition Workbench for incumbents moving from seats to
          hybrid/usage pricing.{' '}
          <Link
            href={HYBRID_PRD_HREF}
            className="font-medium text-orange-700 underline underline-offset-2 hover:text-orange-900"
          >
            Read the PRD
          </Link>
          . Example data only.
        </p>
        <button
          type="button"
          aria-label="Dismiss banner"
          className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg text-orange-500 hover:bg-orange-100 hover:text-orange-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
          onClick={() => {
            try {
              sessionStorage.setItem(KEY, '1');
            } catch {
              /* ignore */
            }
            setVisible(false);
          }}
        >
          <X className="h-4 w-4" aria-hidden />
        </button>
      </div>
    </div>
  );
}

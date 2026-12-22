'use client';

import { useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { isCompanyId, useHybridTransitionStore } from '@/lib/hybrid-transition/store';

/** Keep Zustand company in sync with ?company= query param. */
export function HybridCompanySync() {
  const searchParams = useSearchParams();
  const setCompanyId = useHybridTransitionStore((s) => s.setCompanyId);

  useEffect(() => {
    const raw = searchParams.get('company');
    if (isCompanyId(raw)) setCompanyId(raw);
  }, [searchParams, setCompanyId]);

  return null;
}

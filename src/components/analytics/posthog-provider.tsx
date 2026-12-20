'use client';

import { useEffect, type ReactNode } from 'react';
import { PostHogProvider as PHProvider } from 'posthog-js/react';
import { initPosthogIfConfigured, posthog } from '@/lib/analytics/posthog';

/**
 * Root client provider. Initializes PostHog only when
 * NEXT_PUBLIC_POSTHOG_KEY and NEXT_PUBLIC_POSTHOG_HOST are set.
 */
export function PostHogProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    initPosthogIfConfigured();
  }, []);

  return <PHProvider client={posthog}>{children}</PHProvider>;
}

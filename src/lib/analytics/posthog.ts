import posthog from 'posthog-js';
import { applyAttribution } from './ref';
import { setAnalyticsCapture } from './events';

export type PostHogInitResult = 'initialized' | 'skipped';

/**
 * Initialize PostHog when both public env vars are set.
 * Missing key or host → no-op (tests / local without secrets).
 */
export function initPosthogIfConfigured(
  env: {
    key?: string | null;
    host?: string | null;
  } = {
    key: process.env.NEXT_PUBLIC_POSTHOG_KEY,
    host: process.env.NEXT_PUBLIC_POSTHOG_HOST,
  }
): PostHogInitResult {
  const key = env.key?.trim();
  const host = env.host?.trim();
  if (!key || !host) {
    setAnalyticsCapture(null);
    return 'skipped';
  }

  if (typeof window === 'undefined') {
    return 'skipped';
  }

  posthog.init(key, {
    api_host: host,
    person_profiles: 'always',
    capture_pageview: 'history_change',
    capture_pageleave: true,
    autocapture: true,
    session_recording: {
      maskAllInputs: true,
    },
  });

  setAnalyticsCapture((event, properties) => {
    posthog.capture(event, properties);
  });

  applyAttribution(posthog, window.location.search);

  return 'initialized';
}

export { posthog };

/**
 * Deterministic date/time formatting for SSR + client hydration.
 * Always use these helpers in render — never bare toLocaleDateString/toLocaleString/toLocaleTimeString.
 */

/** Demo "now" used when UI needs a stable calendar day (Dec 2026 demo). */
export const DEMO_AS_OF = new Date('2026-12-13T12:00:00.000Z');

export const DEMO_TIME_ZONE = 'UTC';

const DATE_ONLY_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Calendar date as YYYY-MM-DD in UTC (stable across timezones). */
export function demoTodayUtc(): string {
  return DEMO_AS_OF.toISOString().slice(0, 10);
}

function parseInput(value: string | Date | number): Date | null {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }
  if (typeof value === 'number') {
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  const trimmed = value.trim();
  if (!trimmed) return null;

  // Date-only: treat as a calendar day, not a UTC midnight instant
  const m = DATE_ONLY_RE.exec(trimmed);
  if (m) {
    const y = Number(m[1]);
    const mo = Number(m[2]);
    const day = Number(m[3]);
    // Construct UTC noon so formatting in any TZ still lands on the same calendar day
    return new Date(Date.UTC(y, mo - 1, day, 12, 0, 0));
  }

  const d = new Date(trimmed);
  return Number.isNaN(d.getTime()) ? null : d;
}

/** Format a calendar date (e.g. 12/13/2026) in en-US with timeZone UTC. */
export function formatDate(
  value: string | Date | number | null | undefined,
  options?: Intl.DateTimeFormatOptions
): string {
  if (value == null || value === '') return '—';
  const d = parseInput(value);
  if (!d) return '—';
  return d.toLocaleDateString('en-US', {
    timeZone: DEMO_TIME_ZONE,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    ...options,
  });
}

/** Format date + time (e.g. 12/13/2026, 12:00:00 PM) in en-US with timeZone UTC. */
export function formatDateTime(
  value: string | Date | number | null | undefined,
  options?: Intl.DateTimeFormatOptions
): string {
  if (value == null || value === '') return '—';
  const d = parseInput(value);
  if (!d) return '—';
  return d.toLocaleString('en-US', {
    timeZone: DEMO_TIME_ZONE,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
    ...options,
  });
}

/** Format time-of-day only (UTC). Prefer fixed demo timestamps over Date.now() in render. */
export function formatTime(
  value: string | Date | number | null | undefined,
  options?: Intl.DateTimeFormatOptions
): string {
  if (value == null || value === '') return '—';
  const d = parseInput(value);
  if (!d) return '—';
  return d.toLocaleTimeString('en-US', {
    timeZone: DEMO_TIME_ZONE,
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
    ...options,
  });
}

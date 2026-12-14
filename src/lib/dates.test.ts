import { describe, expect, it } from 'vitest';
import { DEMO_AS_OF, demoTodayUtc, formatDate, formatDateTime, formatTime } from './dates';

describe('deterministic date formatting', () => {
  it('formats date-only strings as the same calendar day (no TZ shift)', () => {
    // Would become previous day in US if parsed as UTC midnight + local display
    expect(formatDate('2026-06-01')).toBe('6/1/2026');
    expect(formatDate('2027-01-15')).toBe('1/15/2027');
    expect(formatDate('2027-02-28')).toBe('2/28/2027');
  });

  it('formats ISO timestamps in UTC consistently', () => {
    expect(formatDateTime('2026-11-01T10:00:00Z')).toBe('11/1/2026, 10:00:00 AM');
    expect(formatDate('2026-11-01T10:00:00Z')).toBe('11/1/2026');
    expect(formatTime('2026-12-13T12:00:00.000Z')).toBe('12:00:00 PM');
  });

  it('demoTodayUtc is stable Dec 13 2026', () => {
    expect(demoTodayUtc()).toBe('2026-12-13');
    expect(DEMO_AS_OF.toISOString()).toBe('2026-12-13T12:00:00.000Z');
  });

  it('returns em dash for invalid input', () => {
    expect(formatDate('not-a-date')).toBe('—');
    expect(formatDateTime(null)).toBe('—');
    expect(formatTime(undefined)).toBe('—');
  });
});

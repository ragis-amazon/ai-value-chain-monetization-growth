import { describe, expect, it, vi } from 'vitest';
import {
  applyAttribution,
  isPersonSlug,
  parseAttributionParams,
  type AttributionClient,
} from './ref';

describe('isPersonSlug', () => {
  it('accepts lowercase slug with dashes and digits', () => {
    expect(isPersonSlug('steven-forth')).toBe(true);
    expect(isPersonSlug('a1')).toBe(true);
    expect(isPersonSlug('x'.repeat(60))).toBe(true);
  });

  it('rejects invalid slugs', () => {
    expect(isPersonSlug('A')).toBe(false);
    expect(isPersonSlug('Steven-Forth')).toBe(false);
    expect(isPersonSlug('steven_forth')).toBe(false);
    expect(isPersonSlug('steven forth')).toBe(false);
    expect(isPersonSlug('x')).toBe(false);
    expect(isPersonSlug('x'.repeat(61))).toBe(false);
  });
});

describe('parseAttributionParams', () => {
  it('reads ref, utm_source, and utm_campaign', () => {
    expect(parseAttributionParams('?ref=steven-forth&utm_source=email&utm_campaign=launch')).toEqual({
      ref: 'steven-forth',
      utm_source: 'email',
      utm_campaign: 'launch',
    });
  });

  it('ignores empty and unknown params', () => {
    expect(parseAttributionParams('?foo=bar')).toEqual({});
    expect(parseAttributionParams('')).toEqual({});
  });
});

describe('applyAttribution', () => {
  function mockClient(): AttributionClient & {
    register: ReturnType<typeof vi.fn>;
    identify: ReturnType<typeof vi.fn>;
    people: { set_once: ReturnType<typeof vi.fn>; set: ReturnType<typeof vi.fn> };
  } {
    return {
      register: vi.fn(),
      identify: vi.fn(),
      people: { set_once: vi.fn(), set: vi.fn() },
    };
  }

  it('registers super properties and sets person refs for a person slug', () => {
    const client = mockClient();
    applyAttribution(client, '?ref=steven-forth');
    expect(client.register).toHaveBeenCalledWith({ ref: 'steven-forth' });
    expect(client.people.set_once).toHaveBeenCalledWith({ initial_ref: 'steven-forth' });
    expect(client.people.set).toHaveBeenCalledWith({ last_ref: 'steven-forth' });
    expect(client.identify).toHaveBeenCalledWith('steven-forth');
  });

  it('does not identify non-slug refs but still registers them', () => {
    const client = mockClient();
    applyAttribution(client, '?ref=Acme%20Corp');
    expect(client.register).toHaveBeenCalledWith({ ref: 'Acme Corp' });
    expect(client.people.set_once).toHaveBeenCalledWith({ initial_ref: 'Acme Corp' });
    expect(client.people.set).toHaveBeenCalledWith({ last_ref: 'Acme Corp' });
    expect(client.identify).not.toHaveBeenCalled();
  });

  it('registers utm params without identify', () => {
    const client = mockClient();
    applyAttribution(client, '?utm_source=linkedin&utm_campaign=q1');
    expect(client.register).toHaveBeenCalledWith({
      utm_source: 'linkedin',
      utm_campaign: 'q1',
    });
    expect(client.identify).not.toHaveBeenCalled();
  });
});

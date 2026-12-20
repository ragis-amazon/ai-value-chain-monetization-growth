import { describe, expect, it } from 'vitest';
import { ASSISTANT_NAME, SUGGESTED_QUESTIONS, buildAssistantReply } from './assistant';

describe('Nebius Moneti assistant', () => {
  it('keeps topic hrefs under /nebius/', () => {
    for (const q of SUGGESTED_QUESTIONS) {
      const reply = buildAssistantReply(q);
      expect(reply.href, q).toMatch(/^\/nebius\//);
    }
  });

  it('answers underutilized reservation questions on capacity', () => {
    const reply = buildAssistantReply('Which reserved customers are under 60% utilized?');
    expect(reply.href).toBe('/nebius/capacity');
    expect(reply.answer.toLowerCase()).toMatch(/meridian|utilization/);
  });

  it('opens quote builder for unified commit economics', () => {
    const reply = buildAssistantReply('Show unified commit economics');
    expect(reply.href).toBe('/nebius/quotes');
    expect(reply.answer).toMatch(/830,381|830381|H200/);
  });

  it('lists accounts that lack Token Factory', () => {
    const reply = buildAssistantReply('Who lacks Token Factory?');
    expect(reply.href).toContain('/nebius/insights');
    expect(reply.answer).toMatch(/Apex|Meridian/);
  });

  it('opens the price book for published rates', () => {
    const reply = buildAssistantReply('Where are the price book rates?');
    expect(reply.href).toBe('/nebius/price-book');
    expect(reply.answer).toMatch(/5\.40|H200/);
  });

  it('returns greeting with related topics under /nebius/', () => {
    const reply = buildAssistantReply('hello');
    expect(reply.kind).toBe('greeting');
    expect(reply.answer).toContain(ASSISTANT_NAME);
    expect(reply.related?.every((r) => r.href.startsWith('/nebius/'))).toBe(true);
  });
});

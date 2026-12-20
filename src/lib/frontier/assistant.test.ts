import { describe, expect, it } from 'vitest';
import { ASSISTANT_NAME, buildAssistantReply } from './assistant';

describe('Frontier Moneti assistant', () => {
  it('answers pool recommendation questions', () => {
    const reply = buildAssistantReply('Which teams should move to a pool?');
    expect(reply.kind).toBe('topic');
    expect(reply.answer.toLowerCase()).toMatch(/pool|helix|pixel|nova/);
    expect(reply.href).toBe('/frontier/plans');
  });

  it('answers routine margin questions', () => {
    const reply = buildAssistantReply('Which routines run below margin?');
    expect(reply.href).toBe('/frontier/agent-runs');
    expect(reply.answer.length).toBeGreaterThan(20);
  });

  it('drafts a quote for Nova Robotics', () => {
    const reply = buildAssistantReply('Draft a quote for this account');
    expect(reply.href).toBe('/frontier/quotes');
    expect(reply.answer).toMatch(/150|Tier 2|413/);
  });

  it('explains drawdown order', () => {
    const reply = buildAssistantReply('How does the unified wallet draw down?');
    expect(reply.href).toBe('/frontier/wallet');
    expect(reply.answer.toLowerCase()).toContain('seat');
    expect(reply.answer.toLowerCase()).toContain('enterprise');
  });

  it('returns greeting with related topics', () => {
    const reply = buildAssistantReply('hello');
    expect(reply.kind).toBe('greeting');
    expect(reply.answer).toContain(ASSISTANT_NAME);
    expect(reply.related?.length).toBeGreaterThan(0);
  });
});

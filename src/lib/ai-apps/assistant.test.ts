import { describe, expect, it } from 'vitest';
import { ASSISTANT_NAME, buildAssistantReply } from './assistant';

describe('AI Apps Moneti assistant', () => {
  it('answers margin-inverted seat questions', () => {
    const reply = buildAssistantReply('Which seats are margin-inverted?');
    expect(reply.href).toContain('/ai-apps/insights');
    expect(reply.answer.toLowerCase()).toMatch(/beacon|pixel|inverted|gm/);
  });

  it('shows 50-seat hybrid economics', () => {
    const reply = buildAssistantReply('Show the 50-seat hybrid economics');
    expect(reply.href).toBe('/ai-apps/quotes');
    expect(reply.answer).toMatch(/2,220|2220|2,300|2300|GM/i);
  });

  it('explains hierarchical budgets', () => {
    const reply = buildAssistantReply('How do hierarchical budgets work?');
    expect(reply.href).toBe('/ai-apps/credits');
    expect(reply.answer.toLowerCase()).toContain('account');
  });

  it('greets with Moneti name', () => {
    const reply = buildAssistantReply('hello');
    expect(reply.kind).toBe('greeting');
    expect(reply.answer).toContain(ASSISTANT_NAME);
  });
});

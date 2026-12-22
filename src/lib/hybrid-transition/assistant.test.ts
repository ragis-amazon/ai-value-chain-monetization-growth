import { describe, expect, it } from 'vitest';
import { buildAssistantReply, ASSISTANT_NAME } from './assistant';

describe('hybrid transition Moneti', () => {
  it('routes margin questions to unit-cost', () => {
    const reply = buildAssistantReply('Which accounts are negative-margin?', 'atlassian');
    expect(ASSISTANT_NAME).toBe('Moneti');
    expect(reply.href).toContain('/hybrid-transition/unit-cost');
    expect(reply.answer.toLowerCase()).toContain('margin');
  });

  it('explains PEPM bundling breakpoint', () => {
    const reply = buildAssistantReply('When does PEPM bundling break?', 'asana');
    expect(reply.href).toContain('/hybrid-transition/packaging');
    expect(reply.answer).toContain('48%');
  });
});

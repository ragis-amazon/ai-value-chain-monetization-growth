import { describe, expect, it } from 'vitest';
import { buildAssistantReply } from './assistant';

describe('ai-apps assistant (per product)', () => {
  it('scopes Perplexity answers to /perplexity routes', () => {
    const reply = buildAssistantReply('Who should we cross-sell?', 'perplexity');
    expect(reply.href).toContain('/perplexity/insights');
    expect(reply.answer.toLowerCase()).not.toContain('windsurf');
  });

  it('scopes Cognition answers to /cognition routes', () => {
    const reply = buildAssistantReply('Who should we cross-sell?', 'cognition');
    expect(reply.href).toContain('/cognition/insights');
  });

  it('opens Perplexity quote builder for hybrid economics', () => {
    const reply = buildAssistantReply('Show the 50-seat hybrid economics', 'perplexity');
    expect(reply.href).toBe('/perplexity/quotes');
    expect(reply.answer).toContain('Perplexity');
  });

  it('opens Cognition credits for budgets', () => {
    const reply = buildAssistantReply('How do hierarchical budgets work?', 'cognition');
    expect(reply.href).toBe('/cognition/credits');
    expect(reply.answer).toMatch(/ACU/i);
  });

  it('frames SoW competitors per product', () => {
    const p = buildAssistantReply('share of wallet ChatGPT', 'perplexity');
    expect(p.answer).toMatch(/ChatGPT/i);
    expect(p.href).toContain('/perplexity/');

    const c = buildAssistantReply('share of wallet Cursor Copilot', 'cognition');
    expect(c.answer).toMatch(/Cursor/i);
    expect(c.href).toContain('/cognition/');
  });
});

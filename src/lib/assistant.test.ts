import { describe, expect, it } from 'vitest';
import {
  ASSISTANT_NAME,
  ASSISTANT_TOPICS,
  PRIMARY_ROUTE_TOPIC_IDS,
  SUGGESTED_QUESTIONS,
  buildAssistantReply,
  isGreeting,
  matchAssistantQuery,
  matchInsightsIntent,
  normalizeQuery,
  scoreTopic,
} from './assistant';

const NATURAL_QUESTIONS: { question: string; topicId: string; href: string }[] = [
  { question: 'Show me the revenue dashboard KPIs', topicId: 'dashboard', href: '/dashboard' },
  { question: 'Where is the price book catalog of GPU rates?', topicId: 'price-book', href: '/price-book' },
  { question: 'How do I build a quote?', topicId: 'quotes', href: '/quotes' },
  { question: 'How does billing and metering work?', topicId: 'billing', href: '/billing' },
  { question: 'Where do I set reserved capacity and hard caps?', topicId: 'capacity', href: '/capacity' },
  { question: 'How do I launch a new product?', topicId: 'product-launch', href: '/product-launch' },
  { question: 'Show product insights pricing experiments and discount leakage', topicId: 'analytics', href: '/analytics' },
  { question: 'How do I sync Salesforce opportunities?', topicId: 'integrations', href: '/integrations' },
  { question: 'Open the documentation and pricing math', topicId: 'docs', href: '/docs' },
  {
    question: 'Where do I change GPU prices and margins?',
    topicId: 'pricing-admin',
    href: '/pricing-admin',
  },
  { question: 'Start the executive walkthrough for MegaCorp', topicId: 'walkthrough', href: '/walkthrough' },
  { question: 'How do I onboard existing customers?', topicId: 'onboarding', href: '/onboarding' },
];

describe('assistant normalizeQuery', () => {
  it('lowercases and strips punctuation', () => {
    expect(normalizeQuery('  How do I create a Quote?! ')).toBe('how do i create a quote');
  });
});

describe('Moneti greetings', () => {
  it('detects hello / help / what can you do', () => {
    expect(isGreeting('hi')).toBe(true);
    expect(isGreeting('Help')).toBe(true);
    expect(isGreeting('What can you do?')).toBe(true);
    expect(isGreeting('Moneti')).toBe(true);
  });

  it('introduces Moneti as monetization copilot', () => {
    const reply = buildAssistantReply('what can you do?');
    expect(reply.kind).toBe('greeting');
    expect(reply.related?.length).toBeGreaterThan(2);
    expect(reply.answer).toContain(ASSISTANT_NAME);
    expect(reply.answer.toLowerCase()).toMatch(/monetization copilot/);
    expect(reply.answer).not.toContain('Margo');
  });
});

describe('assistant topic matching', () => {
  it('maps a natural question to each primary app page', () => {
    for (const { question, topicId, href } of NATURAL_QUESTIONS) {
      const match = matchAssistantQuery(question);
      expect(match.kind, question).toBe('topic');
      expect(match.topic?.id, question).toBe(topicId);
      expect(match.topic?.href, question).toBe(href);
    }
  });

  it('covers every PRIMARY_ROUTE_TOPIC_IDS entry', () => {
    const ids = new Set(NATURAL_QUESTIONS.map((q) => q.topicId));
    for (const id of PRIMARY_ROUTE_TOPIC_IDS) {
      expect(ids.has(id)).toBe(true);
      expect(ASSISTANT_TOPICS.some((t) => t.id === id)).toBe(true);
    }
  });

  it('suggested chips resolve to topic or insights replies with CTAs', () => {
    for (const q of SUGGESTED_QUESTIONS) {
      const reply = buildAssistantReply(q);
      expect(['topic', 'insights']).toContain(reply.kind);
      expect(reply.href).toBeTruthy();
      expect(reply.ctaLabel).toBeTruthy();
      expect(reply.steps?.length).toBeGreaterThanOrEqual(1);
    }
  });

  it('scores quote intent higher for quotes than docs', () => {
    const quotes = ASSISTANT_TOPICS.find((t) => t.id === 'quotes')!;
    const docs = ASSISTANT_TOPICS.find((t) => t.id === 'docs')!;
    const q = 'how do I submit a quote for approval';
    expect(scoreTopic(q, quotes)).toBeGreaterThan(scoreTopic(q, docs));
  });
});

describe('Moneti insights intents', () => {
  it('answers cross-sell, wallet, growth, cohorts, and pitch questions', () => {
    expect(matchInsightsIntent('Who are our best cross-sell opportunities?')).toBe('cross_sell');
    expect(matchInsightsIntent('Which customers are under 50% share of wallet?')).toBe(
      'volume_wallet'
    );
    expect(matchInsightsIntent("Who's growing fastest?")).toBe('high_growth');
    expect(matchInsightsIntent('Show cohort retention')).toBe('cohorts');
    expect(matchInsightsIntent('What should I pitch to MegaCorp Enterprise?')).toBe(
      'pitch_customer'
    );

    const cross = buildAssistantReply('Who are our best cross-sell opportunities?');
    expect(cross.kind).toBe('insights');
    expect(cross.href).toContain('sales-opportunities');
    expect(cross.steps!.length).toBeGreaterThan(0);

    const wallet = buildAssistantReply('Which customers are under 50% share of wallet?');
    expect(wallet.kind).toBe('insights');
    expect(wallet.answer).toMatch(/share of wallet|50%/i);

    const growth = buildAssistantReply("Who's growing fastest?");
    expect(growth.kind).toBe('insights');
    expect(growth.href).toContain('high-revenue-growth');

    const cohorts = buildAssistantReply('Show cohort retention');
    expect(cohorts.kind).toBe('insights');
    expect(cohorts.href).toContain('customer-cohorts');

    const pitch = buildAssistantReply('What should I pitch to MegaCorp Enterprise?');
    expect(pitch.kind).toBe('insights');
    expect(pitch.answer).toMatch(/MegaCorp/i);
  });
});

describe('assistant fallback', () => {
  it('returns closest suggestions for unmatched gibberish', () => {
    const match = matchAssistantQuery('asdf qwerty zxcv purple elephant ballet');
    expect(match.kind).toBe('fallback');
    expect(match.suggestions?.length).toBeGreaterThanOrEqual(2);
    expect(match.suggestions!.length).toBeLessThanOrEqual(3);

    const reply = buildAssistantReply('asdf qwerty zxcv purple elephant ballet');
    expect(reply.kind).toBe('fallback');
    expect(reply.related?.length).toBeGreaterThanOrEqual(2);
    expect(reply.steps ?? []).toEqual([]);
    expect(reply.answer).toContain(ASSISTANT_NAME);
  });
});

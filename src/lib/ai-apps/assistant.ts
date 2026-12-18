/**
 * Moneti for Perplexity + Cognition — deterministic client-side Q&A.
 */

import {
  buildCrossSellOpportunities,
  buildHighGrowth,
  buildVolumeOpportunities,
  getSalesOpportunityHighlightSummary,
  SAMPLE_ACCOUNTS,
} from './data';
import {
  cognitionWorkedExample,
  formatPct,
  formatUsd,
  MARGIN_FLOOR,
  perplexityWorkedExample,
} from './pricing';

export const ASSISTANT_NAME = 'Moneti';
export const ASSISTANT_TAGLINE = 'AI Applications monetization copilot';

export interface AssistantTopic {
  id: string;
  title: string;
  href: string;
  ctaLabel: string;
  answer: string;
  steps: string[];
  keywords: string[];
}

export interface AssistantReply {
  kind: 'topic' | 'greeting' | 'fallback' | 'insights';
  answer: string;
  href?: string;
  ctaLabel?: string;
  steps?: string[];
  related?: { title: string; href: string }[];
}

const TOPICS: AssistantTopic[] = [
  {
    id: 'inverted',
    title: 'Which seats are margin-inverted?',
    href: '/ai-apps/insights?section=customer',
    ctaLabel: 'Open cohorts',
    answer: (() => {
      const inv = SAMPLE_ACCOUNTS.filter((a) => a.marginCohort === 'margin_inverted');
      return (
        inv.map((a) => `${a.name} (${formatPct(a.blendedGm)} GM)`).join('; ') ||
        'None in sample'
      ) + `. Flag against the ${formatPct(MARGIN_FLOOR)} deal-desk floor and route to Max / hybrid packaging.`;
    })(),
    steps: [
      '1. Open Insights → Customer → power-user cohorts.',
      '2. Filter margin-inverted seats.',
      '3. Pitch Max upgrade or Ent Hybrid with margin-aware routing.',
    ],
    keywords: ['inverted', 'margin', 'power user', 'cohort', 'pro'],
  },
  {
    id: 'hybrid',
    title: 'Show the 50-seat hybrid economics',
    href: '/ai-apps/quotes',
    ctaLabel: 'Open Quote Builder',
    answer: (() => {
      const p = perplexityWorkedExample();
      const c = cognitionWorkedExample();
      return `Perplexity: ${formatUsd(p.monthlyRevenue)}/mo → ${formatPct(p.gmWithRouting)} GM with routing (+${p.marginRecoveryPts} pts). Cognition: ${formatUsd(c.monthlyRevenue)}/mo → ${formatPct(c.gmWithRouting)} GM (+${c.marginRecoveryPts} pts).`;
    })(),
    steps: [
      '1. Open CPQ and select Perplexity or Cognition quote.',
      '2. Compare without vs with margin-aware routing.',
      '3. Submit to Deal Desk if below the 65% floor.',
    ],
    keywords: ['50-seat', 'hybrid', 'economics', 'worked', 'routing', 'quote'],
  },
  {
    id: 'budgets',
    title: 'How do hierarchical budgets work?',
    href: '/ai-apps/credits',
    ctaLabel: 'Open Credits & Budgets',
    answer:
      'Enterprise Budgets nest Account → Team → User, with repository billing rules for Devin Review triggers. Soft alerts at 50/80/100%; hard caps optional. Simulate overage at $1/100 credits or ~$2/ACU.',
    steps: [
      '1. Switch company in the sidebar.',
      '2. Inspect the budget tree and repo rules.',
      '3. Run the overage simulator.',
    ],
    keywords: ['budget', 'hierarchy', 'pool', 'acu', 'credit', 'overage', 'repo'],
  },
  {
    id: 'cross_sell',
    title: 'Who should we cross-sell?',
    href: '/ai-apps/insights?section=customer#sales-opportunities',
    ctaLabel: 'Open sales opportunities',
    answer: (() => {
      const s = getSalesOpportunityHighlightSummary(undefined, 3);
      return s.topOpportunities
        .map((o) => `${o.customerName}: ${o.detail}`)
        .join('; ');
    })(),
    steps: [
      '1. Open Insights → Customer.',
      '2. Review domain consolidation and IDE→Cloud pitches.',
      '3. Draft a hybrid quote from the opportunity.',
    ],
    keywords: ['cross-sell', 'cross sell', 'domain', 'ide', 'devin', 'opportunity'],
  },
  {
    id: 'price_book',
    title: 'Where are Dec 17, 2026 rates?',
    href: '/ai-apps/price-book',
    ctaLabel: 'Open Price Book',
    answer:
      'Price Book holds published Perplexity seats/API/tools (web_search $0.0025, sandbox $0.03/20m) and Cognition quotas/ACUs, with editable COGS for live GM.',
    steps: [
      '1. Toggle Perplexity vs Cognition.',
      '2. Edit list prices and COGS — margin recalculates.',
      '3. Review service-tier multipliers (flex/priority).',
    ],
    keywords: ['price', 'rate', 'book', 'cogs', 'sandbox', 'web_search'],
  },
  {
    id: 'sessions',
    title: 'How is COGS attributed per session?',
    href: '/ai-apps/sessions',
    ctaLabel: 'Open Sessions',
    answer:
      'Each session rolls up tokens, tool calls, 20-min sandbox blocks, and ACUs with revenue/COGS. Failed searches are zero-billed. Metadata is ZDR-safe (counts and model IDs only).',
    steps: [
      '1. Open Sessions & COGS.',
      '2. Expand a session to see child meters.',
      '3. Confirm failed events show $0 billed.',
    ],
    keywords: ['session', 'cogs', 'meter', 'zdr', 'sandbox', 'failed'],
  },
];

export const SUGGESTED_QUESTIONS = [
  'Which seats are margin-inverted?',
  'Show the 50-seat hybrid economics',
  'How do hierarchical budgets work?',
  'Who should we cross-sell?',
];

const STOP = new Set([
  'a', 'an', 'the', 'to', 'for', 'of', 'and', 'or', 'in', 'on', 'at', 'is', 'are',
  'do', 'does', 'how', 'what', 'where', 'which', 'who', 'should', 'we', 'me', 'my',
]);

function tokens(q: string): string[] {
  return q
    .toLowerCase()
    .replace(/[^a-z0-9.%+\-\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOP.has(t));
}

function scoreTopic(queryTokens: string[], topic: AssistantTopic): number {
  const hay = `${topic.title} ${topic.keywords.join(' ')} ${topic.answer}`.toLowerCase();
  let score = 0;
  for (const t of queryTokens) {
    if (topic.keywords.some((k) => k.includes(t) || t.includes(k))) score += 3;
    else if (hay.includes(t)) score += 1;
  }
  return score;
}

export function buildAssistantReply(question: string): AssistantReply {
  const q = question.trim();
  if (!q) {
    return {
      kind: 'greeting',
      answer: `I'm ${ASSISTANT_NAME} — ask about inverted seats, hybrid packaging, budgets, or Dec 17 rates.`,
      related: TOPICS.slice(0, 4).map((t) => ({ title: t.title, href: t.href })),
    };
  }

  const lower = q.toLowerCase();
  if (/^(hi|hello|hey)\b/.test(lower)) {
    return {
      kind: 'greeting',
      answer: `Hi — I'm ${ASSISTANT_NAME}, ${ASSISTANT_TAGLINE}. Try a suggested question about Perplexity or Cognition.`,
      related: TOPICS.slice(0, 4).map((t) => ({ title: t.title, href: t.href })),
    };
  }

  if (/share of wallet|sow|chatgpt|cursor|copilot|claude code/.test(lower)) {
    const vol = buildVolumeOpportunities();
    const lines = vol
      .slice(0, 3)
      .map((v) => `${v.accountName}: ${v.shareOfWallet}% SoW, ${formatUsd(v.headroomTo50)} to 50%`)
      .join('; ');
    return {
      kind: 'insights',
      answer: `Under 50% SoW: ${lines || 'none'}.`,
      href: '/ai-apps/insights?section=customer#sales-opportunities',
      ctaLabel: 'See sales opportunities',
    };
  }

  if (/high growth|growing/.test(lower)) {
    const g = buildHighGrowth();
    return {
      kind: 'insights',
      answer: g
        .map((c) => `${c.accountName} +${Math.round(c.qoqGrowth * 100)}%`)
        .join('; ') || 'none',
      href: '/ai-apps/insights?section=customer',
      ctaLabel: 'Open Customer Insights',
    };
  }

  if (/cross-?sell/.test(lower)) {
    const c = buildCrossSellOpportunities();
    return {
      kind: 'insights',
      answer: c
        .slice(0, 3)
        .map((x) => `${x.accountName}: ${x.pitch}`)
        .join('; '),
      href: '/ai-apps/insights?section=customer#sales-opportunities',
      ctaLabel: 'See cross-sell',
    };
  }

  const qTokens = tokens(q);
  const ranked = TOPICS.map((t) => ({ t, score: scoreTopic(qTokens, t) })).sort(
    (a, b) => b.score - a.score
  );
  const best = ranked[0];
  if (best && best.score >= 3) {
    return {
      kind: 'topic',
      answer: best.t.answer,
      href: best.t.href,
      ctaLabel: best.t.ctaLabel,
      steps: best.t.steps,
    };
  }

  return {
    kind: 'fallback',
    answer:
      'I can help with margin-inverted seats, 50-seat hybrid economics, budgets, sessions, and cross-sell. Try:',
    related: TOPICS.slice(0, 4).map((t) => ({ title: t.title, href: t.href })),
  };
}

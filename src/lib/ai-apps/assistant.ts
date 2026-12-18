/**
 * Moneti — per-product deterministic client-side Q&A for AI Applications demos.
 */

import type { ProductConfig, ProductId } from './product';
import { productById } from './product';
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

function taglineFor(product: ProductConfig): string {
  return `${product.name} monetization copilot`;
}

function topicsFor(product: ProductConfig): AssistantTopic[] {
  const base = product.basePath;
  const company = product.id;
  const accounts = SAMPLE_ACCOUNTS.filter((a) => a.company === company);

  if (company === 'perplexity') {
    const example = perplexityWorkedExample();
    return [
      {
        id: 'inverted',
        title: 'Which seats are margin-inverted?',
        href: `${base}/insights?section=customer`,
        ctaLabel: 'Open cohorts',
        answer: (() => {
          const inv = accounts.filter((a) => a.marginCohort === 'margin_inverted');
          return (
            inv.map((a) => `${a.name} (${formatPct(a.blendedGm)} GM)`).join('; ') ||
            'None in sample'
          ) +
            `. Flag against the ${formatPct(MARGIN_FLOOR)} deal-desk floor and route to Max / Enterprise Hybrid.`;
        })(),
        steps: [
          '1. Open Insights → Customer → power-user cohorts.',
          '2. Filter margin-inverted Pro seats.',
          '3. Pitch Max upgrade or Ent Hybrid with margin-aware routing.',
        ],
        keywords: ['inverted', 'margin', 'power user', 'cohort', 'pro', 'max'],
      },
      {
        id: 'hybrid',
        title: 'Show the 50-seat hybrid economics',
        href: `${base}/quotes`,
        ctaLabel: 'Open Quote Builder',
        answer: `Perplexity Ent Hybrid (50 seats): ${formatUsd(example.monthlyRevenue)}/mo → ${formatPct(example.gmWithRouting)} GM with routing (+${example.marginRecoveryPts} pts vs unrouted). Floor ${formatPct(MARGIN_FLOOR)}.`,
        steps: [
          '1. Open CPQ and review the Northstar hybrid quote.',
          '2. Compare without vs with margin-aware routing.',
          '3. Submit to Deal Desk if below the 65% floor.',
        ],
        keywords: ['50-seat', 'hybrid', 'economics', 'worked', 'routing', 'quote', 'enterprise'],
      },
      {
        id: 'budgets',
        title: 'How do hierarchical budgets work?',
        href: `${base}/credits`,
        ctaLabel: 'Open Credits & Budgets',
        answer:
          'Enterprise Budgets nest Account → Team → User for agent credits. Soft alerts at 50/80/100%; hard caps optional. Overage simulates at $1 per 100 credits (Pro/Max/Ent).',
        steps: [
          '1. Inspect the Northstar budget tree.',
          '2. Review soft vs hard caps.',
          '3. Run the credit overage simulator.',
        ],
        keywords: ['budget', 'hierarchy', 'pool', 'credit', 'overage', 'comet', 'sonar'],
      },
      {
        id: 'cross_sell',
        title: 'Who should we cross-sell?',
        href: `${base}/insights?section=customer#sales-opportunities`,
        ctaLabel: 'Open sales opportunities',
        answer: (() => {
          const s = getSalesOpportunityHighlightSummary('perplexity', 3);
          return s.topOpportunities.map((o) => `${o.customerName}: ${o.detail}`).join('; ');
        })(),
        steps: [
          '1. Open Insights → Customer.',
          '2. Review domain consolidation, Max upgrades, and Agent API attach.',
          '3. Draft a hybrid quote from the opportunity.',
        ],
        keywords: ['cross-sell', 'cross sell', 'domain', 'api', 'agent', 'opportunity', 'comet'],
      },
      {
        id: 'price_book',
        title: 'Where are Dec 17, 2026 rates?',
        href: `${base}/price-book`,
        ctaLabel: 'Open Price Book',
        answer:
          'Price Book holds published Perplexity seats (Pro, Max, Enterprise Pro/Max), Sonar/Agent API, web_search ($0.0025), sandbox ($0.03/20m), and Comet — with editable COGS for live GM.',
        steps: [
          '1. Edit list prices and COGS — margin recalculates.',
          '2. Review Sonar vs Agent API model rows.',
          '3. Check service-tier multipliers (flex/priority).',
        ],
        keywords: ['price', 'rate', 'book', 'cogs', 'sandbox', 'web_search', 'sonar', 'comet'],
      },
      {
        id: 'sessions',
        title: 'How is COGS attributed per session?',
        href: `${base}/sessions`,
        ctaLabel: 'Open Sessions',
        answer:
          'Each Perplexity session rolls up tokens, tool calls, and 20-min sandbox blocks with revenue/COGS. Failed searches are zero-billed. Metadata is ZDR-safe (counts and model IDs only).',
        steps: [
          '1. Open Sessions & COGS.',
          '2. Expand an Agent API session to see child meters.',
          '3. Confirm failed events show $0 billed.',
        ],
        keywords: ['session', 'cogs', 'meter', 'zdr', 'sandbox', 'failed', 'agent'],
      },
    ];
  }

  const example = cognitionWorkedExample();
  return [
    {
      id: 'inverted',
      title: 'Which seats are margin-inverted?',
      href: `${base}/insights?section=customer`,
      ctaLabel: 'Open cohorts',
      answer: (() => {
        const inv = accounts.filter((a) => a.marginCohort === 'margin_inverted');
        return (
          inv.map((a) => `${a.name} (${formatPct(a.blendedGm)} GM)`).join('; ') ||
          'None in sample'
        ) +
          `. Flag against the ${formatPct(MARGIN_FLOOR)} deal-desk floor and attach Devin Cloud / ACUs.`;
      })(),
      steps: [
        '1. Open Insights → Customer → power-user cohorts.',
        '2. Filter margin-inverted Windsurf Pro seats.',
        '3. Pitch Max, Teams hybrid, or Devin Cloud attach.',
      ],
      keywords: ['inverted', 'margin', 'power user', 'cohort', 'pro', 'windsurf', 'devin'],
    },
    {
      id: 'hybrid',
      title: 'Show the 50-seat hybrid economics',
      href: `${base}/quotes`,
      ctaLabel: 'Open Quote Builder',
      answer: `Cognition Windsurf + pooled ACUs (50 seats): ${formatUsd(example.monthlyRevenue)}/mo → ${formatPct(example.gmWithRouting)} GM with routing (+${example.marginRecoveryPts} pts). Floor ${formatPct(MARGIN_FLOOR)}.`,
      steps: [
        '1. Open CPQ and review the Helix hybrid quote.',
        '2. Compare without vs with margin-aware ACU routing.',
        '3. Submit to Deal Desk if below the 65% floor.',
      ],
      keywords: ['50-seat', 'hybrid', 'economics', 'worked', 'routing', 'quote', 'acu', 'windsurf'],
    },
    {
      id: 'budgets',
      title: 'How do hierarchical budgets work?',
      href: `${base}/credits`,
      ctaLabel: 'Open Credits & Budgets',
      answer:
        'Enterprise Budgets nest Account → Team → User for ACUs, with repository billing rules for Devin Review triggers. Soft alerts at 50/80/100%; hard caps optional. Overage ~$2/ACU.',
      steps: [
        '1. Inspect the Helix ACU budget tree.',
        '2. Review Devin Review repo billing rules.',
        '3. Run the ACU overage simulator.',
      ],
      keywords: ['budget', 'hierarchy', 'pool', 'acu', 'overage', 'repo', 'review', 'devin'],
    },
    {
      id: 'cross_sell',
      title: 'Who should we cross-sell?',
      href: `${base}/insights?section=customer#sales-opportunities`,
      ctaLabel: 'Open sales opportunities',
      answer: (() => {
        const s = getSalesOpportunityHighlightSummary('cognition', 3);
        return s.topOpportunities.map((o) => `${o.customerName}: ${o.detail}`).join('; ');
      })(),
      steps: [
        '1. Open Insights → Customer.',
        '2. Review IDE → Devin Cloud pitches and SoW vs Cursor/Copilot/Claude Code.',
        '3. Draft a hybrid quote from the opportunity.',
      ],
      keywords: ['cross-sell', 'cross sell', 'ide', 'devin', 'cloud', 'windsurf', 'opportunity'],
    },
    {
      id: 'price_book',
      title: 'Where are Dec 17, 2026 rates?',
      href: `${base}/price-book`,
      ctaLabel: 'Open Price Book',
      answer:
        'Price Book holds Cognition Windsurf quotas, Devin ACU list/COGS (~$2 overage), Devin Review triggers, and Teams hybrid seats — with editable COGS for live GM.',
      steps: [
        '1. Edit ACU and Review list prices and COGS.',
        '2. Review Windsurf Pro/Max quota envelopes.',
        '3. Check proxy model COGS (Claude / GPT).',
      ],
      keywords: ['price', 'rate', 'book', 'cogs', 'acu', 'devin', 'windsurf', 'review'],
    },
    {
      id: 'sessions',
      title: 'How is COGS attributed per session?',
      href: `${base}/sessions`,
      ctaLabel: 'Open Sessions',
      answer:
        'Each Devin/Windsurf session rolls up ACUs and Review runs with revenue/COGS. Failed agent runs are zero-billed. Metadata is ZDR-safe (counts and model IDs only).',
      steps: [
        '1. Open Sessions & COGS.',
        '2. Expand a Devin Cloud session to see ACU meters.',
        '3. Confirm failed events show $0 billed.',
      ],
      keywords: ['session', 'cogs', 'meter', 'zdr', 'acu', 'failed', 'devin', 'review'],
    },
  ];
}

export function suggestedQuestionsFor(productId: ProductId): string[] {
  if (productId === 'perplexity') {
    return [
      'Which seats are margin-inverted?',
      'Show the 50-seat hybrid economics',
      'How do hierarchical budgets work?',
      'Who should we cross-sell?',
    ];
  }
  return [
    'Which seats are margin-inverted?',
    'Show the 50-seat hybrid economics',
    'How do hierarchical budgets work?',
    'Who should we cross-sell?',
  ];
}

/** @deprecated use suggestedQuestionsFor */
export const SUGGESTED_QUESTIONS = suggestedQuestionsFor('perplexity');

const STOP = new Set([
  'a',
  'an',
  'the',
  'to',
  'for',
  'of',
  'and',
  'or',
  'in',
  'on',
  'at',
  'is',
  'are',
  'do',
  'does',
  'how',
  'what',
  'where',
  'which',
  'who',
  'should',
  'we',
  'me',
  'my',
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

export function buildAssistantReply(
  question: string,
  productId: ProductId = 'perplexity'
): AssistantReply {
  const product = productById(productId);
  const topics = topicsFor(product);
  const tagline = taglineFor(product);
  const q = question.trim();

  if (!q) {
    return {
      kind: 'greeting',
      answer: `I'm ${ASSISTANT_NAME} — ask about inverted seats, hybrid packaging, budgets, or Dec 17 ${product.name} rates.`,
      related: topics.slice(0, 4).map((t) => ({ title: t.title, href: t.href })),
    };
  }

  const lower = q.toLowerCase();
  if (/^(hi|hello|hey)\b/.test(lower)) {
    return {
      kind: 'greeting',
      answer: `Hi — I'm ${ASSISTANT_NAME}, ${tagline}. Try a suggested question about ${product.name}.`,
      related: topics.slice(0, 4).map((t) => ({ title: t.title, href: t.href })),
    };
  }

  if (/share of wallet|sow|chatgpt|cursor|copilot|claude code/.test(lower)) {
    const vol = buildVolumeOpportunities(productId);
    const lines = vol
      .slice(0, 3)
      .map((v) => `${v.accountName}: ${v.shareOfWallet}% SoW, ${formatUsd(v.headroomTo50)} to 50%`)
      .join('; ');
    return {
      kind: 'insights',
      answer: `Under 50% SoW vs ${product.sowCompetitors}: ${lines || 'none'}.`,
      href: `${product.basePath}/insights?section=customer#sales-opportunities`,
      ctaLabel: 'See sales opportunities',
    };
  }

  if (/high growth|growing/.test(lower)) {
    const g = buildHighGrowth(productId);
    return {
      kind: 'insights',
      answer:
        g.map((c) => `${c.accountName} +${Math.round(c.qoqGrowth * 100)}%`).join('; ') || 'none',
      href: `${product.basePath}/insights?section=customer`,
      ctaLabel: 'Open Customer Insights',
    };
  }

  if (/cross-?sell/.test(lower)) {
    const c = buildCrossSellOpportunities(productId);
    return {
      kind: 'insights',
      answer: c
        .slice(0, 3)
        .map((x) => `${x.accountName}: ${x.pitch}`)
        .join('; '),
      href: `${product.basePath}/insights?section=customer#sales-opportunities`,
      ctaLabel: 'See cross-sell',
    };
  }

  const qTokens = tokens(q);
  const ranked = topics.map((t) => ({ t, score: scoreTopic(qTokens, t) })).sort(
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
    answer: `I can help with ${product.name} margin-inverted seats, 50-seat hybrid economics, budgets, sessions, and cross-sell. Try:`,
    related: topics.slice(0, 4).map((t) => ({ title: t.title, href: t.href })),
  };
}

export function assistantTagline(productId: ProductId): string {
  return taglineFor(productById(productId));
}

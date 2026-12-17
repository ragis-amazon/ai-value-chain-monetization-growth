/**
 * Moneti for SpaceXAI + GrokBot — deterministic client-side Q&A.
 */

import {
  buildCrossSellOpportunities,
  buildHighGrowthCustomers,
  buildVolumeOpportunities,
  getSalesOpportunityHighlightSummary,
  SAMPLE_ACCOUNTS,
  SAMPLE_AGENT_RUNS,
} from './data';
import { formatUsd, MARGIN_FLOOR, rollupAgentRun, formatPct } from './pricing';

export const ASSISTANT_NAME = 'Moneti';
export const ASSISTANT_TAGLINE = 'SpaceXAI + GrokBot monetization copilot';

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
    id: 'pools',
    title: 'Which teams should move to a pool?',
    href: '/frontier/plans',
    ctaLabel: 'Open Plans & Pools',
    answer:
      'Prioritize Teams accounts that exhaust weekly seat pools, buy Additional Usage often, or already use API + seats. Helix Analytics (91% utilization) and Pixel Forge (88%) are strong Pooled Teams candidates; Nova Robotics already belongs on an Enterprise Pool.',
    steps: [
      '1. Open Plans, Seats & Pools and review the Pooled Teams add-on.',
      '2. Check Wallet pool utilization per account.',
      '3. Draft an Enterprise quote when annual list approaches $250k (Tier 2).',
    ],
    keywords: [
      'pool',
      'teams',
      'pooled',
      'which teams',
      'move to a pool',
      'utilization',
      'exhaust',
    ],
  },
  {
    id: 'routines_margin',
    title: 'Which routines run below margin?',
    href: '/frontier/agent-runs',
    ctaLabel: 'Open Agent Run Explorer',
    answer: (() => {
      const below = SAMPLE_AGENT_RUNS.filter((r) => rollupAgentRun(r).belowFloor);
      if (below.length === 0) {
        return `All sample routines clear the ${formatPct(MARGIN_FLOOR)} margin floor — still review box-minute heavy children.`;
      }
      return below
        .map((r) => {
          const roll = rollupAgentRun(r);
          return `${r.routineName} (${formatPct(roll.margin)} GM)`;
        })
        .join('; ') + `. Flagged against the ${formatPct(MARGIN_FLOOR)} floor — simulate a routine cap before GA.`;
    })(),
    steps: [
      '1. Expand the routine in Agent Run Explorer.',
      '2. Inspect children with low GM (often box-minutes or Fast tokens).',
      '3. Simulate a credit cap and attach it as a Deal Desk condition on the quote.',
    ],
    keywords: [
      'routine',
      'margin',
      'below margin',
      'agent',
      'floor',
      'box-minute',
      'cogs',
    ],
  },
  {
    id: 'draft_quote',
    title: 'Draft a quote for this account',
    href: '/frontier/quotes',
    ctaLabel: 'Open Quote Builder',
    answer:
      'Nova Robotics default scenario: 150 Premium / 40 Super / 10 Ultra seats + API/agent consumption ≈ $37,440/mo ($449k/yr list) → Tier 2 (8%) → ~$413k commit at ~41.6% GM. If you deepen agent discounts and breach 40%, route to Deal Desk with a routine-cap condition.',
    steps: [
      '1. Open Enterprise Quote Builder (pre-filled with 150/40/10).',
      '2. Adjust tokens, tools, seats and agent-run monthly list.',
      '3. Watch the live margin panel and ladder tier; submit to Deal Desk if below floor.',
    ],
    keywords: ['quote', 'draft', 'cpq', 'deal desk', 'nova', 'commit', 'ladder'],
  },
  {
    id: 'wallet',
    title: 'How does the unified wallet draw down?',
    href: '/frontier/wallet',
    ctaLabel: 'Open Unified Wallet',
    answer:
      'One balance across API + Grok Build + Grok Bot + X Subscription. Drawdown order is fixed: seat weekly pool → enterprise pool → prepaid Additional Usage → overage at contract rate. Every line stays at list for transparency; the commit discount settles on the pool.',
    steps: [
      '1. Select an account in the Unified Credit Wallet.',
      '2. Inspect sub-wallets and the burn-down by surface.',
      '3. Configure Auto Top-up and per-routine spend caps.',
    ],
    keywords: ['wallet', 'drawdown', 'balance', 'credit', 'prepaid', 'overage', 'order'],
  },
  {
    id: 'price_book',
    title: 'Where are Dec 17, 2026 rates?',
    href: '/frontier/price-book',
    ctaLabel: 'Open Price Book',
    answer:
      'Frontier Price Book holds published grok-4.7/4.6/4.5/4.3 token rates, long-context 2x, Batch −20%, Priority 2x, US regional 1.1x, Fast 2x, tools/media/voice/storage, plus editable COGS for live GM.',
    steps: [
      '1. Edit list prices and COGS — margin recalculates live.',
      '2. Review the modifier stack order.',
      '3. Switch to the draft book and set an effective date.',
    ],
    keywords: ['price', 'rate', 'book', 'grok-4.7', 'batch', 'modifier', 'cogs'],
  },
  {
    id: 'cross_sell',
    title: 'Who should we cross-sell?',
    href: '/frontier/insights?section=customer#sales-opportunities',
    ctaLabel: 'Open Customer Insights',
    answer: (() => {
      const summary = getSalesOpportunityHighlightSummary(3);
      const top = summary.topOpportunities
        .map((o) => `${o.customerName} (${o.detail})`)
        .join('; ');
      return `${summary.crossSellCustomerCount} cross-sell plays, ${summary.volumeCustomerCount} under 50% SoW, ${summary.highGrowthCustomerCount} high-growth. Top: ${top}.`;
    })(),
    steps: [
      '1. Open Products & Customer Insights → Customer.',
      '2. Review the cross-sell adoption matrix.',
      '3. Pitch Enterprise Pool where API + seats already coexist.',
    ],
    keywords: ['cross-sell', 'cross sell', 'insights', 'opportunity', 'share of wallet'],
  },
  {
    id: 'billing',
    title: 'How do chargebacks work?',
    href: '/frontier/billing',
    ctaLabel: 'Open Invoices',
    answer:
      'Invoices show seat lines in advance, rated usage in arrears, and pool drawdowns at list for transparency. Billing groups map teams, departments or bots for internal chargebacks; app-store channels reconcile Apple/Google fees.',
    steps: [
      '1. Open Invoices & Chargebacks.',
      '2. Filter by billing group or channel.',
      '3. Compare list vs billed on pool drawdown lines.',
    ],
    keywords: ['invoice', 'billing', 'chargeback', 'app store', 'drawdown'],
  },
];

export const SUGGESTED_QUESTIONS = [
  'Which teams should move to a pool?',
  'Which routines run below margin?',
  'Draft a quote for this account',
  'How does the unified wallet draw down?',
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
  // Phrase boosts
  const q = queryTokens.join(' ');
  for (const k of topic.keywords) {
    if (k.includes(' ') && q.includes(k.replace(/\s+/g, ' '))) score += 5;
  }
  return score;
}

export function buildAssistantReply(question: string): AssistantReply {
  const q = question.trim();
  if (!q) {
    return {
      kind: 'greeting',
      answer: `I'm ${ASSISTANT_NAME} — ask about pools, routines, quotes, wallets or Dec 17 rates.`,
      related: TOPICS.slice(0, 4).map((t) => ({ title: t.title, href: t.href })),
    };
  }

  const lower = q.toLowerCase();
  if (/^(hi|hello|hey)\b/.test(lower)) {
    return {
      kind: 'greeting',
      answer: `Hi — I'm ${ASSISTANT_NAME}, ${ASSISTANT_TAGLINE}. Try a suggested question or ask about Nova Robotics, margin floors or drawdown order.`,
      related: TOPICS.slice(0, 4).map((t) => ({ title: t.title, href: t.href })),
    };
  }

  // Insights-style dynamic answers
  if (/share of wallet|sow|openai|anthropic|google/.test(lower)) {
    const vol = buildVolumeOpportunities();
    const lines = vol
      .slice(0, 3)
      .map((v) => `${v.accountName}: ${v.shareOfWallet}% SoW, ${formatUsd(v.headroomTo50)} to 50%`)
      .join('; ');
    return {
      kind: 'insights',
      answer: `Accounts under 50% share of wallet: ${lines || 'none in sample'}.`,
      href: '/frontier/insights?section=customer#sales-opportunities',
      ctaLabel: 'See sales opportunities',
    };
  }

  if (/high growth|fastest|growing/.test(lower)) {
    const g = buildHighGrowthCustomers();
    const lines = g
      .map((c) => `${c.accountName} +${Math.round(c.qoqGrowth * 100)}% (${formatUsd(c.absoluteGrowth)})`)
      .join('; ');
    return {
      kind: 'insights',
      answer: `High-growth (≥25% QoQ): ${lines || 'none'}.`,
      href: '/frontier/insights?section=customer',
      ctaLabel: 'Open Customer Insights',
    };
  }

  if (/cross-?sell|attach|adoption matrix/.test(lower)) {
    const c = buildCrossSellOpportunities();
    const lines = c
      .slice(0, 3)
      .map((x) => `${x.accountName}: ${x.pitch} (~${formatUsd(x.incrementalMrr)}/mo)`)
      .join('; ');
    return {
      kind: 'insights',
      answer: lines || 'All sample accounts already cover key surfaces.',
      href: '/frontier/insights?section=customer#sales-opportunities',
      ctaLabel: 'See cross-sell matrix',
    };
  }

  if (/accounts?|nova|helix|lumen|orbit|pixel/.test(lower) && /pool|wallet|mrr/.test(lower)) {
    const hit = SAMPLE_ACCOUNTS.find((a) => lower.includes(a.name.split(' ')[0]!.toLowerCase()));
    if (hit) {
      return {
        kind: 'insights',
        answer: `${hit.name}: ${formatUsd(hit.mrr)} MRR, ${hit.shareOfWallet}% SoW, pool utilization ${Math.round(hit.poolUtilization * 100)}%, surfaces: ${hit.surfaces.join(', ')}.`,
        href: '/frontier/wallet',
        ctaLabel: 'Inspect wallet',
      };
    }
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
      "I can help with pools, routine margins, Enterprise quotes, the unified wallet, Dec 17 rate cards, and sales opportunities. Try one of these:",
    related: TOPICS.slice(0, 4).map((t) => ({ title: t.title, href: t.href })),
  };
}

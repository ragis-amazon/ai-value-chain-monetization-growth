/**
 * Moneti for Nebius — deterministic client-side Q&A scoped to the hyperscaler demo.
 */

import {
  accountsMissingTokenFactory,
  accountsUnderReservationUtil,
  buildCrossSell,
  buildHighGrowth,
  buildVolumeOpportunities,
  getSalesOpportunityHighlightSummary,
  SAMPLE_ACCOUNTS,
} from './data';
import {
  formatPct,
  formatUsd,
  MARGIN_FLOOR,
  ON_DEMAND,
  unifiedCommitWorkedExample,
} from './pricing';
import { NEBIUS_PRODUCT } from './product';

export const ASSISTANT_NAME = 'Moneti';
export const ASSISTANT_TAGLINE = 'Nebius monetization copilot';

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

const BASE = NEBIUS_PRODUCT.basePath;

const TOPICS: AssistantTopic[] = [
  {
    id: 'underutilized',
    title: 'Which reserved customers are under 60% utilized?',
    href: `${BASE}/capacity`,
    ctaLabel: 'Open Capacity & Reservations',
    answer: (() => {
      const low = accountsUnderReservationUtil(0.6);
      const lines =
        low
          .map(
            (a) =>
              `${a.name} (${Math.round(a.reservationUtilization * 100)}% of ${a.reservedGpus} ${a.gpuPlatform})`
          )
          .join('; ') || 'none in sample';
      return `Reserved accounts under 60% utilization: ${lines}. Idle reserved GPUs still bill at the committed rate — right-size at renewal or lend idle hours to spot.`;
    })(),
    steps: [
      '1. Open Capacity & Reservations and sort by utilization.',
      '2. Inspect idle reserved GPU-hours on Meridian Labs.',
      '3. Flag the account before the next commit true-up.',
    ],
    keywords: [
      'underutilized',
      'utilization',
      'reservation',
      'reserved',
      'idle',
      '60%',
      'stranded',
      'capacity',
    ],
  },
  {
    id: 'unified_commit',
    title: 'Show unified commit economics',
    href: `${BASE}/quotes`,
    ctaLabel: 'Open Quote Builder',
    answer: (() => {
      const e = unifiedCommitWorkedExample();
      return `Apex Training 256 H200 unified commit: ${formatUsd(e.monthlyTotal)}/mo at ${formatPct(e.projectedGm)} GM (floor ${formatPct(MARGIN_FLOOR)}). Customer saves ${formatUsd(e.savings)} vs all on-demand (${formatPct(e.savingsPct)}). Effective ${formatUsd(e.effectivePerGpuHour, 2)}/GPU-hr used; break-even utilization ${formatPct(e.breakEvenUtilization)}.`;
    })(),
    steps: [
      '1. Open CPQ and review the Apex 256-H200 quote (12 months, 25% off, 50% prepay).',
      '2. Toggle spot burst and cross-product discounts.',
      '3. Submit to Deal Desk if projected GM is below the 40% floor.',
    ],
    keywords: [
      'unified',
      'commit',
      'economics',
      'worked',
      'quote',
      '256',
      'h200',
      'prepay',
      'ladder',
    ],
  },
  {
    id: 'token_factory_gap',
    title: 'Who lacks Token Factory?',
    href: `${BASE}/insights?section=customer#sales-opportunities`,
    ctaLabel: 'Open sales opportunities',
    answer: (() => {
      const missing = accountsMissingTokenFactory();
      const names = missing.map((a) => a.name).join('; ') || 'none in sample';
      return `GPU / AI Cloud accounts without Token Factory: ${names}. Pitch a shared wallet so inference and reserved clusters draw the same commit.`;
    })(),
    steps: [
      '1. Open Insights → Customer → sales opportunities.',
      '2. Filter AI Cloud accounts missing Token Factory.',
      '3. Attach Token Factory on the unified commit quote.',
    ],
    keywords: [
      'token factory',
      'token',
      'lacks',
      'missing',
      'inference',
      'attach',
      'who',
      'h100',
    ],
  },
  {
    id: 'price_book',
    title: 'Where are the price book rates?',
    href: `${BASE}/price-book`,
    ctaLabel: 'Open Price Book',
    answer: `Published on-demand: H100 ${formatUsd(ON_DEMAND.H100!, 2)}, H200 ${formatUsd(ON_DEMAND.H200!, 2)}, B200 ${formatUsd(ON_DEMAND.B200!, 2)}, B300 ${formatUsd(ON_DEMAND.B300!, 2)}, L40S from ${formatUsd(ON_DEMAND.L40S!, 2)}, RTX PRO 6000 ${formatUsd(ON_DEMAND.RTX_PRO_6000!, 2)}. Spot floors H100/H200 from $0.79, B200/B300 from $0.99. Shared Filesystem $0.08/GiB-mo; WEKA $0.10. Token Factory Nemotron-3-Nano $0.06/$0.24 per 1M.`,
    steps: [
      '1. Edit GPU list prices and COGS — margin recalculates.',
      '2. Review spot floors and L40S flat preemptible rates.',
      '3. Check Token Factory per-1M input/output rows.',
    ],
    keywords: ['price', 'rate', 'book', 'cogs', 'h200', 'spot', 'storage', 'on-demand'],
  },
  {
    id: 'cross_sell',
    title: 'Who should we cross-sell?',
    href: `${BASE}/insights?section=customer#sales-opportunities`,
    ctaLabel: 'Open Customer Insights',
    answer: (() => {
      const s = getSalesOpportunityHighlightSummary(3);
      return s.topOpportunities.map((o) => `${o.customerName}: ${o.detail}`).join('; ');
    })(),
    steps: [
      '1. Open Insights → Customer.',
      '2. Review storage attach, Token Factory attach, and reserved upgrades.',
      '3. Draft a unified commit from the opportunity.',
    ],
    keywords: ['cross-sell', 'cross sell', 'storage', 'opportunity', 'attach', 'weka'],
  },
];

export const SUGGESTED_QUESTIONS = [
  'Which reserved customers are under 60% utilized?',
  'Show unified commit economics',
  'Who lacks Token Factory?',
  'Where are the price book rates?',
];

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
  const q = queryTokens.join(' ');
  for (const k of topic.keywords) {
    if (k.includes(' ') && q.includes(k)) score += 5;
  }
  return score;
}

export function buildAssistantReply(question: string): AssistantReply {
  const q = question.trim();
  if (!q) {
    return {
      kind: 'greeting',
      answer: `I'm ${ASSISTANT_NAME} — ask about underutilized reservations, unified commit economics, Token Factory attach, or Nebius price-book rates.`,
      related: TOPICS.slice(0, 4).map((t) => ({ title: t.title, href: t.href })),
    };
  }

  const lower = q.toLowerCase();
  if (/^(hi|hello|hey)\b/.test(lower)) {
    return {
      kind: 'greeting',
      answer: `Hi — I'm ${ASSISTANT_NAME}, ${ASSISTANT_TAGLINE}. Try a suggested question about reservations, commits, or Token Factory.`,
      related: TOPICS.slice(0, 4).map((t) => ({ title: t.title, href: t.href })),
    };
  }

  if (/share of wallet|sow|coreweave|lambda/.test(lower)) {
    const vol = buildVolumeOpportunities();
    const lines = vol
      .slice(0, 3)
      .map((v) => `${v.accountName}: ${v.shareOfWallet}% SoW, ${formatUsd(v.headroomTo50)} to 50%`)
      .join('; ');
    return {
      kind: 'insights',
      answer: `Under 50% SoW vs ${NEBIUS_PRODUCT.sowCompetitors}: ${lines || 'none'}.`,
      href: `${BASE}/insights?section=customer#sales-opportunities`,
      ctaLabel: 'See sales opportunities',
    };
  }

  if (/high growth|growing/.test(lower)) {
    const g = buildHighGrowth();
    return {
      kind: 'insights',
      answer:
        g.map((c) => `${c.accountName} +${Math.round(c.qoqGrowth * 100)}%`).join('; ') || 'none',
      href: `${BASE}/insights?section=customer`,
      ctaLabel: 'Open Customer Insights',
    };
  }

  if (/cross-?sell/.test(lower)) {
    const c = buildCrossSell();
    return {
      kind: 'insights',
      answer: c
        .slice(0, 3)
        .map((x) => `${x.accountName}: ${x.pitch}`)
        .join('; '),
      href: `${BASE}/insights?section=customer#sales-opportunities`,
      ctaLabel: 'See cross-sell',
    };
  }

  if (/accounts?|apex|meridian|polar|cascade/.test(lower) && /util|mrr|reserv/.test(lower)) {
    const hit = SAMPLE_ACCOUNTS.find((a) => lower.includes(a.name.split(' ')[0]!.toLowerCase()));
    if (hit) {
      return {
        kind: 'insights',
        answer: `${hit.name}: ${formatUsd(hit.mrr)} MRR, ${hit.shareOfWallet}% SoW, reservation utilization ${Math.round(hit.reservationUtilization * 100)}%, surfaces: ${hit.surfaces.join(', ')}.`,
        href: `${BASE}/capacity`,
        ctaLabel: 'Inspect capacity',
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
      'I can help with underutilized reservations, unified commit economics, Token Factory gaps, price-book rates, and sales opportunities. Try:',
    related: TOPICS.slice(0, 4).map((t) => ({ title: t.title, href: t.href })),
  };
}

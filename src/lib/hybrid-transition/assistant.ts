import { getCompany, portfolioGrossMarginPct, readinessPct } from './data';
import type { CompanyId } from './types';

export const ASSISTANT_NAME = 'Moneti';

export const SUGGESTED_QUESTIONS = [
  'Which accounts are negative-margin right now?',
  'What is our shadow-vs-live match rate?',
  'When does PEPM bundling break?',
  'Which migration phase are we in?',
] as const;

export type AssistantReply = {
  answer: string;
  href?: string;
  ctaLabel?: string;
  kind?: 'topic' | 'fallback';
  steps?: string[];
  related?: { title: string; href: string }[];
};

export const ASSISTANT_TAGLINE = 'Hybrid transition monetization copilot';

function path(companyId: CompanyId, page: string) {
  return `/hybrid-transition/${page}?company=${companyId}`;
}

export function buildAssistantReply(raw: string, companyId: CompanyId): AssistantReply {
  const q = raw.trim().toLowerCase();
  const company = getCompany(companyId);
  const gm = portfolioGrossMarginPct(companyId);
  const ready = readinessPct(companyId);

  if (!q) {
    return {
      answer: `Ask me about ${company.name}'s hybrid transition — margin, packaging, credits, or migration.`,
      kind: 'fallback',
    };
  }

  if (q.includes('negative') || q.includes('margin') || q.includes('cogs')) {
    return {
      answer: `${company.name} portfolio AI gross margin is about ${gm}% in this demo seed (illustrative). Open Unit Cost to sort negative-margin power users and try the model-swap slider.`,
      href: path(companyId, 'unit-cost'),
      ctaLabel: 'Open Unit Cost & Margin',
      kind: 'topic',
    };
  }

  if (q.includes('shadow') || q.includes('reconcil') || q.includes('99.95') || q.includes('invoice')) {
    return {
      answer: `Shadow-vs-live reconciliation is the Phase 1 exit gate (>99.95% match). Dual-Stack Billing shows per-account diffs and the ASC 606 waterfall for ${company.name}.`,
      href: path(companyId, 'billing'),
      ctaLabel: 'Open Dual-Stack Billing',
      kind: 'topic',
    };
  }

  if (
    q.includes('pepm') ||
    q.includes('bundle') ||
    q.includes('gusto') ||
    q.includes('rippling') ||
    q.includes('packag')
  ) {
    return {
      answer: `The Packaging Simulator includes a 4th “Bundled into PEPM” option. Below ~48% AI GM, bundling fails and metering becomes necessary — useful contrast to ${company.name}'s hybrid path.`,
      href: path(companyId, 'packaging'),
      ctaLabel: 'Open Packaging Simulator',
      kind: 'topic',
    };
  }

  if (
    q.includes('phase') ||
    q.includes('migrat') ||
    q.includes('grandparent') ||
    q.includes('grandfather') ||
    q.includes('cutover')
  ) {
    return {
      answer: `${company.name} readiness is ~${ready}% in this demo. Migration Planner tracks all six phases (Assessment → Decommission) with entry/exit criteria and current-vs-proposed stack (${company.billingStack}).`,
      href: path(companyId, 'migration'),
      ctaLabel: 'Open Migration Planner',
      kind: 'topic',
    };
  }

  if (q.includes('credit') || q.includes('cap') || q.includes('spend') || q.includes('ledger')) {
    return {
      answer: `Credit Ledger shows real-time pool drawdown, soft alerts, and hard caps for ${company.name}. Adjust soft-alert % and exchange rates in Credits & Caps.`,
      href: path(companyId, 'credits'),
      ctaLabel: 'Open Credits & Caps',
      kind: 'topic',
    };
  }

  if (q.includes('quote') || q.includes('cpq') || q.includes('comp') || q.includes('deal')) {
    return {
      answer: `Hybrid Quoting sits beside Salesforce CPQ: seat + commit + drawdown + overage with a live margin badge and booking-vs-drawdown comp split for ${company.name}.`,
      href: path(companyId, 'quotes'),
      ctaLabel: 'Open Hybrid Quoting',
      kind: 'topic',
    };
  }

  return {
    answer: `I can help with ${company.name}'s unit economics, packaging (including PEPM bundling), credits, hybrid quotes, dual-stack billing, or the 6-phase migration.`,
    kind: 'fallback',
    related: [
      { title: 'Dashboard', href: path(companyId, 'dashboard') },
      { title: 'Unit Cost', href: path(companyId, 'unit-cost') },
      { title: 'Migration', href: path(companyId, 'migration') },
    ],
  };
}

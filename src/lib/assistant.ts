/**
 * Moneti — client-side monetization copilot.
 * Keyword/synonym intent matching + walkthrough KB + insights answers from src/lib/insights.ts.
 * No LLM — deterministic scoring only.
 */

import { SAMPLE_CUSTOMERS } from '@/lib/data';
import {
  SHARE_OF_WALLET_THRESHOLD,
  buildCrossSellOpportunities,
  buildHighGrowthCustomers,
  buildNrrCohorts,
  buildVolumeGrowthOpportunities,
  getSalesOpportunityHighlightSummary,
} from '@/lib/insights';

export const ASSISTANT_NAME = 'Moneti';
export const ASSISTANT_TAGLINE = 'your monetization copilot';

export interface AssistantTopic {
  id: string;
  /** Short label for chips / fallbacks */
  title: string;
  href: string;
  /** CTA button label on the reply */
  ctaLabel: string;
  /** One-sentence answer */
  answer: string;
  /** Concrete UI steps on the target page */
  steps: string[];
  /** Keywords / phrases that boost this topic */
  keywords: string[];
}

export interface AssistantMatch {
  kind: 'topic' | 'greeting' | 'fallback' | 'insights';
  topic?: AssistantTopic;
  /** Closest topics when unmatched */
  suggestions?: AssistantTopic[];
  /** Insights intent id when kind === 'insights' */
  insightsIntent?: InsightsIntent;
  score: number;
}

export type InsightsIntent =
  | 'cross_sell'
  | 'volume_wallet'
  | 'high_growth'
  | 'cohorts'
  | 'pitch_customer';

export interface AssistantReply {
  kind: 'topic' | 'greeting' | 'fallback' | 'insights';
  answer: string;
  href?: string;
  ctaLabel?: string;
  steps?: string[];
  /** Related topics for greeting/fallback */
  related?: { title: string; href: string }[];
}

const STOP_WORDS = new Set([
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
  'when',
  'why',
  'can',
  'i',
  'me',
  'my',
  'we',
  'you',
  'with',
  'from',
  'this',
  'that',
  'it',
  'please',
  'show',
  'tell',
  'about',
  'help',
]);

/** Normalize for matching: lowercase, strip punctuation, collapse spaces. */
export function normalizeQuery(input: string): string {
  return input
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/[^a-z0-9\s/-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function tokenize(input: string): string[] {
  return normalizeQuery(input)
    .split(' ')
    .filter((t) => t.length > 1 && !STOP_WORDS.has(t));
}

/** Simple Levenshtein distance for short fuzzy keyword matches. */
export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 0; i < a.length; i++) {
    let prev = i + 1;
    for (let j = 0; j < b.length; j++) {
      const cur =
        a[i] === b[j] ? row[j]! : 1 + Math.min(row[j]!, row[j + 1]!, prev);
      row[j] = prev;
      prev = cur;
    }
    row[b.length] = prev;
  }
  return row[b.length]!;
}

function keywordHits(normalizedQuery: string, tokens: string[], keyword: string): number {
  const kw = normalizeQuery(keyword);
  if (!kw) return 0;
  const parts = kw.split(' ').filter(Boolean);

  // Multi-word: require the full phrase in the query, or every content part in tokens.
  // No partial credit — otherwise "pricing" alone pumps every "pricing …" keyword.
  if (parts.length > 1) {
    if (normalizedQuery.includes(kw)) return 1;
    const contentParts = parts.filter((p) => !STOP_WORDS.has(p) && p.length > 1);
    const required = contentParts.length > 0 ? contentParts : parts;
    const allPresent = required.every(
      (part) =>
        tokens.some((t) => t === part) ||
        (part.length >= 4 &&
          tokens.some((t) => t.length >= 4 && levenshtein(t, part) <= 1))
    );
    return allPresent ? 0.9 : 0;
  }

  const k = parts[0]!;
  for (const t of tokens) {
    if (t === k) return 1;
    if (t.length >= 4 && k.length >= 4 && (t.includes(k) || k.includes(t))) return 0.85;
    if (t.length >= 4 && k.length >= 4 && levenshtein(t, k) <= 1) return 0.7;
  }
  return 0;
}

export function scoreTopic(query: string, topic: AssistantTopic): number {
  const normalized = normalizeQuery(query);
  const tokens = tokenize(query);
  if (!normalized) return 0;

  let score = 0;

  // Title phrase bonus
  const titleNorm = normalizeQuery(topic.title);
  if (normalized.includes(titleNorm) || titleNorm.includes(normalized)) {
    score += 4;
  }

  // Path / route bonus
  const routeToken = topic.href.replace(/^\//, '');
  if (normalized.includes(routeToken) || tokens.includes(routeToken)) {
    score += 3;
  }

  for (const kw of topic.keywords) {
    const hit = keywordHits(normalized, tokens, kw);
    if (hit <= 0) continue;
    // Longer / more specific keywords weigh more
    const weight = 1 + Math.min(2, kw.split(' ').length * 0.5);
    score += hit * weight;
  }

  // Soft boost if answer/title tokens overlap query
  for (const t of tokenize(topic.title)) {
    if (tokens.includes(t)) score += 0.35;
  }

  return score;
}

export const ASSISTANT_TOPICS: AssistantTopic[] = [
  {
    id: 'quotes',
    title: 'Build a quote (CPQ)',
    href: '/quotes',
    ctaLabel: 'Open Quotes (CPQ)',
    answer:
      'Use Custom Quotes (CPQ) to pick a customer, add catalog lines, set commit/discount, then submit for approval or signature.',
    steps: [
      'Open Quotes (CPQ) from the sidebar.',
      'Under Create Quote for, choose a customer (e.g. MegaCorp Enterprise).',
      'In Line Items, use Quick add or the catalog picker to add products, commits, or reserved capacity.',
      'Set Commit Term and Overall Discount % in the quote sidebar; watch Approval Required and margin guidance.',
      'Click Submit for Approval (or Submit Quote if auto-approved), then Approve (Deal Desk) or Sign when ready.',
    ],
    keywords: [
      'quote',
      'quotes',
      'cpq',
      'deal',
      'create quote',
      'build a quote',
      'approval',
      'submit for approval',
      'sign quote',
      'line items',
      'commit',
      'enterprise deal',
      'megacorp',
      'discount',
      'tcv',
    ],
  },
  {
    id: 'pricing-admin',
    title: 'Change GPU prices & margins',
    href: '/pricing-admin',
    ctaLabel: 'Open Pricing & Margin Manager',
    answer:
      'Pricing & Margin Manager is where you edit list prices, discount floors, COGS, and margin analytics that flow into Quotes and Billing.',
    steps: [
      'Open Pricing & Margin Manager in the sidebar.',
      'On the Manage Pricing tab, filter by product family and click Edit on a SKU (e.g. H100) to save a Draft.',
      'Publish the draft (Approve & publish) so the live Price Book updates.',
      'Open Discount Settings to adjust approval tiers and margin floors.',
      'Use the Costs tab for GPU $/hr and utilization, then Product Margin / Customer Margin for analytics.',
    ],
    keywords: [
      'gpu price',
      'gpu prices',
      'margin',
      'margins',
      'cogs',
      'pricing admin',
      'pricing & margin',
      'pricing and margin',
      'manage pricing',
      'discount settings',
      'discount floor',
      'change price',
      'edit price',
      'list price',
      'h100',
      'utilization',
      'gross margin',
    ],
  },
  {
    id: 'price-book',
    title: 'Browse the Price Book',
    href: '/price-book',
    ctaLabel: 'Open Price Book',
    answer:
      'The Price Book & Catalog shows meters, GPU and Model API rates, plans, promotions, and bundles in one place.',
    steps: [
      'Open Price Book from the sidebar.',
      'Optionally switch Display Currency (USD / EUR / GBP) at the top.',
      'Scroll Dedicated Inference (GPU) or Model APIs tables; use Edit on a row to change a list price.',
      'Review Plans & Packaging, Promotions, Bundles, and Discount Schedules further down the page.',
      'Check COGS & Margin columns on rate rows for illustrative unit economics.',
    ],
    keywords: [
      'price book',
      'catalog',
      'rate card',
      'rates',
      'meters',
      'model api',
      'model apis',
      'dedicated inference',
      'promotion',
      'promotions',
      'bundle',
      'bundles',
      'sku',
      'list rates',
    ],
  },
  {
    id: 'billing',
    title: 'Billing & metering',
    href: '/billing',
    ctaLabel: 'Open Usage & Billing',
    answer:
      'Usage & Billing lets you simulate usage, watch the credit ledger, draw down commits, and generate invoices.',
    steps: [
      'Open Usage & Billing and select a customer at the top.',
      'In Simulate Usage, set GPU minutes (and other meters) then run the simulation.',
      'Review Credit Ledger and Rated Usage for the period.',
      'Click Generate Invoice to apply credits/commit then bill overage.',
      'Explore Plan Changes & Proration and Credit Notes for mid-term changes and disputes.',
    ],
    keywords: [
      'billing',
      'invoice',
      'invoices',
      'metering',
      'meter',
      'usage',
      'simulate usage',
      'generate invoice',
      'credit ledger',
      'credits',
      'drawdown',
      'overage',
      'proration',
      'rated usage',
    ],
  },
  {
    id: 'onboarding',
    title: 'Onboard existing customers',
    href: '/onboarding',
    ctaLabel: 'Open Client Onboarding',
    answer:
      'Client Onboarding walks through pricing templates, CSV imports, shadow billing, sales setup, self-serve, and metering.',
    steps: [
      'Open Onboarding and check Readiness score, Time to first invoice, and Remaining steps.',
      'Select the Existing customers track (or Pricing setup for templates/CSV).',
      'Load or upload a customers CSV, resolve dedupe/validation, then Import.',
      'Run Shadow billing (Matched period vs Inject token drift) and Approve cutover when variance < 1%.',
      'Complete Sales, New customers, and Metering tracks using their checklists.',
    ],
    keywords: [
      'onboard',
      'onboarding',
      'import customers',
      'existing customers',
      'csv',
      'shadow billing',
      'cutover',
      'migrate',
      'migration',
      'time to first invoice',
      'pricing template',
      'metering track',
    ],
  },
  {
    id: 'onboarding-pricing',
    title: 'Onboarding: pricing setup',
    href: '/onboarding',
    ctaLabel: 'Open Pricing setup track',
    answer:
      'The Pricing setup track starts from inference templates or a price-list CSV, then maps columns and previews the price book.',
    steps: [
      'Open Onboarding and select the Pricing setup track.',
      'Choose an Inference pricing template (Dedicated GPU, Model APIs, or Hybrid).',
      'Click Load template CSV or Upload CSV, then adjust Column mapping.',
      'Fix any Validation errors, review Price book preview, then Apply to live price book.',
    ],
    keywords: [
      'pricing setup',
      'pricing template',
      'import price list',
      'price list csv',
      'column mapping',
    ],
  },
  {
    id: 'onboarding-metering',
    title: 'Onboarding: metering',
    href: '/onboarding',
    ctaLabel: 'Open Metering track',
    answer:
      'The Metering track connects usage sources, validates test events with transaction_id, and shows a live deduped stream.',
    steps: [
      'Open Onboarding → Metering track.',
      'Pick a usage source card (SDK, API/webhook, S3, or OpenTelemetry).',
      'Edit the Test event validator JSON (keep transaction_id) and Send to live stream.',
      'Confirm Live event stream notes Accepted vs Dedupe hit, then Enable live ingestion.',
    ],
    keywords: [
      'metering onboarding',
      'test event',
      'transaction_id',
      'otel',
      'webhook events',
      'live event stream',
      'idempotent',
    ],
  },
  {
    id: 'onboarding-sales',
    title: 'Onboarding: sales team',
    href: '/onboarding',
    ctaLabel: 'Open Sales team track',
    answer:
      'The Sales team track invites reps, sets discount approval limits, reviews the quote playbook, and finishes with a sandbox quote.',
    steps: [
      'Open Onboarding and select the Sales team track.',
      'Invite sales reps and Assign roles & discount approval limits.',
      'Review quote playbook (list → plan → promo → commit).',
      'Complete the sandbox quote exercise checklist item.',
    ],
    keywords: [
      'sales team',
      'invite sales',
      'sales reps',
      'discount approval limits',
      'quote playbook',
      'sandbox quote',
      'onboarding sales',
    ],
  },
  {
    id: 'onboarding-new-customers',
    title: 'Onboarding: new customers',
    href: '/onboarding',
    ctaLabel: 'Open New customers track',
    answer:
      'The New customers track covers self-serve signup, hosted pricing page, free credits, and dry-running time-to-first-invoice.',
    steps: [
      'Open Onboarding and select the New customers track.',
      'Publish hosted pricing page preview.',
      'Configure signup → plan picker flow and free-credit / usage alert thresholds.',
      'Dry-run the time-to-first-invoice path, then check Remaining steps / TTFI on the overview.',
    ],
    keywords: [
      'new customers',
      'self serve',
      'self-serve',
      'hosted pricing',
      'signup',
      'plan picker',
      'free credit',
      'time to first invoice',
      'onboarding new',
    ],
  },
  {
    id: 'product-launch',
    title: 'Launch a new product',
    href: '/product-launch',
    ctaLabel: 'Open New Product Launch (GTM)',
    answer:
      'New Product Launch (GTM) walks a SKU from definition through pricing, packaging, rollout, GTM, and Publish to Price Book.',
    steps: [
      'Open New Product Launch (GTM); pick a preset (e.g. Batch) or click New launch.',
      'Work the stage tabs: 1. Product definition → 2. Pricing model → 3. Packaging.',
      'Fill 4. Rollout (alpha/beta/GA dates) and 5. GTM, then 6. Success metrics.',
      'Complete checklist items, then click Publish to Price Book.',
      'Optionally Open Quotes → Model APIs (Batch) when the batch preset is live.',
    ],
    keywords: [
      'launch',
      'product launch',
      'new product',
      'batch inference',
      'publish to price book',
      'rollout',
      'gtm',
      'sku launch',
      'preset',
    ],
  },
  {
    id: 'capacity',
    title: 'Capacity & spend controls',
    href: '/capacity',
    ctaLabel: 'Open Capacity & Controls',
    answer:
      'Capacity & Controls covers reserved GPUs, burst, spend caps/alerts, and attribution chargeback.',
    steps: [
      'Open Capacity & Controls and select a customer with reserved capacity (e.g. MegaCorp).',
      'Review Reserved Capacity utilization and burst minutes.',
      'In Spend Controls, inspect Budget / Alert / Hard Cap rows and alert thresholds.',
      'Use Attribution & Chargeback tables for project/team tags.',
      'Check Live Usage Aggregation after generating usage on Usage & Billing.',
    ],
    keywords: [
      'capacity',
      'reserved',
      'reserved capacity',
      'burst',
      'spend control',
      'spend controls',
      'hard cap',
      'budget',
      'attribution',
      'chargeback',
      'fleet',
    ],
  },
  {
    id: 'analytics',
    title: 'Products & Customer Insights',
    href: '/analytics',
    ctaLabel: 'Open Products & Customer Insights',
    answer:
      'Products & Customer Insights splits Product Insights (margin, GPU util, experiments) from Customer Insights (sales opportunities, high growth, cohorts).',
    steps: [
      'Open Products & Customer Insights from the sidebar (route /analytics or /insights).',
      'Use the section switcher: Product Insights vs Customer Insights.',
      'On Product Insights: scan Margin by SKU, GPU Utilization, Discount Leakage, and Pricing Experiments.',
      'On Customer Insights: review Sales Opportunities (cross-sell + share of wallet), High revenue growth, then Cohorts.',
      'Try Price Simulator on Product Insights or Commit Breakeven under Customer Insights.',
    ],
    keywords: [
      'analytics',
      'insights',
      'product insights',
      'customer insights',
      'experiment',
      'experiments',
      'pricing experiments',
      'ab test',
      'a/b',
      'discount leakage',
      'leakage',
      'simulator',
      'price simulator',
      'wtp',
      'willingness to pay',
      'lift',
      'margin analytics',
      'cross-sell',
      'share of wallet',
      'cohorts',
    ],
  },
  {
    id: 'integrations',
    title: 'Integrations (Salesforce & more)',
    href: '/integrations',
    ctaLabel: 'Open Integrations',
    answer:
      'Integrations simulates Salesforce opportunities, NetSuite rev rec, cloud marketplaces, and partner programs.',
    steps: [
      'Open Integrations from the sidebar.',
      'On Salesforce, review opportunity stages and Close dates; click Sync (demo).',
      'Check NetSuite Rev Rec entries tied to contracts.',
      'Browse Cloud Marketplaces and Partner Programs cards for illustrative offers.',
    ],
    keywords: [
      'integration',
      'integrations',
      'salesforce',
      'sfdc',
      'netsuite',
      'rev rec',
      'marketplace',
      'partner',
      'crm',
      'sync',
    ],
  },
  {
    id: 'docs',
    title: 'Documentation',
    href: '/docs',
    ctaLabel: 'Open Docs',
    answer:
      'Docs explain architecture, each product area, pricing math, client onboarding best practices, and the Coming up next roadmap.',
    steps: [
      'Open Docs from the sidebar.',
      'Use the left nav (Overview, Quick Start, Price Book, Quotes, Billing, …).',
      'Open Client Onboarding for shadow-billing and track rationale.',
      'See Pricing Math Reference for stacking, tiers, and floors.',
      'Scroll to Coming up next: across the AI value chain for the roadmap teaser.',
    ],
    keywords: [
      'docs',
      'documentation',
      'guide',
      'help docs',
      'pricing math',
      'glossary',
      'faq',
      'how it works',
      'architecture',
    ],
  },
  {
    id: 'walkthrough',
    title: 'Executive walkthrough',
    href: '/walkthrough',
    ctaLabel: 'Open Walkthrough',
    answer:
      'The Executive walkthrough is a ~3 minute path from the price-book problem through the MegaCorp deal to priorities for your inference platform.',
    steps: [
      'Open Walkthrough from the sidebar.',
      'Read The problem, then follow the numbered Deterministic $500K path cards.',
      'Use each card’s CTA link (Price Book → Quotes → Billing → Pricing & Margin Manager).',
      'Finish with What I’d do first at your inference platform priorities.',
    ],
    keywords: [
      'walkthrough',
      'executive',
      'demo path',
      'megacorp',
      'guided tour',
      'closing path',
      'priorities',
    ],
  },
  {
    id: 'dashboard',
    title: 'Revenue Dashboard',
    href: '/dashboard',
    ctaLabel: 'Stay on Dashboard',
    answer:
      'The Revenue Dashboard leads with Moneti, then Sales Opportunities, KPIs, commits, product-line MRR, and Coming up next.',
    steps: [
      'You are on the Dashboard (or open it from the sidebar).',
      'Ask Moneti a question (directly under the Coming up next banner).',
      'Scan Sales Opportunities tiles below Moneti, then open See more for Customer Insights.',
      'Review KPI cards: NRR, ARPU, Quote Cycle Time, Billing Accuracy, Discount Leakage, Self-Serve → Commit.',
      'Use the Self-Serve → Commit breakeven calculator.',
      'Review Revenue by Product Line, Contract Summary, and Coming up next.',
    ],
    keywords: [
      'dashboard',
      'kpi',
      'kpis',
      'nrr',
      'arpu',
      'mrr',
      'revenue',
      'metrics',
      'home',
      'overview',
      'sales opportunities',
    ],
  },
];

export const SUGGESTED_QUESTIONS = [
  'Who are our best cross-sell opportunities?',
  'Which customers are under 50% share of wallet?',
  "Who's growing fastest?",
  'How do I build a quote?',
  'Where do I change GPU prices and margins?',
] as const;

const GREETING_RE =
  /^(hi|hello|hey|yo|sup|help|what can you do|what do you do|how does this work|topics|menu|moneti)\b/;

export function isGreeting(query: string): boolean {
  const n = normalizeQuery(query);
  if (!n) return false;
  if (GREETING_RE.test(n)) return true;
  if (
    n.includes('what can you') ||
    n.includes('what do you cover') ||
    n.includes('show topics') ||
    n === 'help' ||
    n.includes('who are you') ||
    n.includes('your name')
  ) {
    return true;
  }
  return false;
}

const INSIGHTS_CUSTOMER_HREF = '/insights?section=customer#sales-opportunities';
const INSIGHTS_GROWTH_HREF = '/insights?section=customer#high-revenue-growth';
const INSIGHTS_COHORTS_HREF = '/insights?section=customer#customer-cohorts';

/** Detect insights-specific questions before generic topic matching. */
export function matchInsightsIntent(query: string): InsightsIntent | null {
  const n = normalizeQuery(query);
  if (!n) return null;

  // Pitch to a named customer
  if (
    (n.includes('pitch') || n.includes('recommend') || n.includes('cross sell') || n.includes('cross-sell')) &&
    SAMPLE_CUSTOMERS.some((c) => n.includes(normalizeQuery(c.name)))
  ) {
    return 'pitch_customer';
  }
  if (n.includes('what should i pitch') || n.includes('what to pitch')) {
    return 'pitch_customer';
  }

  if (
    n.includes('cross sell') ||
    n.includes('cross-sell') ||
    n.includes('crosssell') ||
    (n.includes('best') && n.includes('opportunit')) ||
    (n.includes('who') && n.includes('cross'))
  ) {
    return 'cross_sell';
  }

  if (
    n.includes('share of wallet') ||
    n.includes('under 50') ||
    (n.includes('wallet') && (n.includes('under') || n.includes('below') || n.includes('50'))) ||
    (n.includes('volume growth') && n.includes('customer'))
  ) {
    return 'volume_wallet';
  }

  if (
    n.includes('growing fastest') ||
    n.includes('grow fastest') ||
    n.includes('high growth') ||
    n.includes('fastest growing') ||
    (n.includes('who') && n.includes('grow'))
  ) {
    return 'high_growth';
  }

  if (
    n.includes('cohort') ||
    n.includes('retention heatmap') ||
    (n.includes('nrr') && n.includes('cohort')) ||
    n.includes('show cohort')
  ) {
    return 'cohorts';
  }

  return null;
}

function findCustomerInQuery(query: string) {
  const n = normalizeQuery(query);
  return SAMPLE_CUSTOMERS.find((c) => n.includes(normalizeQuery(c.name)));
}

export function buildInsightsReply(query: string, intent: InsightsIntent): AssistantReply {
  if (intent === 'cross_sell') {
    const top = buildCrossSellOpportunities().slice(0, 3);
    return {
      kind: 'insights',
      answer: `Top cross-sell plays: ${top.map((o) => `${o.customerName} (+$${o.estimatedIncrementalMonthly.toLocaleString('en-US')}/mo)`).join('; ')}.`,
      href: INSIGHTS_CUSTOMER_HREF,
      ctaLabel: 'Open Sales Opportunities',
      steps: top.map(
        (o, i) =>
          `${i + 1}. ${o.customerName}: ${o.rationale} → est. +$${o.estimatedIncrementalMonthly.toLocaleString('en-US')}/mo`
      ),
    };
  }

  if (intent === 'volume_wallet') {
    const under = buildVolumeGrowthOpportunities().filter(
      (v) => v.shareOfWalletPct < SHARE_OF_WALLET_THRESHOLD
    );
    const top = under.slice(0, 3);
    return {
      kind: 'insights',
      answer: `${under.length} customers are under ${SHARE_OF_WALLET_THRESHOLD}% share of wallet (estimated). Largest headroom: ${top.map((o) => `${o.customerName} (${o.shareOfWalletPct}%, +$${o.headroomTo50.toLocaleString('en-US')} to 50%)`).join('; ')}.`,
      href: INSIGHTS_CUSTOMER_HREF,
      ctaLabel: 'Open volume growth',
      steps: top.map(
        (o, i) =>
          `${i + 1}. ${o.customerName}: SoW ${o.shareOfWalletPct}% vs ${o.restGoesTo} — ${o.suggestedPlay}`
      ),
    };
  }

  if (intent === 'high_growth') {
    const top = buildHighGrowthCustomers().slice(0, 3);
    return {
      kind: 'insights',
      answer: `Fastest growers by QoQ: ${top.map((o) => `${o.customerName} (+${o.qoqGrowthPct}% QoQ)`).join('; ')}.`,
      href: INSIGHTS_GROWTH_HREF,
      ctaLabel: 'Open high revenue growth',
      steps: top.map(
        (o, i) =>
          `${i + 1}. ${o.customerName}: $${o.currentMonthlyRevenue.toLocaleString('en-US')}/mo now vs $${o.revenue3MoAgo.toLocaleString('en-US')} 3 mo ago (+${o.qoqGrowthPct}% QoQ)`
      ),
    };
  }

  if (intent === 'cohorts') {
    const rows = buildNrrCohorts();
    const latest = rows[rows.length - 1]!;
    const m0 = latest.cells[0]?.nrrPct;
    const m5 = latest.cells[5]?.nrrPct;
    return {
      kind: 'insights',
      answer: `Signup-month NRR cohorts are on Customer Insights — e.g. ${latest.label} starts near ${m0}% NRR and reaches ~${m5}% by month 5 (illustrative heatmap).`,
      href: INSIGHTS_COHORTS_HREF,
      ctaLabel: 'Open customer cohorts',
      steps: [
        'Open Products & Customer Insights → Customer Insights.',
        'Scroll to Customer cohorts for the NRR heatmap (rows = signup month, columns = months since start).',
        'Review spend-tier / use-case cohort cards and the lifecycle view (new → at-risk).',
      ],
    };
  }

  // pitch_customer
  const customer = findCustomerInQuery(query);
  if (!customer) {
    const summary = getSalesOpportunityHighlightSummary(3);
    return {
      kind: 'insights',
      answer: `Name a customer (e.g. MegaCorp Enterprise) and I will pull their cross-sell pitch. Top overall plays right now: ${summary.topOpportunities.map((o) => o.customerName).join(', ')}.`,
      href: INSIGHTS_CUSTOMER_HREF,
      ctaLabel: 'Browse Sales Opportunities',
      steps: summary.topOpportunities.map(
        (o, i) => `${i + 1}. ${o.customerName} (${o.typeLabel}): ${o.pitch}`
      ),
    };
  }

  const xsell = buildCrossSellOpportunities().find((o) => o.customerId === customer.id);
  const volume = buildVolumeGrowthOpportunities().find((o) => o.customerId === customer.id);
  const growth = buildHighGrowthCustomers().find((o) => o.customerId === customer.id);
  const steps: string[] = [];
  if (xsell) {
    steps.push(
      `Cross-sell: ${xsell.rationale} (est. +$${xsell.estimatedIncrementalMonthly.toLocaleString('en-US')}/mo)`
    );
  }
  if (volume && volume.shareOfWalletPct < SHARE_OF_WALLET_THRESHOLD) {
    steps.push(
      `Share of wallet ${volume.shareOfWalletPct}% — ${volume.suggestedPlay}`
    );
  }
  if (growth) {
    steps.push(`High growth: +${growth.qoqGrowthPct}% QoQ; drivers: ${growth.drivingProducts.map((p) => p.label).join(', ')}`);
  }
  if (steps.length === 0) {
    steps.push('No strong whitespace play in the demo matrix — check Product Insights margins for attach pricing.');
  }

  return {
    kind: 'insights',
    answer: xsell
      ? `For ${customer.name}: ${xsell.rationale}`
      : `For ${customer.name}, here is what Customer Insights shows.`,
    href: INSIGHTS_CUSTOMER_HREF,
    ctaLabel: `Open insights for ${customer.name.split(' ')[0]}`,
    steps,
  };
}

const MATCH_THRESHOLD = 2.2;

export function matchAssistantQuery(query: string): AssistantMatch {
  const trimmed = query.trim();
  if (!trimmed) {
    return { kind: 'greeting', score: 0, suggestions: ASSISTANT_TOPICS.slice(0, 5) };
  }

  if (isGreeting(trimmed) && tokenize(trimmed).length <= 5) {
    return {
      kind: 'greeting',
      score: 10,
      suggestions: ASSISTANT_TOPICS.filter((t) =>
        ['quotes', 'pricing-admin', 'billing', 'analytics', 'onboarding', 'walkthrough'].includes(
          t.id
        )
      ),
    };
  }

  const insightsIntent = matchInsightsIntent(trimmed);
  if (insightsIntent) {
    return { kind: 'insights', insightsIntent, score: 12 };
  }

  const scored = ASSISTANT_TOPICS.map((topic) => ({
    topic,
    score: scoreTopic(trimmed, topic),
  })).sort((a, b) => b.score - a.score);

  const best = scored[0]!;
  const second = scored[1];
  const third = scored[2];

  if (best.score >= MATCH_THRESHOLD) {
    return { kind: 'topic', topic: best.topic, score: best.score };
  }

  return {
    kind: 'fallback',
    score: best.score,
    suggestions: [best, second, third]
      .filter(Boolean)
      .map((s) => s!.topic)
      .filter((t, i, arr) => arr.findIndex((x) => x.id === t.id) === i)
      .slice(0, 3),
  };
}

export function buildAssistantReply(query: string): AssistantReply {
  const match = matchAssistantQuery(query);

  if (match.kind === 'greeting') {
    const related = (match.suggestions ?? ASSISTANT_TOPICS.slice(0, 6)).map((t) => ({
      title: t.title,
      href: t.href,
    }));
    return {
      kind: 'greeting',
      answer: `Hi, I'm ${ASSISTANT_NAME}, ${ASSISTANT_TAGLINE}. I can route you through quotes, Pricing & Margin Manager, billing, Products & Customer Insights, and more — ask about cross-sell, share of wallet, or growth.`,
      related,
      steps: related.map((r, i) => `${i + 1}. ${r.title} → ${r.href}`),
    };
  }

  if (match.kind === 'insights' && match.insightsIntent) {
    return buildInsightsReply(query, match.insightsIntent);
  }

  if (match.kind === 'topic' && match.topic) {
    return {
      kind: 'topic',
      answer: match.topic.answer,
      href: match.topic.href,
      ctaLabel: match.topic.ctaLabel,
      steps: match.topic.steps,
    };
  }

  const suggestions = match.suggestions ?? [];
  return {
    kind: 'fallback',
    answer: `I couldn't match that precisely — try asking ${ASSISTANT_NAME} about cross-sell, share of wallet, growth, quotes, or pricing.`,
    related: suggestions.map((t) => ({ title: t.title, href: t.href })),
    steps: [],
  };
}

/** Topics that should be reachable for test coverage of primary routes. */
export const PRIMARY_ROUTE_TOPIC_IDS = [
  'dashboard',
  'price-book',
  'quotes',
  'billing',
  'capacity',
  'product-launch',
  'analytics',
  'integrations',
  'docs',
  'pricing-admin',
  'walkthrough',
  'onboarding',
] as const;

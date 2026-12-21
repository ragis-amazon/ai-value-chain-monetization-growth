import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { HeaderWithTip } from '@/components/info-tip';

const DEAL_STEPS = [
  {
    n: 1,
    title: 'Dashboard — opportunities + Moneti',
    detail:
      'Moneti (monetization copilot), then Sales Opportunities tiles (cross-sell, volume growth under 50% share of wallet, high revenue growth). See more deep-links into Customer Insights.',
    href: '/dashboard',
    cta: 'Revenue Dashboard',
  },
  {
    n: 2,
    title: 'Open the problem — fragmented price book',
    detail:
      'Tokens, GPU-minutes, sandboxes, and dedicated deployments are priced separately. Start on the unified Price Book.',
    href: '/price-book',
    cta: 'Price Book',
  },
  {
    n: 3,
    title: 'MegaCorp $500K deterministic deal',
    detail:
      'Seeded quote quote-megacorp-seed: MegaCorp Enterprise, $500K commit, 25% discount, pending approval (margin under floor).',
    href: '/quotes',
    cta: 'Quotes → MegaCorp',
  },
  {
    n: 4,
    title: 'Deal desk approval',
    detail:
      'Approve or reject with a comment. Blended discount and margin floor drive the approval path.',
    href: '/quotes',
    cta: 'Quotes approval queue',
  },
  {
    n: 5,
    title: 'Contract → usage → commit drawdown',
    detail:
      'After signature, usage streams against the commit. Simulate usage and watch remaining commit.',
    href: '/billing',
    cta: 'Usage & Billing',
  },
  {
    n: 6,
    title: 'Generate invoice',
    detail: 'Credits and commit apply first; overage bills after commit is exhausted.',
    href: '/billing',
    cta: 'Generate invoice',
  },
  {
    n: 7,
    title: 'Pricing & Margin Manager',
    detail:
      'Inspect GPU costs, utilization-adjusted COGS, product margin waterfall, and discount floors that gated the deal.',
    href: '/pricing-admin',
    cta: 'Pricing & Margin Manager',
  },
  {
    n: 8,
    title: 'Products & Customer Insights',
    detail:
      'Product Insights: SKU/GPU margin, leakage, experiments. Customer Insights: Sales Opportunities (cross-sell + volume), high revenue growth, NRR cohorts, lifecycle — same data as the dashboard highlight.',
    href: '/insights?section=customer#sales-opportunities',
    cta: 'Customer Insights',
  },
] as const;

const PRIORITIES = [
  {
    title: 'Unify price book + meters',
    body: 'One catalog and meter model for Model APIs, GPUs, batch, training, and sandboxes — so Quotes, Billing, and Products & Customer Insights never diverge.',
  },
  {
    title: 'Margin-floor enforcement in CPQ',
    body: 'Block or escalate deals that breach SKU/family/global floors before signature; make deal desk reasons machine-readable.',
  },
  {
    title: 'Commit drawdown + overage clarity',
    body: 'Customer-facing burn, remaining commit, and overage rates in-product — same numbers finance and sales see.',
  },
  {
    title: 'Product-launch playbook for new SKUs',
    body: 'Checklist from value metric → rate card → entitlements → Quotes catalog → GTM, with Batch as the reference path.',
  },
  {
    title: 'Run expansion from Customer Insights',
    body: 'Ask Moneti, then use Sales Opportunities (cross-sell whitespace, share-of-wallet headroom) and high-growth accounts — work the queue on /insights.',
  },
] as const;

export default function WalkthroughPage() {
  return (
    <div className="p-8 max-w-4xl">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <h1 className="text-2xl font-bold text-gray-900">Executive walkthrough</h1>
          <Badge variant="proposed">~3 min</Badge>
        </div>
        <p className="text-gray-500">
          <HeaderWithTip label="Closing path for the demo" tipKey="executive_walkthrough" />
          {' — '}
          dashboard opportunities and Moneti, then the price-book problem through a seeded $500K
          MegaCorp deal to billing, margin, and Products & Customer Insights.
        </p>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>The problem</CardTitle>
          <CardDescription>
            AI inference monetization is fragmented across meters and channels. This demo shows one
            commercial system of record.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Link
            href="/price-book"
            className="text-indigo-600 font-medium underline underline-offset-2"
          >
            Start at the unified Price Book →
          </Link>
        </CardContent>
      </Card>

      <h2 className="text-lg font-semibold text-gray-900 mb-3">
        Deterministic $500K path (MegaCorp)
      </h2>
      <ol className="space-y-3 mb-8">
        {DEAL_STEPS.map((step) => (
          <li key={step.n}>
            <Card>
              <CardContent className="pt-5 flex gap-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">
                  {step.n}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-gray-900">{step.title}</p>
                  <p className="text-sm text-gray-500 mt-1">{step.detail}</p>
                  <Link
                    href={step.href}
                    className="inline-block mt-2 text-sm font-medium text-indigo-600 underline underline-offset-2"
                  >
                    {step.cta} →
                  </Link>
                </div>
              </CardContent>
            </Card>
          </li>
        ))}
      </ol>

      <Card className="border-indigo-200 bg-indigo-50/40">
        <CardHeader>
          <CardTitle>
            <HeaderWithTip
              label="What I'd do first at your inference platform"
              tipKey="walkthrough_priorities"
            />
          </CardTitle>
          <CardDescription>Priorities after the demo — including expansion from Customer Insights</CardDescription>
        </CardHeader>
        <CardContent>
          <ol className="space-y-4">
            {PRIORITIES.map((p, i) => (
              <li key={p.title} className="flex gap-3">
                <span className="text-indigo-600 font-bold tabular-nums">{i + 1}.</span>
                <div>
                  <p className="font-semibold text-gray-900">{p.title}</p>
                  <p className="text-sm text-gray-600 mt-0.5">{p.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </CardContent>
      </Card>
    </div>
  );
}

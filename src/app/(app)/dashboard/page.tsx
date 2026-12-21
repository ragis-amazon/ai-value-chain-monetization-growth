'use client';

import { useStore } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { HeaderWithTip } from '@/components/info-tip';
import { CommitBreakevenCalculator } from '@/components/commit-breakeven-calculator';
import { DashboardAssistant } from '@/components/dashboard-assistant';
import { SalesOpportunitiesHighlight } from '@/components/sales-opportunities-highlight';
import { formatCurrency } from '@/lib/data';
import type { GlossaryKey } from '@/lib/glossary';
import Link from 'next/link';
import {
  TrendingUp,
  Users,
  DollarSign,
  Clock,
  CheckCircle,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';

const revenueByProduct = [
  { name: 'Model APIs', revenue: 285000, percent: 45 },
  { name: 'Dedicated Inference', revenue: 190000, percent: 30 },
  { name: 'Training', revenue: 95000, percent: 15 },
  { name: 'Sandboxes', revenue: 38000, percent: 6 },
  { name: 'Dedicated Deployments', revenue: 25300, percent: 4 },
];

export default function DashboardPage() {
  const { batchEnabled, customers, contracts, quotes, discountLeakage } = useStore();

  const totalRevenue = revenueByProduct.reduce((sum, p) => sum + p.revenue, 0);
  const activeContracts = contracts.filter((c) => c.status === 'active').length;
  const totalCommitValue = contracts.reduce((sum, c) => sum + c.commitAmount, 0);
  const commitUtilization =
    contracts.length > 0
      ? contracts.reduce((sum, c) => sum + (c.commitUsed / c.commitAmount) * 100, 0) /
        contracts.length
      : 0;

  const selfServe = customers.filter((c) => c.segment === 'self_serve').length;
  const withCommit = customers.filter((c) => !!c.contractId).length;
  const conversionPct = customers.length > 0 ? (withCommit / customers.length) * 100 : 0;
  const arpu = customers.length > 0 ? totalRevenue / customers.length : 0;
  const avgLeakage =
    discountLeakage.bySegment.reduce((s, r) => s + r.leakage, 0) /
    Math.max(1, discountLeakage.bySegment.length);

  const kpis: {
    name: string;
    tipKey: GlossaryKey;
    value: string;
    change: string;
    trend: 'up' | 'down';
    icon: typeof TrendingUp;
    description: string;
  }[] = [
    {
      name: 'Net Revenue Retention',
      tipKey: 'nrr',
      value: '118%',
      change: '+6%',
      trend: 'up',
      icon: TrendingUp,
      description: 'illustrative vs last quarter',
    },
    {
      name: 'ARPU',
      tipKey: 'arpu',
      value: formatCurrency(arpu),
      change: '+12%',
      trend: 'up',
      icon: DollarSign,
      description: `MRR ÷ ${customers.length} accounts`,
    },
    {
      name: 'Quote Cycle Time',
      tipKey: 'quote_cycle_time',
      value: '3.2 days',
      change: '-45%',
      trend: 'down',
      icon: Clock,
      description: 'from creation to signature',
    },
    {
      name: 'Billing Accuracy',
      tipKey: 'billing_accuracy',
      value: '99.94%',
      change: '+0.02%',
      trend: 'up',
      icon: CheckCircle,
      description: 'invoices without disputes',
    },
    {
      name: 'Discount Leakage',
      tipKey: 'discount_leakage',
      value: `${avgLeakage.toFixed(1)}%`,
      change: '-0.8%',
      trend: 'down',
      icon: AlertTriangle,
      description: 'avg beyond guardrails',
    },
    {
      name: 'Self-Serve → Commit',
      tipKey: 'self_serve_commit',
      value: `${conversionPct.toFixed(1)}%`,
      change: `${selfServe} PAYG accounts`,
      trend: 'up',
      icon: Users,
      description: `${withCommit} of ${customers.length} have commits`,
    },
  ];

  return (
    <div className="w-full max-w-full overflow-x-hidden p-4 sm:p-6 lg:p-8">
      <div className="mb-6 sm:mb-8">
        <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">Revenue Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500 sm:text-base">Platform KPIs and revenue analytics</p>
      </div>

      <DashboardAssistant />

      <SalesOpportunitiesHighlight />

      {/* KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {kpis.map((kpi) => (
          <Card key={kpi.name}>
            <CardContent className="pt-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">
                    <HeaderWithTip label={kpi.name} tipKey={kpi.tipKey} />
                  </p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">{kpi.value}</p>
                  <div className="flex items-center mt-2">
                    <span
                      className={`text-sm font-medium ${
                        kpi.trend === 'up' ? 'text-green-600' : 'text-green-600'
                      }`}
                    >
                      {kpi.change}
                    </span>
                    <span className="text-xs text-gray-500 ml-2">{kpi.description}</span>
                  </div>
                </div>
                <div
                  className={`p-2 rounded-lg ${
                    kpi.trend === 'up' ? 'bg-green-100' : 'bg-green-100'
                  }`}
                >
                  <kpi.icon
                    className={`w-5 h-5 ${
                      kpi.trend === 'up' ? 'text-green-600' : 'text-green-600'
                    }`}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* P2: Self-Serve → Commit calculator (ties to KPI above) */}
      <div className="mb-8">
        <CommitBreakevenCalculator />
      </div>

      {/* Revenue Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <Card>
          <CardHeader>
            <CardTitle>
              <HeaderWithTip label="Revenue by Product Line" tipKey="revenue_by_product_line" />
            </CardTitle>
            <CardDescription>Monthly recurring revenue breakdown</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {revenueByProduct.map((product) => (
                <div key={product.name}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-gray-700">
                      {product.name}
                    </span>
                    <span className="text-sm text-gray-500">
                      {formatCurrency(product.revenue)} ({product.percent}%)
                    </span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2">
                    <div
                      className="bg-indigo-600 h-2 rounded-full transition-all"
                      style={{ width: `${product.percent}%` }}
                    />
                  </div>
                </div>
              ))}
              <div className="pt-4 border-t mt-4">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-gray-900">
                    <HeaderWithTip label="Total MRR" tipKey="total_mrr" />
                  </span>
                  <span className="font-bold text-lg text-gray-900">
                    {formatCurrency(totalRevenue)}
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>
              <HeaderWithTip label="Contract Summary" tipKey="contract_summary" />
            </CardTitle>
            <CardDescription>Active commitments and utilization</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 min-[400px]:grid-cols-2 sm:gap-6">
              <div className="min-w-0">
                <p className="text-sm font-medium text-gray-500">
                  <HeaderWithTip label="Active Contracts" tipKey="active_contracts" />
                </p>
                <p className="mt-1 break-words text-2xl font-bold text-gray-900 sm:text-3xl">{activeContracts}</p>
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-gray-500">
                  <HeaderWithTip label="Total Commit Value" tipKey="total_commit_value" />
                </p>
                <p className="mt-1 break-words text-2xl font-bold text-gray-900 sm:text-3xl">
                  {formatCurrency(totalCommitValue)}
                </p>
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-gray-500">
                  <HeaderWithTip label="Avg Utilization" tipKey="avg_utilization" />
                </p>
                <p className="mt-1 break-words text-2xl font-bold text-gray-900 sm:text-3xl">
                  {commitUtilization.toFixed(0)}%
                </p>
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-gray-500">
                  <HeaderWithTip label="Pending Quotes" tipKey="pending_quotes" />
                </p>
                <p className="mt-1 break-words text-2xl font-bold text-gray-900 sm:text-3xl">
                  {quotes.filter((q) => q.status === 'pending_approval').length}
                </p>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t">
              <h4 className="text-sm font-medium text-gray-700 mb-3">
                <HeaderWithTip label="Commit Burn-down" tipKey="commit_burndown" />
              </h4>
              <div className="space-y-3">
                {contracts
                  .filter((c) => c.status === 'active')
                  .map((contract) => {
                    const customer = customers.find((cust) => cust.id === contract.customerId);
                    const utilization = (contract.commitUsed / contract.commitAmount) * 100;
                    return (
                      <div key={contract.id}>
                        <div className="mb-1 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                          <span className="min-w-0 flex-1 break-words text-sm text-gray-700">
                            {customer?.name || 'Unknown'}
                          </span>
                          <span className="shrink-0 break-words text-sm text-gray-500">
                            {formatCurrency(contract.commitUsed)} / {formatCurrency(contract.commitAmount)}
                          </span>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full transition-all ${
                              utilization > 80 ? 'bg-orange-500' : 'bg-green-500'
                            }`}
                            style={{ width: `${Math.min(utilization, 100)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Batch Launch Dashboard (if enabled) */}
      {batchEnabled && (
        <Card className="mb-8">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <HeaderWithTip label="Batch Inference Launch" tipKey="batch_inference_launch" />
                  <Badge variant="success">Live</Badge>
                </CardTitle>
                <CardDescription>
                  Performance since publish — manage launches in{' '}
                  <a href="/product-launch" className="text-indigo-600 hover:underline">
                    New Product Launch (GTM)
                  </a>
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 min-[400px]:grid-cols-2 md:grid-cols-4 md:gap-6">
              <div className="bg-green-50 rounded-lg p-4">
                <p className="text-sm font-medium text-green-700">
                  <HeaderWithTip label="Batch Adopters" tipKey="batch_adopters" />
                </p>
                <p className="text-2xl font-bold text-green-900 mt-1">23%</p>
                <p className="text-xs text-green-600 mt-1">of Model API accounts</p>
              </div>
              <div className="bg-orange-50 rounded-lg p-4">
                <p className="text-sm font-medium text-orange-700">
                  <HeaderWithTip label="Net-New Volume" tipKey="net_new_volume" />
                </p>
                <p className="text-2xl font-bold text-orange-900 mt-1">67%</p>
                <p className="text-xs text-orange-600 mt-1">incremental tokens</p>
              </div>
              <div className="bg-amber-50 rounded-lg p-4">
                <p className="text-sm font-medium text-amber-800">
                  <HeaderWithTip label="Batch Revenue" tipKey="batch_revenue" />
                </p>
                <p className="text-2xl font-bold text-amber-950 mt-1">$284K</p>
                <p className="text-xs text-amber-700 mt-1">this month</p>
              </div>
              <div className="bg-stone-100 rounded-lg p-4">
                <p className="text-sm font-medium text-stone-700">
                  <HeaderWithTip label="Batch Margin" tipKey="batch_margin" />
                </p>
                <p className="text-2xl font-bold text-stone-900 mt-1">62%</p>
                <p className="text-xs text-stone-600 mt-1">gross margin</p>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t">
              <h4 className="text-sm font-medium text-gray-700 mb-3">
                <HeaderWithTip label="Pricing Experiment: 40% vs 50% Discount" tipKey="pricing_experiment" />
              </h4>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-medium text-gray-700">40% Off Cohort</span>
                    <Badge variant="outline">Control</Badge>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">
                        <HeaderWithTip label="Batch Revenue/Acct" tipKey="batch_revenue_per_acct" />
                      </span>
                      <span className="font-medium">$127</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">
                        <HeaderWithTip label="Adoption Rate" tipKey="adoption_rate" />
                      </span>
                      <span className="font-medium">18%</span>
                    </div>
                  </div>
                </div>
                <div className="rounded-lg bg-indigo-50 p-4 ring-2 ring-indigo-500">
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-medium text-gray-700">50% Off Cohort</span>
                    <Badge variant="success">Winner</Badge>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">
                        <HeaderWithTip label="Batch Revenue/Acct" tipKey="batch_revenue_per_acct" />
                      </span>
                      <span className="font-medium">$168</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">
                        <HeaderWithTip label="Adoption Rate" tipKey="adoption_rate" />
                      </span>
                      <span className="font-medium">28%</span>
                    </div>
                  </div>
                </div>
              </div>
              <p className="text-xs text-gray-500 mt-3">
                50% discount shows +32% higher revenue per account with higher adoption. 
                Recommendation: Roll out 50% as the standard batch discount.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Customer Segments */}
      <Card>
        <CardHeader>
          <CardTitle>
            <HeaderWithTip label="Customer Segments" tipKey="customer_segments" />
          </CardTitle>
          <CardDescription>Active customers by segment</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-6">
            <div className="rounded-lg bg-gray-50 p-4 text-center">
              <p className="text-3xl font-bold text-gray-900">
                {customers.filter((c) => c.segment === 'self_serve').length}
              </p>
              <p className="text-sm text-gray-500 mt-1">Self-Serve</p>
              <p className="text-xs text-gray-400">Pay-as-you-go</p>
            </div>
            <div className="text-center p-4 bg-orange-50 rounded-lg">
              <p className="text-3xl font-bold text-orange-900">
                {customers.filter((c) => c.segment === 'startup').length}
              </p>
              <p className="text-sm text-orange-700 mt-1">Startup</p>
              <p className="text-xs text-orange-600">Pro plan</p>
            </div>
            <div className="text-center p-4 bg-amber-50 rounded-lg">
              <p className="text-3xl font-bold text-amber-950">
                {customers.filter((c) => c.segment === 'enterprise').length}
              </p>
              <p className="text-sm text-amber-800 mt-1">Enterprise</p>
              <p className="text-xs text-amber-700">Contracted</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="mb-8 border-indigo-100 bg-indigo-50/40">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Sparkles className="h-4 w-4 text-indigo-600" />
            <HeaderWithTip label="Coming up next: across the AI value chain" tipKey="coming_up_value_chain" />
          </CardTitle>
          <CardDescription>
            Monetization patterns beyond inference platforms — roadmap, not live data yet.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-gray-700">
          <p>
            <span className="font-semibold text-gray-900">AI applications</span>
            {' — '}
            Sintra-style AI employees, Quivly seat packs, and voice calling apps: seats/plans plus
            usage credits, per-minute voice, and outcome pricing with LLM/TTS/STT pass-through COGS.
          </p>
          <p>
            <span className="font-semibold text-gray-900">Personal agents</span>
            {' — '}
            Consumer subscriptions with credit allowances, overage packs, and agent-action metering
            for free-to-paid conversion.
          </p>
          <p>
            <span className="font-semibold text-gray-900">Physical AI</span>
            {' — '}
            Robotics/autonomy RaaS per robot-month, per-task or per-hour usage, fleet tiers, uptime
            SLAs, and maintenance add-ons.
          </p>
          <Link
            href="/docs#coming-up-value-chain"
            className="inline-block text-indigo-600 underline underline-offset-2"
          >
            Read more in Docs →
          </Link>
        </CardContent>
      </Card>

      {/* Footer Note */}
      <div className="mt-8 text-center">
        <p className="text-xs text-gray-400">
          Sample data shown for demonstration purposes. 
          KPIs and metrics are illustrative.
        </p>
      </div>
    </div>
  );
}

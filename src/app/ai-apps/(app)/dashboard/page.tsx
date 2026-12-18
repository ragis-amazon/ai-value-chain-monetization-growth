'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AiAppsHeaderWithTip } from '@/components/ai-apps/info-tip';
import { CompanySwitcher } from '@/components/ai-apps/company-switcher';
import { AiAppsMoneti } from '@/components/ai-apps/moneti';
import { AiAppsSalesOpportunities } from '@/components/ai-apps/sales-opportunities';
import { accountsFor, BRAND, revenueByProduct } from '@/lib/ai-apps/data';
import { useAiAppsStore } from '@/lib/ai-apps/store';
import { formatPct, formatUsd, KPI_TARGETS } from '@/lib/ai-apps/pricing';
import type { AiAppsGlossaryKey } from '@/lib/ai-apps/glossary';
import { AlertTriangle, CheckCircle, Gauge, Percent, TrendingUp, Users } from 'lucide-react';

export default function AiAppsDashboardPage() {
  const company = useAiAppsStore((s) => s.company);
  const accounts = accountsFor(company);
  const products = revenueByProduct(company);
  const label = BRAND.companies[company].label;

  const avgNrr = accounts.reduce((s, a) => s + a.nrr, 0) / Math.max(1, accounts.length);
  const avgGm = accounts.reduce((s, a) => s + a.blendedGm, 0) / Math.max(1, accounts.length);
  const avgInverted =
    accounts.reduce((s, a) => s + a.invertedSeatShare, 0) / Math.max(1, accounts.length);
  const avgPool =
    accounts.reduce((s, a) => s + a.poolUtilization, 0) / Math.max(1, accounts.length);
  const arr = accounts.reduce((s, a) => s + a.mrr, 0) * 12;

  const kpis: {
    name: string;
    tipKey: AiAppsGlossaryKey;
    value: string;
    change: string;
    icon: typeof TrendingUp;
  }[] = [
    {
      name: 'ARR (sample)',
      tipKey: 'nrr',
      value: formatUsd(arr, 0),
      change: `${accounts.length} accounts`,
      icon: TrendingUp,
    },
    {
      name: 'Blended Gross Margin',
      tipKey: 'blended_gm',
      value: formatPct(avgGm),
      change: `target ≥${formatPct(KPI_TARGETS.blendedGm, 0)}`,
      icon: Percent,
    },
    {
      name: 'Margin-Inverted Seats',
      tipKey: 'inverted_seats',
      value: formatPct(avgInverted),
      change: `target <${formatPct(KPI_TARGETS.invertedSeatShareMax, 0)}`,
      icon: AlertTriangle,
    },
    {
      name: 'Pool Utilization',
      tipKey: 'pool_utilization',
      value: formatPct(avgPool, 0),
      change: '70–90% band',
      icon: Gauge,
    },
    {
      name: 'Net Revenue Retention',
      tipKey: 'nrr',
      value: `${avgNrr.toFixed(0)}%`,
      change: `target ≥${formatPct(KPI_TARGETS.nrrMin, 0)}`,
      icon: Users,
    },
    {
      name: 'Billing Accuracy',
      tipKey: 'billing_traceability',
      value: '99.94%',
      change: `target ≥${formatPct(KPI_TARGETS.billingAccuracy, 1)}`,
      icon: CheckCircle,
    },
  ];

  return (
    <div className="w-full max-w-full overflow-x-hidden p-4 sm:p-6 lg:p-8">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4 sm:mb-8">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">
              AI Applications Dashboard
            </h1>
            <Badge variant="secondary">{label}</Badge>
          </div>
          <p className="mt-1 text-sm text-gray-500">
            Seats, credits, ACUs — one margin view across Perplexity and Cognition
          </p>
        </div>
        <CompanySwitcher />
      </div>

      <AiAppsMoneti />
      <AiAppsSalesOpportunities />

      <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {kpis.map((kpi) => (
          <Card key={kpi.name}>
            <CardContent className="pt-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">
                    <AiAppsHeaderWithTip label={kpi.name} tipKey={kpi.tipKey} />
                  </p>
                  <p className="mt-1 text-2xl font-bold text-gray-900">{kpi.value}</p>
                  <p className="mt-2 text-xs text-gray-500">{kpi.change}</p>
                </div>
                <div className="rounded-lg bg-teal-50 p-2">
                  <kpi.icon className="h-5 w-5 text-teal-700" aria-hidden />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Revenue &amp; GM by product</CardTitle>
          <CardDescription>{label} sample rollup (illustrative)</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {products.map((p) => (
            <div key={p.name}>
              <div className="mb-1 flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="font-medium text-gray-900">{p.name}</span>
                <span className="text-gray-600">
                  {formatUsd(p.revenue)} · GM{' '}
                  <span className={p.gm < 0.65 ? 'font-semibold text-red-700' : 'text-emerald-700'}>
                    {formatPct(p.gm)}
                  </span>
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                <div
                  className="h-full rounded-full bg-teal-600"
                  style={{
                    width: `${Math.min(100, (p.revenue / products[0]!.revenue) * 100)}%`,
                  }}
                />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

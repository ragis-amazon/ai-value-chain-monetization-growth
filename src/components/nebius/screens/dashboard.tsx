'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { NebiusHeaderWithTip } from '@/components/nebius/info-tip';
import { NebiusMoneti } from '@/components/nebius/moneti';
import { NebiusSalesOpportunities } from '@/components/nebius/sales-opportunities';
import { CAPACITY_BLOCKS, revenueByProduct, SAMPLE_ACCOUNTS, SAMPLE_USAGE } from '@/lib/nebius/data';
import { formatPct, formatUsd, MARGIN_FLOOR } from '@/lib/nebius/pricing';
import type { NebiusGlossaryKey } from '@/lib/nebius/glossary';
import { Coins, Gauge, Percent, ShieldCheck, TrendingUp } from 'lucide-react';

export function NebiusDashboardScreen() {
  const reserved = SAMPLE_ACCOUNTS.filter((a) => a.reservedGpus > 0);
  const committedArr =
    reserved.reduce((s, a) => s + a.mrr, 0) * 12;
  const prepayAccounts = SAMPLE_ACCOUNTS.filter((a) => a.prepaymentCoverage > 0);
  const avgPrepay =
    prepayAccounts.reduce((s, a) => s + a.prepaymentCoverage, 0) /
    Math.max(1, prepayAccounts.length);
  const reservedBlocks = CAPACITY_BLOCKS.filter((b) => b.reservedGpus > 0);
  const utilWeight = reservedBlocks.reduce((s, b) => s + b.reservedGpus, 0);
  const avgUtil =
    reservedBlocks.reduce((s, b) => s + b.utilization * b.reservedGpus, 0) /
    Math.max(1, utilWeight);
  const spotEvents = SAMPLE_USAGE.filter((e) => e.mode === 'spot');
  const spotHours = spotEvents.reduce((s, e) => s + e.quantity, 0);
  const spotRevenue = spotEvents.reduce((s, e) => s + e.revenue, 0);
  const spotYield = spotHours > 0 ? spotRevenue / spotHours : 0;
  const avgGm =
    SAMPLE_ACCOUNTS.reduce((s, a) => s + a.blendedGm, 0) / Math.max(1, SAMPLE_ACCOUNTS.length);
  const products = revenueByProduct();

  const kpis: {
    name: string;
    tipKey: NebiusGlossaryKey;
    value: string;
    change: string;
    icon: typeof TrendingUp;
  }[] = [
    {
      name: 'Committed ARR',
      tipKey: 'unified_commit',
      value: formatUsd(committedArr, 0),
      change: `${reserved.length} reserved accounts · sample`,
      icon: TrendingUp,
    },
    {
      name: 'Prepayment coverage',
      tipKey: 'prepayment_coverage',
      value: formatPct(avgPrepay, 0),
      change: 'prepaid share vs associated capex',
      icon: ShieldCheck,
    },
    {
      name: 'Reservation utilization',
      tipKey: 'reservation_utilization',
      value: formatPct(avgUtil, 0),
      change: 'target ≥85% on committed customers',
      icon: Gauge,
    },
    {
      name: 'Spot yield',
      tipKey: 'spot_interval',
      value: `${formatUsd(spotYield, 2)}/GPU-hr`,
      change: `${spotHours.toLocaleString()} spot GPU-h in sample`,
      icon: Coins,
    },
    {
      name: 'Gross margin',
      tipKey: 'margin_floor',
      value: formatPct(avgGm),
      change: `floor ${formatPct(MARGIN_FLOOR, 0)} for Deal Desk`,
      icon: Percent,
    },
  ];

  return (
    <div className="w-full max-w-full overflow-x-hidden p-4 sm:p-6 lg:p-8">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4 sm:mb-8">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">Nebius Dashboard</h1>
            <Badge variant="secondary">Hyperscaler</Badge>
          </div>
          <p className="mt-1 text-sm text-gray-500">
            GPU commits, Token Factory, and spot — one margin view.
          </p>
        </div>
      </div>

      <NebiusMoneti />
      <NebiusSalesOpportunities />

      <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {kpis.map((kpi) => (
          <Card key={kpi.name}>
            <CardContent className="pt-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">
                    <NebiusHeaderWithTip label={kpi.name} tipKey={kpi.tipKey} />
                  </p>
                  <p className="mt-1 text-2xl font-bold text-gray-900">{kpi.value}</p>
                  <p className="mt-2 text-xs text-gray-500">{kpi.change}</p>
                </div>
                <div className="rounded-lg bg-lime-50 p-2">
                  <kpi.icon className="h-5 w-5 text-lime-700" aria-hidden />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Revenue &amp; GM by product</CardTitle>
          <CardDescription>Nebius sample rollup (illustrative)</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {products.map((p) => (
            <div key={p.name}>
              <div className="mb-1 flex flex-wrap items-center justify-between gap-2 text-sm">
                <span className="font-medium text-gray-900">{p.name}</span>
                <span className="text-gray-600">
                  {formatUsd(p.revenue)} · GM{' '}
                  <span
                    className={p.gm < MARGIN_FLOOR ? 'font-semibold text-red-700' : 'text-emerald-700'}
                  >
                    {formatPct(p.gm)}
                  </span>
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                <div
                  className="h-full rounded-full bg-lime-600"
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

'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { FrontierHeaderWithTip } from '@/components/frontier/info-tip';
import { FrontierMoneti } from '@/components/frontier/moneti';
import { FrontierSalesOpportunities } from '@/components/frontier/sales-opportunities';
import { useFrontierStore } from '@/lib/frontier/store';
import { formatUsd, creditsToUsd } from '@/lib/frontier/pricing';
import type { FrontierGlossaryKey } from '@/lib/frontier/glossary';
import {
  TrendingUp,
  Layers,
  Gauge,
  Percent,
  Clock,
  CheckCircle,
  Wallet,
} from 'lucide-react';

export default function FrontierDashboardPage() {
  const { accounts } = useFrontierStore();

  const avgNrr =
    accounts.reduce((s, a) => s + a.nrr, 0) / Math.max(1, accounts.length);
  const avgSurfaces =
    accounts.reduce((s, a) => s + a.surfaces.length, 0) / Math.max(1, accounts.length);
  const avgPoolUtil =
    accounts.reduce((s, a) => s + a.poolUtilization, 0) / Math.max(1, accounts.length);

  const poolAccounts = accounts.filter((a) =>
    a.wallets.some((w) => w.kind === 'enterprise_pool' && w.capacityCredits > 0)
  );
  const poolRemaining = poolAccounts.reduce((s, a) => {
    const w = a.wallets.find((x) => x.kind === 'enterprise_pool');
    return s + (w?.balanceCredits ?? 0);
  }, 0);
  const poolCapacity = poolAccounts.reduce((s, a) => {
    const w = a.wallets.find((x) => x.kind === 'enterprise_pool');
    return s + (w?.capacityCredits ?? 0);
  }, 0);

  const kpis: {
    name: string;
    tipKey: FrontierGlossaryKey;
    value: string;
    change: string;
    icon: typeof TrendingUp;
    description: string;
  }[] = [
    {
      name: 'Net Revenue Retention',
      tipKey: 'nrr',
      value: `${avgNrr.toFixed(0)}%`,
      change: '+8 pts',
      icon: TrendingUp,
      description: 'illustrative vs last quarter',
    },
    {
      name: 'Surfaces per Account',
      tipKey: 'surfaces_per_account',
      value: avgSurfaces.toFixed(1),
      change: '+0.4',
      icon: Layers,
      description: 'API → seats → agents',
    },
    {
      name: 'Pool Utilization',
      tipKey: 'pool_utilization',
      value: `${Math.round(avgPoolUtil * 100)}%`,
      change: '70–90% target',
      icon: Gauge,
      description: 'avg across sample accounts',
    },
    {
      name: 'GM by Surface',
      tipKey: 'gm_by_surface',
      value: '41.6%',
      change: 'pool accounts',
      icon: Percent,
      description: 'above 40% floor',
    },
    {
      name: 'Quote Cycle Time',
      tipKey: 'quote_cycle_time',
      value: '4.1 days',
      change: '−50% target',
      icon: Clock,
      description: 'hybrid Enterprise CPQ',
    },
    {
      name: 'Billing Accuracy',
      tipKey: 'billing_accuracy',
      value: '99.92%',
      change: '+0.04%',
      icon: CheckCircle,
      description: 'invoices without disputes',
    },
  ];

  return (
    <div className="w-full max-w-full overflow-x-hidden p-4 sm:p-6 lg:p-8">
      <div className="mb-6 sm:mb-8">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">
            Frontier Revenue Dashboard
          </h1>
          <Badge variant="secondary">SpaceXAI + GrokBot</Badge>
        </div>
        <p className="mt-1 text-sm text-gray-500 sm:text-base">
          One commit. Every Grok surface. — KPIs, opportunities and unified pool health
        </p>
      </div>

      <FrontierMoneti />
      <FrontierSalesOpportunities />

      <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {kpis.map((kpi) => (
          <Card key={kpi.name}>
            <CardContent className="pt-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">
                    <FrontierHeaderWithTip label={kpi.name} tipKey={kpi.tipKey} />
                  </p>
                  <p className="mt-1 text-2xl font-bold text-gray-900">{kpi.value}</p>
                  <div className="mt-2 flex items-center">
                    <span className="text-sm font-medium text-emerald-600">{kpi.change}</span>
                    <span className="ml-2 text-xs text-gray-500">{kpi.description}</span>
                  </div>
                </div>
                <div className="rounded-lg bg-slate-100 p-2">
                  <kpi.icon className="h-5 w-5 text-indigo-600" aria-hidden />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Wallet className="h-4 w-4 text-indigo-600" aria-hidden />
            <FrontierHeaderWithTip
              label="Unified Pool burn-down"
              tipKey="unified_pool"
            />
          </CardTitle>
          <CardDescription>
            Enterprise pool remaining across accounts on a unified commit
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-sm text-gray-500">Remaining</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatUsd(creditsToUsd(poolRemaining), 0)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-500">Capacity</p>
              <p className="text-lg font-semibold text-gray-800">
                {formatUsd(creditsToUsd(poolCapacity), 0)}
              </p>
            </div>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-gray-100">
            <div
              className="h-full rounded-full bg-indigo-600"
              style={{
                width: `${poolCapacity > 0 ? Math.min(100, (1 - poolRemaining / poolCapacity) * 100) : 0}%`,
              }}
            />
          </div>
          <ul className="divide-y divide-gray-100 rounded-lg border border-gray-100">
            {poolAccounts.map((a) => {
              const w = a.wallets.find((x) => x.kind === 'enterprise_pool')!;
              const usedPct =
                w.capacityCredits > 0
                  ? Math.round((1 - w.balanceCredits / w.capacityCredits) * 100)
                  : 0;
              return (
                <li
                  key={a.id}
                  className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 text-sm"
                >
                  <span className="font-medium text-gray-900">{a.name}</span>
                  <span className="text-gray-600">
                    {formatUsd(creditsToUsd(w.balanceCredits), 0)} left · {usedPct}% drawn
                  </span>
                </li>
              );
            })}
          </ul>
        </CardContent>
      </Card>

      <p className="mt-6 text-xs text-gray-400">
        Sample accounts and illustrative KPIs for the portfolio demo. Published token rates as of
        Dec 17, 2026.
      </p>
    </div>
  );
}

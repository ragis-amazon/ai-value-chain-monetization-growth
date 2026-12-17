'use client';

import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { HeaderWithTip } from '@/components/info-tip';
import { formatCurrency } from '@/lib/data';
import {
  SHARE_OF_WALLET_THRESHOLD,
  getSalesOpportunityHighlightSummary,
} from '@/lib/insights';
import { ArrowRight, Target, TrendingUp, Wallet } from 'lucide-react';

const SEE_MORE_HREF = '/insights?section=customer#sales-opportunities';

export function SalesOpportunitiesHighlight() {
  const summary = getSalesOpportunityHighlightSummary(3);

  const tiles = [
    {
      key: 'cross',
      tipKey: 'dash_cross_sell_tile' as const,
      label: 'Cross-sell',
      icon: Target,
      primary: `${summary.crossSellCustomerCount} customers`,
      secondary: `${formatCurrency(summary.crossSellIncrementalTotal, 0)}/mo est. incremental`,
    },
    {
      key: 'volume',
      tipKey: 'dash_volume_growth_tile' as const,
      label: `Volume growth (<${SHARE_OF_WALLET_THRESHOLD}% SoW)`,
      icon: Wallet,
      primary: `${summary.volumeCustomerCount} customers`,
      secondary: `${formatCurrency(summary.volumeHeadroomTo50Total, 0)} headroom to 50%`,
    },
    {
      key: 'growth',
      tipKey: 'dash_high_growth_tile' as const,
      label: 'High revenue growth',
      icon: TrendingUp,
      primary: `${summary.highGrowthCustomerCount} customers`,
      secondary: `${formatCurrency(summary.highGrowthAbsoluteTotal, 0)} combined 6-mo $ growth`,
    },
  ];

  return (
    <Card className="mb-6 border-indigo-100 shadow-sm sm:mb-8">
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <CardTitle className="flex flex-wrap items-center gap-2 text-base">
              <Target className="h-4 w-4 text-indigo-600" aria-hidden />
              <HeaderWithTip
                label="Sales Opportunities"
                tipKey="dashboard_sales_opportunities"
              />
            </CardTitle>
            <CardDescription className="mt-1">
              Same figures as Customer Insights — top plays to expand wallet and attach products
            </CardDescription>
          </div>
          <Link
            href={SEE_MORE_HREF}
            className="inline-flex min-h-11 items-center gap-1 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            See more
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {tiles.map((t) => (
            <div
              key={t.key}
              className="rounded-lg border border-gray-100 bg-gray-50/80 p-3"
            >
              <p className="flex items-center gap-1.5 text-xs font-medium text-gray-500">
                <t.icon className="h-3.5 w-3.5 text-indigo-600" aria-hidden />
                <HeaderWithTip label={t.label} tipKey={t.tipKey} />
              </p>
              <p className="mt-1 text-lg font-bold text-gray-900">{t.primary}</p>
              <p className="text-xs text-gray-600">{t.secondary}</p>
            </div>
          ))}
        </div>

        <div className="space-y-2">
          <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
            Top opportunities
          </p>
          <ul className="divide-y divide-gray-100 rounded-lg border border-gray-100">
            {summary.topOpportunities.map((o) => (
              <li
                key={`${o.type}-${o.customerId}`}
                className="flex flex-wrap items-start justify-between gap-2 px-3 py-2.5 text-sm"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium text-gray-900">{o.customerName}</span>
                    <Badge variant="outline" className="text-[10px]">
                      {o.typeLabel}
                    </Badge>
                  </div>
                  <p className="mt-0.5 line-clamp-2 text-xs text-gray-600">{o.pitch}</p>
                </div>
                <span className="shrink-0 font-semibold text-emerald-700">
                  {formatCurrency(o.estDollars, 0)}
                  <span className="font-normal text-gray-400">/mo</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}

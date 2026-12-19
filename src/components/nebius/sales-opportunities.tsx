'use client';

import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { NebiusHeaderWithTip } from '@/components/nebius/info-tip';
import { getSalesOpportunityHighlightSummary } from '@/lib/nebius/data';
import { formatUsd, SHARE_OF_WALLET_THRESHOLD } from '@/lib/nebius/pricing';
import { NEBIUS_PRODUCT } from '@/lib/nebius/product';

export function NebiusSalesOpportunities() {
  const summary = getSalesOpportunityHighlightSummary(3);

  return (
    <Card className="mb-6 sm:mb-8">
      <CardHeader className="pb-3">
        <CardTitle className="text-base">
          <NebiusHeaderWithTip label="Sales opportunities" tipKey="share_of_wallet" />
        </CardTitle>
        <CardDescription>
          Cross-sell, share-of-wallet vs {NEBIUS_PRODUCT.sowCompetitors}, and high-growth accounts
          for Nebius
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-2 text-xs">
          <Badge variant="secondary">
            Cross-sell · {summary.crossSellCustomerCount} accts ·{' '}
            {formatUsd(summary.crossSellIncrementalTotal, 0)} MRR
          </Badge>
          <Badge variant="secondary">
            SoW &lt;{SHARE_OF_WALLET_THRESHOLD}% · {summary.volumeCustomerCount} ·{' '}
            {formatUsd(summary.volumeHeadroomTo50Total, 0)} to 50%
          </Badge>
          <Badge variant="secondary">
            High growth · {summary.highGrowthCustomerCount} · +
            {formatUsd(summary.highGrowthAbsoluteTotal, 0)} MRR
          </Badge>
        </div>
        <ul className="space-y-2">
          {summary.topOpportunities.map((o) => (
            <li
              key={`${o.customerId}-${o.type}`}
              className="rounded-lg border border-gray-100 bg-gray-50/80 px-3 py-2 text-sm"
            >
              <span className="font-medium text-gray-900">{o.customerName}</span>
              <span className="text-gray-500"> · {o.type.replace(/_/g, ' ')}</span>
              <p className="mt-0.5 text-xs text-gray-600">{o.detail}</p>
            </li>
          ))}
        </ul>
        <Link
          href="/nebius/insights?section=customer#sales-opportunities"
          className="text-sm font-medium text-lime-700 hover:text-lime-900"
        >
          View all in Customer Insights →
        </Link>
      </CardContent>
    </Card>
  );
}

'use client';

import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AiAppsHeaderWithTip } from '@/components/ai-apps/info-tip';
import { useProduct, useProductStore } from '@/components/ai-apps/product-provider';
import { getSalesOpportunityHighlightSummary } from '@/lib/ai-apps/data';
import { formatUsd, SHARE_OF_WALLET_THRESHOLD } from '@/lib/ai-apps/pricing';

export function AiAppsSalesOpportunities() {
  const product = useProduct();
  const company = useProductStore((s) => s.company);
  const summary = getSalesOpportunityHighlightSummary(company, 3);

  return (
    <Card className="mb-6 sm:mb-8">
      <CardHeader className="pb-3">
        <CardTitle className="text-base">
          <AiAppsHeaderWithTip label="Sales opportunities" tipKey="share_of_wallet" />
        </CardTitle>
        <CardDescription>
          Cross-sell, share-of-wallet vs {product.sowCompetitors}, and high-growth accounts for{' '}
          {product.name}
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
          href={`${product.basePath}/insights?section=customer#sales-opportunities`}
          className={
            product.accent === 'violet'
              ? 'text-sm font-medium text-violet-700 hover:text-violet-900'
              : 'text-sm font-medium text-teal-700 hover:text-teal-900'
          }
        >
          View all in Customer Insights →
        </Link>
      </CardContent>
    </Card>
  );
}

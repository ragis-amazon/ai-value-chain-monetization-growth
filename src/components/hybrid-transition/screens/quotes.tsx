'use client';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { getCompany } from '@/lib/hybrid-transition/data';
import { formatPct, formatUsd } from '@/lib/hybrid-transition/pricing';
import { useHybridTransitionStore } from '@/lib/hybrid-transition/store';
import { cn } from '@/lib/utils';

export function HybridQuotesScreen() {
  const companyId = useHybridTransitionStore((s) => s.companyId);
  const quotes = useHybridTransitionStore((s) => s.quoteRows)();
  const company = getCompany(companyId);
  const quote = quotes[0];

  if (!quote) {
    return (
      <div className="p-8">
        <p className="text-sm text-gray-500">No sample quotes for this company.</p>
      </div>
    );
  }

  const marginTone =
    quote.grossMarginPct >= 45 ? 'text-green-700 bg-green-50' : quote.grossMarginPct >= 35 ? 'text-amber-800 bg-amber-50' : 'text-red-700 bg-red-50';

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-bold text-gray-900">Hybrid deal desk (CPQ sidecar)</h1>
          <Badge variant="proposed">Demo data</Badge>
        </div>
        <p className="mt-1 text-sm text-gray-500">
          Margin-aware seat + commit + drawdown quote beside {company.cpqStack}
        </p>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>{quote.accountName}</CardTitle>
            <CardDescription>
              {quote.seats.toLocaleString()} seats · {quote.expectedWorkflows.toLocaleString()} expected
              workflows · status {quote.status}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {quote.lines.map((line) => (
              <div
                key={line.label}
                className="flex items-center justify-between rounded-lg border border-gray-100 px-3 py-2 text-sm"
              >
                <div>
                  <p className="font-medium text-gray-900">{line.label}</p>
                  <p className="text-xs uppercase tracking-wide text-gray-400">{line.kind}</p>
                </div>
                <p className="font-semibold text-gray-900">{formatUsd(line.amount)}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Deal gross margin</CardTitle>
            </CardHeader>
            <CardContent>
              <div className={cn('rounded-lg px-3 py-4 text-center', marginTone)}>
                <p className="text-3xl font-bold">{formatPct(quote.grossMarginPct, 0)}</p>
                <p className="mt-1 text-xs">Live guardrail badge</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Sales comp split preview</CardTitle>
              <CardDescription>Booking vs realized drawdown</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Upfront booking</span>
                <span className="font-semibold">{quote.bookingComp}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-stone-200">
                <div className="h-full bg-orange-600" style={{ width: `${quote.bookingComp}%` }} />
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Drawdown payout</span>
                <span className="font-semibold">{quote.drawdownComp}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-stone-200">
                <div className="h-full bg-amber-500" style={{ width: `${quote.drawdownComp}%` }} />
              </div>
              <p className="text-xs text-gray-500">
                Prepaid commit sized to {quote.commitCredits.toLocaleString()} credits
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

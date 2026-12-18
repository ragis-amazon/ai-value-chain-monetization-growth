'use client';

import { useMemo, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { AiAppsHeaderWithTip } from '@/components/ai-apps/info-tip';
import { CompanySwitcher } from '@/components/ai-apps/company-switcher';
import { useAiAppsStore } from '@/lib/ai-apps/store';
import {
  cognitionWorkedExample,
  formatPct,
  formatUsd,
  MARGIN_FLOOR,
  perplexityWorkedExample,
} from '@/lib/ai-apps/pricing';
import { AlertTriangle, CheckCircle2, Shield } from 'lucide-react';

export default function AiAppsQuotesPage() {
  const { company, quotes, setQuoteStatus, updateQuoteSeats, getQuoteEconomics } =
    useAiAppsStore();
  const quote = quotes.find((q) => q.company === company) ?? quotes[0]!;
  const economics = useMemo(() => getQuoteEconomics(quote.id), [getQuoteEconomics, quote]);
  const [condition, setCondition] = useState(
    'Approve with margin-aware routing at 65% COGS envelope'
  );

  const worked =
    company === 'perplexity' ? perplexityWorkedExample() : cognitionWorkedExample();

  function updateSeatQty(skuId: string, quantity: number) {
    const next = quote.seats.map((s) =>
      s.skuId === skuId ? { ...s, quantity: Math.max(0, quantity) } : s
    );
    updateQuoteSeats(quote.id, next);
  }

  return (
    <div className="w-full max-w-full overflow-x-hidden p-4 sm:p-6 lg:p-8">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">CPQ &amp; Deal Desk</h1>
          <p className="mt-1 text-sm text-gray-500">
            Hybrid seats + pool overage — margin floor {formatPct(MARGIN_FLOOR)}
          </p>
        </div>
        <CompanySwitcher />
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Badge variant="secondary">{quote.accountName}</Badge>
        <Badge
          variant={
            quote.status === 'approved' || quote.status === 'signed'
              ? 'success'
              : quote.status === 'pending_deal_desk'
                ? 'warning'
                : quote.status === 'rejected'
                  ? 'danger'
                  : 'outline'
          }
        >
          {quote.status.replace(/_/g, ' ')}
        </Badge>
        {quote.condition && <Badge variant="proposed">{quote.condition}</Badge>}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Seat mix</CardTitle>
              <CardDescription>Mix-and-match Pro/Max or IDE + pooled ACU</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {quote.seats.map((s) => (
                <div key={s.skuId} className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-gray-800">{s.name}</p>
                    <p className="text-xs text-gray-500">{formatUsd(s.unitPrice)}/seat-mo</p>
                  </div>
                  <Input
                    type="number"
                    min={0}
                    className="w-28"
                    value={s.quantity}
                    onChange={(e) => updateSeatQty(s.skuId, Number(e.target.value) || 0)}
                    aria-label={`${s.name} quantity`}
                  />
                </div>
              ))}
              <Input
                type="number"
                label="Overage estimate ($/mo)"
                value={quote.overageEstimateMonthly}
                onChange={(e) =>
                  updateQuoteSeats(
                    quote.id,
                    quote.seats,
                    Number(e.target.value) || 0
                  )
                }
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                <AiAppsHeaderWithTip
                  label="PRD 50-seat worked economics"
                  tipKey="margin_aware_routing"
                />
              </CardTitle>
              <CardDescription>
                Without vs with margin-aware routing (illustrative COGS ratios from PRD §5)
              </CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-sm">
              <div className="rounded-lg border border-red-100 bg-red-50/50 p-3">
                <p className="font-semibold text-red-900">Without routing</p>
                <p>Revenue {formatUsd(worked.monthlyRevenue)}</p>
                <p>COGS {formatUsd(worked.cogsWithoutRouting)}</p>
                <p className="font-bold">{formatPct(worked.gmWithoutRouting)} GM</p>
                {worked.seatInvertedWithoutRouting && (
                  <p className="mt-1 text-xs text-red-800">
                    Power-user COGS {formatUsd(worked.powerUserCogsWithout)} inverts a $40 seat
                  </p>
                )}
              </div>
              <div className="rounded-lg border border-emerald-100 bg-emerald-50/50 p-3">
                <p className="font-semibold text-emerald-900">With routing</p>
                <p>Revenue {formatUsd(worked.monthlyRevenue)}</p>
                <p>COGS {formatUsd(worked.cogsWithRouting)}</p>
                <p className="font-bold">{formatPct(worked.gmWithRouting)} GM</p>
                <p className="mt-1 text-xs text-emerald-800">
                  +{worked.marginRecoveryPts} pts margin recovery
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className={economics.belowFloor ? 'border-red-300' : 'border-emerald-200'}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                {economics.belowFloor ? (
                  <AlertTriangle className="h-4 w-4 text-red-600" aria-hidden />
                ) : (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden />
                )}
                <AiAppsHeaderWithTip label="Live margin panel" tipKey="margin_floor" />
              </CardTitle>
              <CardDescription>Floor {formatPct(MARGIN_FLOOR)}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Seat MRR</span>
                <span className="font-semibold">{formatUsd(economics.seatMrr)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Monthly revenue</span>
                <span className="font-semibold">{formatUsd(economics.monthlyRevenue)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Projected COGS</span>
                <span>{formatUsd(economics.projectedCogs)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Projected GM</span>
                <span
                  className={`text-lg font-bold ${
                    economics.belowFloor ? 'text-red-700' : 'text-emerald-700'
                  }`}
                >
                  {formatPct(economics.projectedGm)}
                </span>
              </div>
              {economics.belowFloor && (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-red-800">
                  Guardrail breach — route to Deal Desk with routing condition.
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Shield className="h-4 w-4" aria-hidden />
                Deal Desk approval
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Input
                label="Approval condition"
                value={condition}
                onChange={(e) => setCondition(e.target.value)}
              />
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setQuoteStatus(quote.id, 'pending_deal_desk')}
                >
                  Submit to Deal Desk
                </Button>
                <Button
                  type="button"
                  variant="success"
                  onClick={() =>
                    setQuoteStatus(quote.id, 'approved', condition.trim() || null)
                  }
                >
                  Approve
                </Button>
                <Button
                  type="button"
                  variant="danger"
                  onClick={() => setQuoteStatus(quote.id, 'rejected', null)}
                >
                  Reject
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={quote.status !== 'approved'}
                  onClick={() => setQuoteStatus(quote.id, 'signed', quote.condition)}
                >
                  Mark signed
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

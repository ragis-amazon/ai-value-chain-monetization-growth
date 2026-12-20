'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { NebiusHeaderWithTip } from '@/components/nebius/info-tip';
import { GPU_SKUS } from '@/lib/nebius/data';
import { useNebiusStore } from '@/lib/nebius/store';
import { useNebiusHydrated } from '@/components/nebius/use-nebius-hydrated';
import {
  COMMIT_LADDER,
  formatPct,
  formatUsd,
  ladderForTerm,
  MARGIN_FLOOR,
  unifiedCommitWorkedExample,
} from '@/lib/nebius/pricing';
import type { GpuPlatform } from '@/lib/nebius/types';
import { AlertTriangle, CheckCircle2, Shield } from 'lucide-react';

const QUOTEABLE = GPU_SKUS.filter((s) => s.onDemand != null);

export function NebiusQuotesScreen() {
  const hydrated = useNebiusHydrated();
  const { quotes, setQuoteStatus, updateQuote, getQuoteEconomics } = useNebiusStore();
  const quote = quotes[0];
  const economics = quote ? getQuoteEconomics(quote.id) : null;
  const [condition, setCondition] = useState(
    'Approve with 40% margin floor and spot drawdown cap at 60% of burst'
  );

  if (!hydrated || !quote || !economics) {
    return <div className="p-8 text-sm text-gray-500">Loading quote…</div>;
  }
  const worked = unifiedCommitWorkedExample();
  const ladder = ladderForTerm(quote.termMonths);

  function patch(p: Parameters<typeof updateQuote>[1]) {
    updateQuote(quote.id, p);
  }

  return (
    <div className="w-full max-w-full overflow-x-hidden p-4 sm:p-6 lg:p-8">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">CPQ &amp; Deal Desk</h1>
          <p className="mt-1 text-sm text-gray-500">
            Unified commit quote builder — GPUs, term, ladder discount, storage, Token Factory.
            Margin floor {formatPct(MARGIN_FLOOR)}.
          </p>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Badge variant="secondary">{quote.accountName}</Badge>
        <Badge variant="outline">
          {quote.platform} · {quote.region}
        </Badge>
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
              <CardTitle className="text-base">
                <NebiusHeaderWithTip label="Unified commit" tipKey="unified_commit" />
              </CardTitle>
              <CardDescription>
                Reserved GPUs × 730 hours bill whether used or not. Burst, storage, and Token
                Factory draw the same commit.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Platform</label>
                <select
                  className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                  value={quote.platform}
                  onChange={(e) => {
                    const platform = e.target.value as GpuPlatform;
                    const sku = QUOTEABLE.find((s) => s.platform === platform);
                    patch({
                      platform,
                      region: sku?.regions[0] ?? quote.region,
                    });
                  }}
                  aria-label="GPU platform"
                >
                  {QUOTEABLE.map((s) => (
                    <option key={s.id} value={s.platform}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <Input
                type="number"
                min={0}
                label="Reserved GPUs"
                value={quote.reservedGpus}
                onChange={(e) => patch({ reservedGpus: Math.max(0, Number(e.target.value) || 0) })}
              />
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">Term</label>
                <select
                  className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                  value={quote.termMonths}
                  onChange={(e) => {
                    const termMonths = Number(e.target.value) as 12 | 36 | 60;
                    patch({
                      termMonths,
                      commitDiscount: ladderForTerm(termMonths).discount,
                    });
                  }}
                  aria-label="Commit term"
                >
                  {COMMIT_LADDER.map((r) => (
                    <option key={r.termMonths} value={r.termMonths}>
                      {r.label} · ladder {formatPct(r.discount, 0)}
                    </option>
                  ))}
                </select>
              </div>
              <Input
                type="number"
                min={0}
                max={0.6}
                step={0.01}
                label="Commit discount vs on-demand"
                value={quote.commitDiscount}
                onChange={(e) =>
                  patch({ commitDiscount: Math.max(0, Number(e.target.value) || 0) })
                }
              />
              <Input
                type="number"
                min={0}
                max={1}
                step={0.01}
                label="Reservation utilization"
                value={quote.reservationUtilization}
                onChange={(e) =>
                  patch({
                    reservationUtilization: Math.min(1, Math.max(0, Number(e.target.value) || 0)),
                  })
                }
              />
              <Input
                type="number"
                min={0}
                max={1}
                step={0.05}
                label="Prepayment share"
                value={quote.prepaymentShare}
                onChange={(e) =>
                  patch({ prepaymentShare: Math.min(1, Math.max(0, Number(e.target.value) || 0)) })
                }
              />
              <Input
                type="number"
                min={0}
                label="Burst GPU-hours / month"
                value={quote.burstHoursMonthly}
                onChange={(e) =>
                  patch({ burstHoursMonthly: Math.max(0, Number(e.target.value) || 0) })
                }
              />
              <Input
                type="number"
                min={0}
                max={1}
                step={0.05}
                label="Spot share of burst"
                value={quote.spotShare}
                onChange={(e) =>
                  patch({ spotShare: Math.min(1, Math.max(0, Number(e.target.value) || 0)) })
                }
              />
              <Input
                type="number"
                min={0}
                step={0.01}
                label="Assumed spot $/GPU-hr"
                value={quote.spotPrice}
                onChange={(e) => patch({ spotPrice: Math.max(0, Number(e.target.value) || 0) })}
              />
              <Input
                type="number"
                min={0}
                step={1}
                label="Storage list $/mo"
                value={quote.storageListMonthly}
                onChange={(e) =>
                  patch({ storageListMonthly: Math.max(0, Number(e.target.value) || 0) })
                }
              />
              <Input
                type="number"
                min={0}
                step={1}
                label="Token Factory list $/mo"
                value={quote.tokenFactoryListMonthly}
                onChange={(e) =>
                  patch({ tokenFactoryListMonthly: Math.max(0, Number(e.target.value) || 0) })
                }
              />
              <Input
                type="number"
                min={0}
                max={0.5}
                step={0.01}
                label="Cross-product discount"
                value={quote.crossProductDiscount}
                onChange={(e) =>
                  patch({ crossProductDiscount: Math.max(0, Number(e.target.value) || 0) })
                }
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                <NebiusHeaderWithTip
                  label="Worked example vs live quote"
                  tipKey="effective_rate"
                />
              </CardTitle>
              <CardDescription>
                PRD Apex 256×H200 reference monthly total {formatUsd(worked.monthlyTotal)}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm">
                {economics.lines.map((l) => (
                  <li key={l.name} className="flex justify-between">
                    <span className="text-gray-500">{l.name}</span>
                    <span className="font-medium">{formatUsd(l.amount)}</span>
                  </li>
                ))}
                <li className="flex justify-between border-t border-gray-100 pt-2">
                  <span className="font-semibold">Monthly unified total</span>
                  <span className="font-bold">{formatUsd(economics.monthlyTotal)}</span>
                </li>
                <li className="flex justify-between">
                  <span className="text-gray-500">All on-demand baseline</span>
                  <span>{formatUsd(economics.baseline)}</span>
                </li>
                <li className="flex justify-between">
                  <span className="text-gray-500">Customer saves</span>
                  <span className="text-emerald-700">
                    {formatUsd(economics.savings)} ({formatPct(economics.savingsPct)})
                  </span>
                </li>
              </ul>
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
                <NebiusHeaderWithTip label="Live margin panel" tipKey="margin_floor" />
              </CardTitle>
              <CardDescription>
                Floor {formatPct(MARGIN_FLOOR)} · ladder {formatPct(ladder.discount, 0)} ·
                negotiated {formatPct(quote.commitDiscount, 0)}
                {economics.discountVsLadder > 0 ? ' · extra discount vs ladder' : ''}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Effective $/GPU-hr used</span>
                <span className="font-semibold">
                  {formatUsd(economics.effectivePerGpuHour, 2)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Annual commit</span>
                <span className="font-semibold">{formatUsd(economics.annualCommit)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Prepaid</span>
                <span>{formatUsd(economics.prepaid)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Idle reserved value</span>
                <span>{formatUsd(economics.idleReservedValue)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Break-even utilization</span>
                <span>{formatPct(economics.breakEvenUtilization)}</span>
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
                  Guardrail breach — route to Deal Desk before approval.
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

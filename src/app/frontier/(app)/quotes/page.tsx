'use client';

import { useMemo, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { FrontierHeaderWithTip } from '@/components/frontier/info-tip';
import { useFrontierStore } from '@/lib/frontier/store';
import {
  ENTERPRISE_POOL_LADDER,
  MARGIN_FLOOR,
  computeQuoteEconomics,
  formatPct,
  formatUsd,
} from '@/lib/frontier/pricing';
import type { SeatTier } from '@/lib/frontier/types';
import { AlertTriangle, CheckCircle2, Shield } from 'lucide-react';

const TIER_OPTIONS: Exclude<SeatTier, 'free' | 'plus'>[] = ['premium', 'super', 'ultra'];

export default function FrontierQuotesPage() {
  const {
    quote,
    updateQuoteSeats,
    quoteTokensMonthly,
    quoteToolsMonthly,
    quoteSeatsMonthly,
    quoteAgentRunsMonthly,
    setQuoteEconomicsInputs,
    setQuoteStatus,
  } = useFrontierStore();

  const [approvalNote, setApprovalNote] = useState(
    'Approve with per-routine cap on Nightly code review swarm at 50,000 credits'
  );

  const economics = useMemo(
    () =>
      computeQuoteEconomics({
        tokensMonthly: quoteTokensMonthly,
        toolsMonthly: quoteToolsMonthly,
        seatsMonthly: quoteSeatsMonthly,
        agentRunsMonthly: quoteAgentRunsMonthly,
      }),
    [
      quoteTokensMonthly,
      quoteToolsMonthly,
      quoteSeatsMonthly,
      quoteAgentRunsMonthly,
    ]
  );

  function updateSeat(tier: SeatTier, quantity: number) {
    const existing = quote.seats.find((s) => s.tier === tier);
    const unitPrice =
      existing?.unitPrice ??
      (tier === 'premium' ? 30 : tier === 'super' ? 100 : tier === 'ultra' ? 200 : 8);
    const next = quote.seats.filter((s) => s.tier !== tier);
    if (quantity > 0) next.push({ tier, quantity, unitPrice });
    // keep stable order
    next.sort(
      (a, b) => TIER_OPTIONS.indexOf(a.tier as (typeof TIER_OPTIONS)[number]) -
        TIER_OPTIONS.indexOf(b.tier as (typeof TIER_OPTIONS)[number])
    );
    updateQuoteSeats(next);
  }

  function seatQty(tier: SeatTier): number {
    return quote.seats.find((s) => s.tier === tier)?.quantity ?? 0;
  }

  return (
    <div className="w-full max-w-full overflow-x-hidden p-4 sm:p-6 lg:p-8">
      <div className="mb-6 sm:mb-8">
        <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">Enterprise Quote Builder</h1>
        <p className="mt-1 text-sm text-gray-500">
          Mixed-tier seats + Enterprise Pool + API commit — ladder, live margin, Deal Desk
        </p>
      </div>

      <div className="mb-6 flex flex-wrap items-center gap-2">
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
        {quote.routineCapCondition && (
          <Badge variant="proposed">Condition: {quote.routineCapCondition}</Badge>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Mixed-tier seats</CardTitle>
              <CardDescription>e.g. 150 Premium / 40 Super / 10 Ultra (PRD default)</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {TIER_OPTIONS.map((tier) => (
                <div key={tier} className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium capitalize text-gray-800">{tier}</p>
                    <p className="text-xs text-gray-500">
                      {formatUsd(
                        quote.seats.find((s) => s.tier === tier)?.unitPrice ??
                          (tier === 'premium' ? 30 : tier === 'super' ? 100 : 200)
                      )}
                      /seat-mo
                    </p>
                  </div>
                  <Input
                    type="number"
                    min={0}
                    className="w-28"
                    value={seatQty(tier)}
                    onChange={(e) => updateSeat(tier, Math.max(0, Number(e.target.value) || 0))}
                    aria-label={`${tier} seats`}
                  />
                </div>
              ))}
              <p className="text-sm text-gray-700">
                Seat MRR:{' '}
                <span className="font-bold">{formatUsd(quoteSeatsMonthly)}</span>
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Usage &amp; pool commit (monthly list $)</CardTitle>
              <CardDescription>
                Tokens, tools and agent runs past seat pools feed the annual list → ladder
              </CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Input
                type="number"
                label="API tokens (list $/mo)"
                value={quoteTokensMonthly}
                onChange={(e) =>
                  setQuoteEconomicsInputs({ tokensMonthly: Number(e.target.value) || 0 })
                }
              />
              <Input
                type="number"
                label="Tools / search (list $/mo)"
                value={quoteToolsMonthly}
                onChange={(e) =>
                  setQuoteEconomicsInputs({ toolsMonthly: Number(e.target.value) || 0 })
                }
              />
              <Input
                type="number"
                label="Agent runs past pools (list $/mo)"
                value={quoteAgentRunsMonthly}
                onChange={(e) =>
                  setQuoteEconomicsInputs({ agentRunsMonthly: Number(e.target.value) || 0 })
                }
              />
              <div className="rounded-lg bg-slate-50 p-3 text-sm">
                <p>
                  Monthly list:{' '}
                  <span className="font-bold">{formatUsd(economics.monthlyList)}</span>
                </p>
                <p>
                  Annual list:{' '}
                  <span className="font-bold">{formatUsd(economics.annualList)}</span>
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                <FrontierHeaderWithTip label="Volume discount ladder" tipKey="commit_ladder" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {ENTERPRISE_POOL_LADDER.map((tier) => {
                  const active = economics.tier.label === tier.label;
                  return (
                    <li
                      key={tier.label}
                      className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm ${
                        active ? 'border-indigo-600 bg-indigo-50' : 'border-gray-100'
                      }`}
                    >
                      <span className="font-medium">
                        {tier.label}{' '}
                        {active && <Badge variant="baseten">Selected</Badge>}
                      </span>
                      <span className="text-gray-600">
                        {formatPct(tier.discount)} · {tier.extras[0]}
                      </span>
                    </li>
                  );
                })}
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
                <FrontierHeaderWithTip label="Live margin panel" tipKey="margin_floor" />
              </CardTitle>
              <CardDescription>
                Floor {formatPct(MARGIN_FLOOR)} — breaches require Deal Desk
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Ladder</span>
                <span className="font-semibold">
                  {economics.tier.label} ({formatPct(economics.discount)})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Commit price</span>
                <span className="font-semibold">{formatUsd(economics.commitUsd)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Projected annual COGS</span>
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
                  Guardrail breach — route to Deal Desk. Consider a routine-cap condition on
                  agent-heavy spend.
                </p>
              )}
              <div className="space-y-1 border-t border-gray-100 pt-3 text-xs text-gray-600">
                <p>Tokens COGS ratio 40% · Tools 30% · Seats 50% · Agent runs 60%</p>
                {(
                  Object.entries(economics.breakdown) as [
                    string,
                    { list: number; cogs: number },
                  ][]
                ).map(([k, v]) => (
                  <p key={k}>
                    {k}: list {formatUsd(v.list)}/mo → COGS {formatUsd(v.cogs)}/mo
                  </p>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Shield className="h-4 w-4" aria-hidden />
                Deal Desk approval
              </CardTitle>
              <CardDescription>Interactive approval flow with optional routine cap</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Input
                label="Approval condition (optional)"
                value={approvalNote}
                onChange={(e) => setApprovalNote(e.target.value)}
              />
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setQuoteStatus('pending_deal_desk')}
                >
                  Submit to Deal Desk
                </Button>
                <Button
                  type="button"
                  variant="success"
                  onClick={() =>
                    setQuoteStatus(
                      'approved',
                      approvalNote.trim() || 'Approved without additional conditions'
                    )
                  }
                >
                  Approve (+ condition)
                </Button>
                <Button
                  type="button"
                  variant="danger"
                  onClick={() => setQuoteStatus('rejected', null)}
                >
                  Reject
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setQuoteStatus('signed', quote.routineCapCondition)}
                  disabled={quote.status !== 'approved'}
                >
                  Mark signed
                </Button>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  updateQuoteSeats([
                    { tier: 'premium', quantity: 150, unitPrice: 30 },
                    { tier: 'super', quantity: 40, unitPrice: 100 },
                    { tier: 'ultra', quantity: 10, unitPrice: 200 },
                  ]);
                  setQuoteEconomicsInputs({
                    tokensMonthly: 4940,
                    toolsMonthly: 1000,
                    seatsMonthly: 10500,
                    agentRunsMonthly: 21000,
                  });
                  setQuoteStatus('draft', null);
                }}
              >
                Reset to PRD default scenario
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

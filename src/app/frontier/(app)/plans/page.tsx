'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { FrontierHeaderWithTip } from '@/components/frontier/info-tip';
import {
  ENTITLEMENT_MATRIX,
  PLUS_BASE_WEEKLY_CREDITS,
  SEAT_PLANS,
} from '@/lib/frontier/data';
import { ENTERPRISE_POOL_LADDER, formatPct, formatUsd } from '@/lib/frontier/pricing';
import type { SeatTier } from '@/lib/frontier/types';
import Link from 'next/link';

function cell(v: boolean | string) {
  if (v === true) return <Badge variant="success">Yes</Badge>;
  if (v === false) return <span className="text-gray-400">—</span>;
  return <Badge variant="outline">{v}</Badge>;
}

export default function FrontierPlansPage() {
  const [mixed, setMixed] = useState<Record<Exclude<SeatTier, 'free'>, number>>({
    plus: 0,
    premium: 20,
    super: 5,
    ultra: 1,
  });
  const [pooledTeams, setPooledTeams] = useState(false);

  const seatMrr = (Object.keys(mixed) as (keyof typeof mixed)[]).reduce((s, tier) => {
    const plan = SEAT_PLANS.find((p) => p.tier === tier)!;
    return s + mixed[tier] * plan.monthlyPrice;
  }, 0);

  const weeklyCredits = (Object.keys(mixed) as (keyof typeof mixed)[]).reduce((s, tier) => {
    const plan = SEAT_PLANS.find((p) => p.tier === tier)!;
    return s + mixed[tier] * plan.weeklyPoolCredits;
  }, 0);

  return (
    <div className="w-full max-w-full overflow-x-hidden p-4 sm:p-6 lg:p-8">
      <div className="mb-6 sm:mb-8">
        <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">Plans, Seats &amp; Pools</h1>
        <p className="mt-1 text-sm text-gray-500">
          The X Subscription tiers in credits — mixed-tier Teams, Pooled Teams, Enterprise Pool
        </p>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
        {SEAT_PLANS.map((plan) => (
          <Card key={plan.tier}>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">{plan.name}</CardTitle>
              <CardDescription>
                {formatUsd(plan.monthlyPrice)}/mo
                {plan.annualPrice > 0 ? ` · ${formatUsd(plan.annualPrice)}/yr` : ''}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p>
                <FrontierHeaderWithTip label="Weekly pool" tipKey="seat_pool" />:{' '}
                <span className="font-semibold">
                  {plan.weeklyPoolCredits.toLocaleString()} credits
                </span>
                {plan.poolMultiple > 0 ? (
                  <span className="text-gray-500"> ({plan.poolMultiple}x Plus)</span>
                ) : null}
              </p>
              <p className="text-xs text-gray-500">
                Grok Bot: {plan.grokBot ? 'Yes' : 'No'} · API: {plan.apiAccess ? 'Yes' : 'No'}
              </p>
              <ul className="list-disc space-y-0.5 pl-4 text-xs text-gray-600">
                {plan.entitlements.map((e) => (
                  <li key={e}>{e}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>

      <p className="mb-6 text-xs text-gray-500">
        Proposed credit unit: Plus base = {PLUS_BASE_WEEKLY_CREDITS} credits/week (1 credit = $0.01
        at list). Published multiples: Free limited · Plus 1x · Premium 4x · Super 15x · Ultra 50x.
      </p>

      <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Mixed-tier Teams builder</CardTitle>
            <CardDescription>
              Seats don&apos;t share pools unless Pooled Teams or Enterprise is on
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {(Object.keys(mixed) as (keyof typeof mixed)[]).map((tier) => (
              <div key={tier} className="flex items-center justify-between gap-3">
                <label className="text-sm font-medium capitalize text-gray-700" htmlFor={`seat-${tier}`}>
                  {tier}
                </label>
                <Input
                  id={`seat-${tier}`}
                  type="number"
                  min={0}
                  className="w-28"
                  value={mixed[tier]}
                  onChange={(e) =>
                    setMixed((m) => ({ ...m, [tier]: Math.max(0, Number(e.target.value) || 0) }))
                  }
                />
              </div>
            ))}
            <div className="rounded-lg bg-slate-50 p-3 text-sm">
              <p>
                Seat MRR: <span className="font-bold">{formatUsd(seatMrr)}</span>
              </p>
              <p>
                Combined weekly seat pools:{' '}
                <span className="font-bold">{weeklyCredits.toLocaleString()} credits</span>
              </p>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={pooledTeams}
                onChange={(e) => setPooledTeams(e.target.checked)}
              />
              <FrontierHeaderWithTip
                label="Enable Pooled Teams add-on (proposed)"
                tipKey="pooled_teams"
              />
            </label>
            {pooledTeams && (
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
                Shared team pool at Tier 1 ladder entry with optional annual billing. Experiment:
                rollover 0% vs 10%; ladder entry $100k vs $250k.
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              <FrontierHeaderWithTip label="Enterprise Pool ladder" tipKey="commit_ladder" />
            </CardTitle>
            <CardDescription>Annual commit at list → discount &amp; extras</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {ENTERPRISE_POOL_LADDER.map((tier) => (
                <li
                  key={tier.label}
                  className="rounded-lg border border-gray-100 px-3 py-2.5 text-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-gray-900">{tier.label}</span>
                    <Badge variant="baseten">{formatPct(tier.discount)} off</Badge>
                  </div>
                  <p className="mt-1 text-xs text-gray-600">
                    {formatUsd(tier.minAnnual)}
                    {tier.maxAnnual != null ? ` – ${formatUsd(tier.maxAnnual)}` : '+'} annual list
                  </p>
                  <p className="text-xs text-gray-500">{tier.extras.join(' · ')}</p>
                </li>
              ))}
            </ul>
            <Link
              href="/frontier/quotes"
              className="mt-4 inline-flex items-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Open Quote Builder →
            </Link>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Entitlement matrix</CardTitle>
          <CardDescription>Interactive view of plan capabilities</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Feature</TableHead>
                <TableHead>Free</TableHead>
                <TableHead>Plus</TableHead>
                <TableHead>Premium</TableHead>
                <TableHead>Super</TableHead>
                <TableHead>Ultra</TableHead>
                <TableHead>Pooled Teams</TableHead>
                <TableHead>Enterprise</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {ENTITLEMENT_MATRIX.map((row) => (
                <TableRow key={row.feature}>
                  <TableCell className="font-medium">{row.feature}</TableCell>
                  <TableCell>{cell(row.free)}</TableCell>
                  <TableCell>{cell(row.plus)}</TableCell>
                  <TableCell>{cell(row.premium)}</TableCell>
                  <TableCell>{cell(row.super)}</TableCell>
                  <TableCell>{cell(row.ultra)}</TableCell>
                  <TableCell>{cell(row.pooledTeams)}</TableCell>
                  <TableCell>{cell(row.enterprise)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

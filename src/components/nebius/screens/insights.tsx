'use client';

import { useEffect, useMemo, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { NebiusHeaderWithTip } from '@/components/nebius/info-tip';
import {
  buildCrossSell,
  buildHighGrowth,
  buildVolumeOpportunities,
  cohortCounts,
  revenueByProduct,
  SAMPLE_ACCOUNTS,
} from '@/lib/nebius/data';
import { formatPct, formatUsd, MARGIN_FLOOR, SHARE_OF_WALLET_THRESHOLD } from '@/lib/nebius/pricing';
import { NEBIUS_PRODUCT } from '@/lib/nebius/product';

type Section = 'product' | 'customer';

export function AiNebiusInsightsInner() {
  const searchParams = useSearchParams();
  const urlSection: Section =
    searchParams.get('section') === 'customer' ? 'customer' : 'product';
  const [manual, setManual] = useState<Section | null>(null);
  const section = manual ?? urlSection;

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.location.hash.replace('#', '') === 'sales-opportunities') {
      document.getElementById('sales-opportunities')?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [urlSection]);

  const products = revenueByProduct();
  const cohorts = cohortCounts();
  const cross = useMemo(() => buildCrossSell(), []);
  const volume = useMemo(() => buildVolumeOpportunities(), []);
  const growth = useMemo(() => buildHighGrowth(), []);

  return (
    <div className="w-full max-w-full overflow-x-hidden p-4 sm:p-6 lg:p-8">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">
            Products &amp; Customer Insights
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Nebius cohorts, cross-sell, SoW vs {NEBIUS_PRODUCT.sowCompetitors}, and high-growth
            accounts
          </p>
        </div>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        <Button
          type="button"
          variant={section === 'product' ? 'default' : 'outline'}
          className={section === 'product' ? 'bg-lime-700 hover:bg-lime-800' : undefined}
          onClick={() => setManual('product')}
        >
          Product Insights
        </Button>
        <Button
          type="button"
          variant={section === 'customer' ? 'default' : 'outline'}
          className={section === 'customer' ? 'bg-lime-700 hover:bg-lime-800' : undefined}
          onClick={() => setManual('customer')}
        >
          Customer Insights
        </Button>
      </div>

      {section === 'product' ? (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                <NebiusHeaderWithTip label="GM by product line" tipKey="cogs" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead>Revenue</TableHead>
                    <TableHead>GM</TableHead>
                    <TableHead>vs 40% floor</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {products.map((p) => (
                    <TableRow key={p.name}>
                      <TableCell className="font-medium">{p.name}</TableCell>
                      <TableCell>{formatUsd(p.revenue)}</TableCell>
                      <TableCell
                        className={
                          p.gm < MARGIN_FLOOR ? 'font-semibold text-red-700' : 'text-emerald-700'
                        }
                      >
                        {formatPct(p.gm)}
                      </TableCell>
                      <TableCell>
                        {p.gm < MARGIN_FLOOR ? (
                          <Badge variant="danger">Below</Badge>
                        ) : (
                          <Badge variant="success">OK</Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                <NebiusHeaderWithTip
                  label="Reservation utilization by account"
                  tipKey="reservation_utilization"
                />
              </CardTitle>
              <CardDescription>Idle reserved hours still bill at the committed rate</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {SAMPLE_ACCOUNTS.map((a) => (
                <div key={a.id}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span className="font-medium">{a.name}</span>
                    <span>
                      {a.reservedGpus > 0
                        ? `${formatPct(a.reservationUtilization, 0)} · ${a.reservedGpus} ${a.gpuPlatform}`
                        : `${a.entryMotion.replace('_', ' ')} entry`}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                    <div
                      className={`h-full rounded-full ${
                        a.reservedGpus === 0
                          ? 'bg-gray-300'
                          : a.reservationUtilization < 0.6
                            ? 'bg-amber-500'
                            : 'bg-lime-600'
                      }`}
                      style={{
                        width: `${Math.min(100, (a.reservedGpus > 0 ? a.reservationUtilization : 0) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      ) : (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                <NebiusHeaderWithTip label="Margin cohorts" tipKey="nrr" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-3 text-center">
                {(
                  [
                    ['healthy', cohorts.healthy, 'bg-emerald-600'],
                    ['compressed', cohorts.compressed, 'bg-amber-500'],
                    ['margin_inverted', cohorts.margin_inverted, 'bg-red-600'],
                  ] as const
                ).map(([key, count, color]) => (
                  <div key={key} className={`rounded-lg ${color} p-4 text-white`}>
                    <p className="text-xs uppercase tracking-wide opacity-90">
                      {key.replace('_', ' ')}
                    </p>
                    <p className="mt-1 text-2xl font-bold">{count}</p>
                  </div>
                ))}
              </div>
              <ul className="mt-4 space-y-2 text-sm">
                {SAMPLE_ACCOUNTS.map((a) => (
                  <li
                    key={a.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-gray-100 px-3 py-2"
                  >
                    <span className="font-medium">{a.name}</span>
                    <span className="text-gray-600">
                      {formatPct(a.blendedGm)} GM · {a.marginCohort.replace('_', ' ')} ·{' '}
                      {a.entryMotion.replace('_', ' ')} · NRR {a.nrr}%
                    </span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card id="sales-opportunities">
            <CardHeader>
              <CardTitle className="text-base">
                <NebiusHeaderWithTip label="Sales Opportunities" tipKey="sales_opportunities" />
              </CardTitle>
              <CardDescription>
                Cross-sell · Volume (&lt;{SHARE_OF_WALLET_THRESHOLD}% SoW vs{' '}
                {NEBIUS_PRODUCT.sowCompetitors}) · High growth
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="mb-2 text-sm font-semibold">
                  <NebiusHeaderWithTip label="Cross-sell engine" tipKey="cross_sell" />
                </h3>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Account</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Pitch</TableHead>
                      <TableHead>Inc. MRR</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {cross.map((c) => (
                      <TableRow key={`${c.accountId}-${c.type}`}>
                        <TableCell className="font-medium">{c.accountName}</TableCell>
                        <TableCell>
                          <Badge variant="secondary">{c.type.replace(/_/g, ' ')}</Badge>
                        </TableCell>
                        <TableCell className="max-w-xs text-xs text-gray-600">{c.pitch}</TableCell>
                        <TableCell>{formatUsd(c.incrementalMrr)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <div>
                <h3 className="mb-2 text-sm font-semibold">
                  <NebiusHeaderWithTip label="Share of wallet" tipKey="share_of_wallet" />
                </h3>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Account</TableHead>
                      <TableHead>SoW</TableHead>
                      <TableHead>Competitor $/mo</TableHead>
                      <TableHead>Headroom to 50%</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {volume.map((v) => (
                      <TableRow key={v.accountId}>
                        <TableCell className="font-medium">{v.accountName}</TableCell>
                        <TableCell>{v.shareOfWallet}%</TableCell>
                        <TableCell>{formatUsd(v.competitorSpendMonthly)}</TableCell>
                        <TableCell>{formatUsd(v.headroomTo50)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <div>
                <h3 className="mb-2 text-sm font-semibold">
                  <NebiusHeaderWithTip label="High revenue growth" tipKey="high_growth" />
                </h3>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Account</TableHead>
                      <TableHead>MRR</TableHead>
                      <TableHead>QoQ</TableHead>
                      <TableHead>$ growth</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {growth.map((g) => (
                      <TableRow key={g.accountId}>
                        <TableCell className="font-medium">{g.accountName}</TableCell>
                        <TableCell>{formatUsd(g.mrr)}</TableCell>
                        <TableCell className="text-emerald-700">
                          +{Math.round(g.qoqGrowth * 100)}%
                        </TableCell>
                        <TableCell>{formatUsd(g.absoluteGrowth)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Cohorts by entry motion</CardTitle>
              <CardDescription>First motion: spot, PAYG, reserved, Token Factory</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {(['spot', 'payg', 'reserved', 'token_factory'] as const).map((motion) => {
                  const rows = SAMPLE_ACCOUNTS.filter((a) => a.entryMotion === motion);
                  const nrr =
                    rows.length > 0
                      ? Math.round(rows.reduce((s, a) => s + a.nrr, 0) / rows.length)
                      : 0;
                  return (
                    <div key={motion} className="rounded-lg bg-lime-700 p-3 text-center text-white">
                      <p className="text-xs uppercase tracking-wide opacity-90">
                        {motion.replace('_', ' ')}
                      </p>
                      <p className="mt-1 text-lg font-bold">{rows.length}</p>
                      <p className="text-xs opacity-90">{nrr ? `NRR ${nrr}%` : '—'}</p>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

export function NebiusInsightsScreen() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-gray-500">Loading insights…</div>}>
      <AiNebiusInsightsInner />
    </Suspense>
  );
}

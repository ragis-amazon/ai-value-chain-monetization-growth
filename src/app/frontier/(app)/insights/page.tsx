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
import { FrontierHeaderWithTip } from '@/components/frontier/info-tip';
import { useFrontierStore } from '@/lib/frontier/store';
import {
  buildCrossSellOpportunities,
  buildHighGrowthCustomers,
  buildVolumeOpportunities,
} from '@/lib/frontier/data';
import { formatPct, formatUsd, SHARE_OF_WALLET_THRESHOLD } from '@/lib/frontier/pricing';

type Section = 'product' | 'customer';

function InsightsInner() {
  const searchParams = useSearchParams();
  const urlSection: Section =
    searchParams.get('section') === 'customer' ? 'customer' : 'product';
  const [manualSection, setManualSection] = useState<Section | null>(null);
  const section = manualSection ?? urlSection;
  const { accounts } = useFrontierStore();

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const hash = window.location.hash.replace('#', '');
    if (hash === 'sales-opportunities') {
      document.getElementById('sales-opportunities')?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [urlSection]);

  const cross = useMemo(() => buildCrossSellOpportunities(accounts), [accounts]);
  const volume = useMemo(() => buildVolumeOpportunities(accounts), [accounts]);
  const growth = useMemo(() => buildHighGrowthCustomers(accounts), [accounts]);

  const gmBySurface = [
    { surface: 'API tokens', gm: 0.58, revenue: 285000 },
    { surface: 'Tools / search', gm: 0.68, revenue: 42000 },
    { surface: 'Seats', gm: 0.5, revenue: 198000 },
    { surface: 'Grok Bot / agents', gm: 0.36, revenue: 310000 },
    { surface: 'Imagine / Voice', gm: 0.45, revenue: 54000 },
  ];

  const discountDist = [
    { band: 'List (0%)', accounts: 2, arr: 180000 },
    { band: 'Tier 1 (0%) pool', accounts: 1, arr: 120000 },
    { band: 'Tier 2 (8%)', accounts: 1, arr: 413000 },
    { band: 'Tier 3 (15%)', accounts: 1, arr: 1200000 },
  ];

  return (
    <div className="w-full max-w-full overflow-x-hidden p-4 sm:p-6 lg:p-8">
      <div className="mb-6 sm:mb-8">
        <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">
          Products &amp; Customer Insights
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Margin, pools and experiments — plus cross-sell, SoW and cohorts
        </p>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        <Button
          type="button"
          variant={section === 'product' ? 'default' : 'outline'}
          onClick={() => setManualSection('product')}
        >
          Product Insights
        </Button>
        <Button
          type="button"
          variant={section === 'customer' ? 'default' : 'outline'}
          onClick={() => setManualSection('customer')}
        >
          Customer Insights
        </Button>
      </div>

      {section === 'product' ? (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                <FrontierHeaderWithTip label="GM by surface & tier" tipKey="gm_by_surface" />
              </CardTitle>
              <CardDescription>Illustrative platform rollup</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Surface</TableHead>
                    <TableHead>Revenue</TableHead>
                    <TableHead>GM</TableHead>
                    <TableHead>vs 40% floor</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {gmBySurface.map((r) => (
                    <TableRow key={r.surface}>
                      <TableCell className="font-medium">{r.surface}</TableCell>
                      <TableCell>{formatUsd(r.revenue)}</TableCell>
                      <TableCell
                        className={r.gm < 0.4 ? 'font-semibold text-red-700' : 'text-emerald-700'}
                      >
                        {formatPct(r.gm)}
                      </TableCell>
                      <TableCell>
                        {r.gm < 0.4 ? (
                          <Badge variant="danger">Below floor</Badge>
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

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  <FrontierHeaderWithTip
                    label="Pool utilization & breakage"
                    tipKey="breakage"
                  />
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {accounts.map((a) => (
                  <div key={a.id}>
                    <div className="mb-1 flex justify-between text-sm">
                      <span className="font-medium">{a.name}</span>
                      <span>{Math.round(a.poolUtilization * 100)}%</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                      <div
                        className={`h-full rounded-full ${
                          a.poolUtilization > 0.9
                            ? 'bg-red-500'
                            : a.poolUtilization < 0.7
                              ? 'bg-amber-500'
                              : 'bg-emerald-600'
                        }`}
                        style={{ width: `${Math.min(100, a.poolUtilization * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
                <p className="text-xs text-gray-500">
                  Target 70–90%. Low utilization → breakage risk; high → top-up / pool upsell.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Discount distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm">
                  {discountDist.map((d) => (
                    <li
                      key={d.band}
                      className="flex justify-between gap-2 rounded-lg border border-gray-100 px-3 py-2"
                    >
                      <span>{d.band}</span>
                      <span className="text-gray-600">
                        {d.accounts} acct · {formatUsd(d.arr)} ARR
                      </span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                <FrontierHeaderWithTip
                  label="Pooled Teams A/B experiment"
                  tipKey="experiment_pooled"
                />
              </CardTitle>
              <CardDescription>
                Rollover 0% vs 10% · ladder entry $100k vs $250k
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Variant</TableHead>
                    <TableHead>Conversion</TableHead>
                    <TableHead>ARPU lift</TableHead>
                    <TableHead>GM</TableHead>
                    <TableHead>Churn guardrail</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell className="font-medium">A · 0% rollover · $250k entry</TableCell>
                    <TableCell>4.2%</TableCell>
                    <TableCell>+11%</TableCell>
                    <TableCell>43%</TableCell>
                    <TableCell>
                      <Badge variant="success">Pass</Badge>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">B · 10% rollover · $100k entry</TableCell>
                    <TableCell>6.8%</TableCell>
                    <TableCell>+18%</TableCell>
                    <TableCell>39%</TableCell>
                    <TableCell>
                      <Badge variant="warning">Watch</Badge>
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
              <p className="mt-3 text-xs text-gray-500">
                Illustrative readout — ship with churn guardrail before expanding $100k entry.
              </p>
            </CardContent>
          </Card>
        </div>
      ) : (
        <div className="space-y-6">
          <Card id="sales-opportunities">
            <CardHeader>
              <CardTitle className="text-base">
                <FrontierHeaderWithTip
                  label="Sales Opportunities"
                  tipKey="sales_opportunities"
                />
              </CardTitle>
              <CardDescription>
                Cross-sell · Volume growth (&lt;{SHARE_OF_WALLET_THRESHOLD}% SoW) · High revenue
                growth
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="mb-2 text-sm font-semibold text-gray-800">
                  <FrontierHeaderWithTip label="Cross-sell adoption matrix" tipKey="cross_sell" />
                </h3>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Account</TableHead>
                      <TableHead>API</TableHead>
                      <TableHead>Grok Build</TableHead>
                      <TableHead>Grok Bot</TableHead>
                      <TableHead>Enterprise</TableHead>
                      <TableHead>Pitch</TableHead>
                      <TableHead>Inc. MRR</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {cross.map((c) => (
                      <TableRow key={c.accountId}>
                        <TableCell className="font-medium">{c.accountName}</TableCell>
                        <TableCell>{c.hasApi ? '✓' : '—'}</TableCell>
                        <TableCell>{c.hasGrokBuild ? '✓' : '—'}</TableCell>
                        <TableCell>{c.hasGrokBot ? '✓' : '—'}</TableCell>
                        <TableCell>{c.hasEnterprise ? '✓' : '—'}</TableCell>
                        <TableCell className="max-w-xs text-xs text-gray-600">{c.pitch}</TableCell>
                        <TableCell>{formatUsd(c.incrementalMrr)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <div>
                <h3 className="mb-2 text-sm font-semibold text-gray-800">
                  <FrontierHeaderWithTip
                    label={`Volume growth (<${SHARE_OF_WALLET_THRESHOLD}% SoW vs OpenAI/Anthropic/Google)`}
                    tipKey="share_of_wallet"
                  />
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
                <h3 className="mb-2 text-sm font-semibold text-gray-800">
                  <FrontierHeaderWithTip label="High revenue growth" tipKey="high_growth" />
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

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Customer cohorts · NRR heatmap</CardTitle>
                <CardDescription>By segment / lifecycle (illustrative)</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  {[
                    { label: 'Self-serve', nrr: 150 },
                    { label: 'Teams', nrr: 138 },
                    { label: 'Enterprise', nrr: 131 },
                    { label: 'Month 0–3', nrr: 112 },
                    { label: 'Month 4–12', nrr: 128 },
                    { label: 'Year 2+', nrr: 141 },
                  ].map((c) => (
                    <div
                      key={c.label}
                      className="rounded-lg p-3 text-white"
                      style={{
                        backgroundColor: `rgba(15, 23, 42, ${0.35 + (c.nrr - 100) / 100})`,
                      }}
                    >
                      <p className="font-medium">{c.label}</p>
                      <p className="mt-1 text-lg font-bold">{c.nrr}%</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  <FrontierHeaderWithTip label="Pool health" tipKey="pool_utilization" />
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm">
                  {accounts.map((a) => (
                    <li
                      key={a.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-gray-100 px-3 py-2"
                    >
                      <span className="font-medium">{a.name}</span>
                      <span className="text-gray-600">
                        {Math.round(a.poolUtilization * 100)}% util · {a.shareOfWallet}% SoW · NRR{' '}
                        {a.nrr}%
                      </span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}

export default function FrontierInsightsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-gray-500">Loading insights…</div>}>
      <InsightsInner />
    </Suspense>
  );
}

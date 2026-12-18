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
import { AiAppsHeaderWithTip } from '@/components/ai-apps/info-tip';
import {
  accountsFor,
  buildCrossSellOpportunities,
  buildHighGrowth,
  buildVolumeOpportunities,
  cohortCounts,
  experimentsFor,
  revenueByProduct,
} from '@/lib/ai-apps/data';
import { useProduct, useProductStore } from '@/components/ai-apps/product-provider';
import { formatPct, formatUsd, SHARE_OF_WALLET_THRESHOLD } from '@/lib/ai-apps/pricing';

type Section = 'product' | 'customer';

export function AiAppsInsightsInner() {
  const searchParams = useSearchParams();
  const urlSection: Section =
    searchParams.get('section') === 'customer' ? 'customer' : 'product';
  const [manual, setManual] = useState<Section | null>(null);
  const section = manual ?? urlSection;
  const product = useProduct();
  const company = useProductStore((s) => s.company);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.location.hash.replace('#', '') === 'sales-opportunities') {
      document.getElementById('sales-opportunities')?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [urlSection]);

  const accounts = accountsFor(company);
  const products = revenueByProduct(company);
  const cohorts = cohortCounts(company);
  const experiments = experimentsFor(company);
  const cross = useMemo(() => buildCrossSellOpportunities(company), [company]);
  const volume = useMemo(() => buildVolumeOpportunities(company), [company]);
  const growth = useMemo(() => buildHighGrowth(company), [company]);

  return (
    <div className="w-full max-w-full overflow-x-hidden p-4 sm:p-6 lg:p-8">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">
            Products &amp; Customer Insights
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {product.name} cohorts, cross-sell, SoW vs {product.sowCompetitors}, and
            pricing/routing experiments
          </p>
        </div>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        <Button
          type="button"
          variant={section === 'product' ? 'default' : 'outline'}
          className={section === 'product' ? 'bg-teal-700 hover:bg-teal-800' : undefined}
          onClick={() => setManual('product')}
        >
          Product Insights
        </Button>
        <Button
          type="button"
          variant={section === 'customer' ? 'default' : 'outline'}
          className={section === 'customer' ? 'bg-teal-700 hover:bg-teal-800' : undefined}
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
                <AiAppsHeaderWithTip label="GM by plan / model / tool" tipKey="blended_gm" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead>Revenue</TableHead>
                    <TableHead>GM</TableHead>
                    <TableHead>vs 65% floor</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {products.map((p) => (
                    <TableRow key={p.name}>
                      <TableCell className="font-medium">{p.name}</TableCell>
                      <TableCell>{formatUsd(p.revenue)}</TableCell>
                      <TableCell
                        className={p.gm < 0.65 ? 'font-semibold text-red-700' : 'text-emerald-700'}
                      >
                        {formatPct(p.gm)}
                      </TableCell>
                      <TableCell>
                        {p.gm < 0.65 ? (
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
                <AiAppsHeaderWithTip
                  label="Pricing & routing experiment lab"
                  tipKey="experiment_lab"
                />
              </CardTitle>
              <CardDescription>Quota envelopes · overage · routing thresholds</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Variant</TableHead>
                    <TableHead>Conversion</TableHead>
                    <TableHead>ARPU lift</TableHead>
                    <TableHead>GM</TableHead>
                    <TableHead>Guardrail</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {experiments.map((e) => (
                    <TableRow key={e.id}>
                      <TableCell className="font-medium">{e.name}</TableCell>
                      <TableCell>{formatPct(e.conversion)}</TableCell>
                      <TableCell>+{formatPct(e.arpuLift, 0)}</TableCell>
                      <TableCell>{formatPct(e.gm)}</TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            e.guardrail === 'pass'
                              ? 'success'
                              : e.guardrail === 'watch'
                                ? 'warning'
                                : 'danger'
                          }
                        >
                          {e.guardrail}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      ) : (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                <AiAppsHeaderWithTip label="Power-user profitability cohorts" tipKey="cohorts" />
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
                {accounts.map((a) => (
                  <li
                    key={a.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-gray-100 px-3 py-2"
                  >
                    <span className="font-medium">{a.name}</span>
                    <span className="text-gray-600">
                      {formatPct(a.blendedGm)} GM · {a.marginCohort.replace('_', ' ')} ·{' '}
                      {formatPct(a.invertedSeatShare)} inverted
                    </span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card id="sales-opportunities">
            <CardHeader>
              <CardTitle className="text-base">
                <AiAppsHeaderWithTip label="Sales Opportunities" tipKey="sales_opportunities" />
              </CardTitle>
              <CardDescription>
                Cross-sell · Volume (&lt;{SHARE_OF_WALLET_THRESHOLD}% SoW vs {product.sowCompetitors}) ·
                High growth
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="mb-2 text-sm font-semibold">
                  <AiAppsHeaderWithTip label="Cross-sell engine" tipKey="cross_sell" />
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
                  <AiAppsHeaderWithTip label="Share of wallet" tipKey="share_of_wallet" />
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
                <h3 className="mb-2 text-sm font-semibold">High revenue growth</h3>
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
        </div>
      )}
    </div>
  );
}

export function AiAppsInsightsScreen() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-gray-500">Loading insights…</div>}>
      <AiAppsInsightsInner />
    </Suspense>
  );
}

'use client';

import { useMemo, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { HeaderWithTip } from '@/components/info-tip';
import { CommitBreakevenCalculator } from '@/components/commit-breakeven-calculator';
import { RevenueSparkline } from '@/components/revenue-sparkline';
import { formatCurrency } from '@/lib/data';
import {
  HIGH_GROWTH_MIN_MONTHLY_REVENUE,
  HIGH_GROWTH_QOQ_THRESHOLD_PCT,
  INSIGHT_PRODUCTS,
  SHARE_OF_WALLET_THRESHOLD,
  buildCrossSellOpportunities,
  buildCustomerProductSpend,
  buildHighGrowthCustomers,
  buildLifecycleView,
  buildNrrCohorts,
  buildSegmentCohorts,
  buildVolumeGrowthOpportunities,
  getExistingCustomerMarginRows,
  getExistingReservedUtilization,
} from '@/lib/insights';
import { SAMPLE_CUSTOMERS } from '@/lib/data';
import { Target, TrendingUp, Users, Layers } from 'lucide-react';

/** Keep multi-word product names intact; other lines stay compact in the cross-sell table. */
function compactProductLabel(label: string): string {
  if (label === 'Dedicated Deployments') return label;
  return label.split(' ')[0] ?? label;
}

function AdoptionMatrix({
  rows,
}: {
  rows: ReturnType<typeof buildCustomerProductSpend>;
}) {
  const maxCell = Math.max(1, ...rows.flatMap((r) => INSIGHT_PRODUCTS.map((p) => r.byProduct[p.id])));
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[520px] border-collapse text-xs">
        <thead>
          <tr>
            <th className="p-2 text-left font-medium text-gray-600">Customer</th>
            {INSIGHT_PRODUCTS.map((p) => (
              <th key={p.id} className="p-2 text-center font-medium text-gray-600">
                {p.short}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.slice(0, 12).map((r) => (
            <tr key={r.customerId}>
              <td className="max-w-[140px] truncate p-1.5 text-gray-800">{r.customerName}</td>
              {INSIGHT_PRODUCTS.map((p) => {
                const v = r.byProduct[p.id];
                const intensity = v <= 0 ? 0 : 0.2 + (v / maxCell) * 0.8;
                return (
                  <td key={p.id} className="p-1">
                    <div
                      className="mx-auto flex h-8 w-8 items-center justify-center rounded"
                      style={{
                        backgroundColor:
                          v <= 0 ? '#f3f4f6' : `rgba(255, 107, 26, ${intensity.toFixed(3)})`,
                      }}
                      title={v <= 0 ? 'Unused' : formatCurrency(v, 0)}
                    >
                      {v > 0 ? (
                        <span className="text-[9px] font-medium text-white">
                          {v >= 1000 ? `${Math.round(v / 1000)}k` : v}
                        </span>
                      ) : null}
                    </div>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-[11px] text-gray-500">
        Filled = used (intensity ∝ spend); empty = whitespace. Showing first 12 customers.
      </p>
    </div>
  );
}

function nrrColor(nrr: number): string {
  if (nrr >= 110) return 'bg-emerald-600 text-white';
  if (nrr >= 100) return 'bg-emerald-100 text-emerald-900';
  if (nrr >= 90) return 'bg-amber-100 text-amber-900';
  return 'bg-red-100 text-red-800';
}

export function CustomerInsightsPanel() {
  const spendRows = useMemo(() => buildCustomerProductSpend(), []);
  const crossSell = useMemo(() => buildCrossSellOpportunities(spendRows), [spendRows]);
  const volumeAll = useMemo(() => buildVolumeGrowthOpportunities(spendRows), [spendRows]);
  const [walletFilterUnder50, setWalletFilterUnder50] = useState(true);
  const volume = useMemo(
    () =>
      walletFilterUnder50
        ? volumeAll.filter((v) => v.shareOfWalletPct < SHARE_OF_WALLET_THRESHOLD)
        : volumeAll,
    [volumeAll, walletFilterUnder50]
  );
  const highGrowth = useMemo(() => buildHighGrowthCustomers(spendRows), [spendRows]);
  const nrr = useMemo(() => buildNrrCohorts(), []);
  const segments = useMemo(() => buildSegmentCohorts(spendRows), [spendRows]);
  const lifecycle = useMemo(() => buildLifecycleView(spendRows), [spendRows]);
  const customerMargin = getExistingCustomerMarginRows();
  const reserved = getExistingReservedUtilization();

  const maxWalletBar = Math.max(
    1,
    ...volume.map((v) => v.estimatedTotalInferenceSpend)
  );

  return (
    <div className="space-y-6">
      {/* Sales Opportunities */}
      <Card id="sales-opportunities" className="scroll-mt-24">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5 text-indigo-600" />
            <HeaderWithTip label="Sales Opportunities" tipKey="sales_opportunities" />
          </CardTitle>
          <CardDescription>
            Cross-sell whitespace and share-of-wallet volume plays (deterministic demo data)
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          {/* Cross-sell */}
          <div>
            <h3 className="mb-3 flex flex-wrap items-center gap-2 text-base font-semibold text-gray-900">
              <HeaderWithTip label="Cross-sell opportunities" tipKey="cross_sell_opportunities" />
              <Badge variant="outline">{crossSell.length}</Badge>
            </h3>
            <div className="mb-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div>
                <p className="mb-2 text-sm font-medium text-gray-700">
                  <HeaderWithTip label="Product adoption matrix" tipKey="product_adoption_matrix" />
                </p>
                <AdoptionMatrix rows={spendRows} />
              </div>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Customer</TableHead>
                      <TableHead className="text-right">
                        <HeaderWithTip label="Monthly spend" tipKey="spend_with_us" />
                      </TableHead>
                      <TableHead>
                        <HeaderWithTip label="Primary products" tipKey="primary_products_used" />
                      </TableHead>
                      <TableHead>
                        <HeaderWithTip label="Not used" tipKey="products_not_used" />
                      </TableHead>
                      <TableHead>
                        <HeaderWithTip label="Recommend" tipKey="recommended_products" />
                      </TableHead>
                      <TableHead>
                        <HeaderWithTip label="Rationale" tipKey="cross_sell_rationale" />
                      </TableHead>
                      <TableHead className="text-right">
                        <HeaderWithTip label="Est. incremental" tipKey="estimated_incremental_monthly" />
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {crossSell.slice(0, 8).map((o) => (
                      <TableRow key={o.customerId}>
                        <TableCell className="font-medium">{o.customerName}</TableCell>
                        <TableCell className="text-right">
                          {formatCurrency(o.totalMonthlySpend, 0)}
                        </TableCell>
                        <TableCell className="text-xs">
                          {o.primaryProducts.map((p) => p.label.replace('Dedicated Inference (GPU)', 'GPU')).join(', ')}
                        </TableCell>
                        <TableCell className="text-xs text-gray-500">
                          {o.unusedProducts.map((p) => compactProductLabel(p.label)).join(', ')}
                        </TableCell>
                        <TableCell className="text-xs font-medium text-indigo-700">
                          {o.recommended.map((p) => compactProductLabel(p.label)).join(', ')}
                        </TableCell>
                        <TableCell className="max-w-[220px] text-xs text-gray-600">
                          {o.rationale}
                        </TableCell>
                        <TableCell className="text-right font-semibold text-emerald-700">
                          {formatCurrency(o.estimatedIncrementalMonthly, 0)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          </div>

          {/* Volume growth */}
          <div>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex flex-wrap items-center gap-2 text-base font-semibold text-gray-900">
                <HeaderWithTip
                  label="Volume growth opportunities"
                  tipKey="volume_growth_opportunities"
                />
                <Badge variant="outline">{volume.length}</Badge>
              </h3>
              <label className="flex items-center gap-2 text-sm text-gray-600">
                <input
                  type="checkbox"
                  checked={walletFilterUnder50}
                  onChange={(e) => setWalletFilterUnder50(e.target.checked)}
                  className="rounded border-gray-300"
                />
                <HeaderWithTip
                  label={`Share of wallet < ${SHARE_OF_WALLET_THRESHOLD}%`}
                  tipKey="share_of_wallet_threshold"
                />
              </label>
            </div>
            <p className="mb-3 text-xs text-amber-800 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2">
              Total inference spend figures are <strong>estimated</strong> (demo) — not from a live
              competitor feed. Share of wallet = spend with us ÷ estimated total × 100.
            </p>
            <div className="mb-4 space-y-2">
              <p className="text-sm font-medium text-gray-700">
                <HeaderWithTip label="Our spend vs other (estimated)" tipKey="wallet_spend_chart" />
              </p>
              {volume.slice(0, 6).map((v) => {
                const other = Math.max(0, v.estimatedTotalInferenceSpend - v.spendWithUs);
                const usW = (v.spendWithUs / maxWalletBar) * 100;
                const otherW = (other / maxWalletBar) * 100;
                return (
                  <div key={v.customerId} className="flex items-center gap-3 text-xs">
                    <span className="w-28 shrink-0 truncate text-gray-700">{v.customerName}</span>
                    <div className="flex h-5 min-w-0 flex-1 overflow-hidden rounded bg-gray-100">
                      <div className="bg-indigo-600" style={{ width: `${usW}%` }} title="Us" />
                      <div className="bg-gray-300" style={{ width: `${otherW}%` }} title="Other" />
                    </div>
                    <span className="w-12 shrink-0 text-right text-gray-500">{v.shareOfWalletPct}%</span>
                  </div>
                );
              })}
              <div className="flex gap-4 text-[11px] text-gray-500">
                <span className="inline-flex items-center gap-1">
                  <span className="inline-block h-2 w-3 rounded bg-indigo-600" /> Us
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="inline-block h-2 w-3 rounded bg-gray-300" /> Other (est.)
                </span>
              </div>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Customer</TableHead>
                    <TableHead className="text-right">
                      <HeaderWithTip
                        label="Est. total inference"
                        tipKey="estimated_total_inference_spend"
                      />
                    </TableHead>
                    <TableHead className="text-right">
                      <HeaderWithTip label="Spend with us" tipKey="spend_with_us" />
                    </TableHead>
                    <TableHead className="text-right">
                      <HeaderWithTip label="Share of wallet" tipKey="share_of_wallet" />
                    </TableHead>
                    <TableHead>
                      <HeaderWithTip label="Rest likely goes to" tipKey="rest_of_spend_providers" />
                    </TableHead>
                    <TableHead className="text-right">
                      <HeaderWithTip label="Headroom → 50%" tipKey="headroom_to_50" />
                    </TableHead>
                    <TableHead className="text-right">
                      <HeaderWithTip label="Headroom → 75%" tipKey="headroom_to_75" />
                    </TableHead>
                    <TableHead>
                      <HeaderWithTip label="Suggested play" tipKey="suggested_wallet_play" />
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {volume.slice(0, 8).map((v) => (
                    <TableRow key={v.customerId}>
                      <TableCell className="font-medium">{v.customerName}</TableCell>
                      <TableCell className="text-right">
                        {formatCurrency(v.estimatedTotalInferenceSpend, 0)}
                        <span className="ml-1 text-[10px] text-amber-700">est.</span>
                      </TableCell>
                      <TableCell className="text-right">{formatCurrency(v.spendWithUs, 0)}</TableCell>
                      <TableCell className="text-right">
                        <span
                          className={
                            v.shareOfWalletPct < SHARE_OF_WALLET_THRESHOLD
                              ? 'font-semibold text-orange-600'
                              : 'text-gray-800'
                          }
                        >
                          {v.shareOfWalletPct}%
                        </span>
                      </TableCell>
                      <TableCell className="text-xs">{v.restGoesTo}</TableCell>
                      <TableCell className="text-right">{formatCurrency(v.headroomTo50, 0)}</TableCell>
                      <TableCell className="text-right">{formatCurrency(v.headroomTo75, 0)}</TableCell>
                      <TableCell className="max-w-[240px] text-xs text-gray-600">
                        {v.suggestedPlay}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* High revenue growth */}
      <Card id="high-revenue-growth" className="scroll-mt-24">
        <CardHeader>
          <CardTitle className="flex flex-wrap items-center gap-2">
            <TrendingUp className="h-5 w-5 text-emerald-600" />
            <HeaderWithTip
              label="High revenue growth customers"
              tipKey="high_revenue_growth_customers"
            />
            <Badge variant="success" className="text-xs">
              <HeaderWithTip
                label={`≥${HIGH_GROWTH_QOQ_THRESHOLD_PCT}% QoQ · ≥${formatCurrency(HIGH_GROWTH_MIN_MONTHLY_REVENUE, 0)} MRR`}
                tipKey="high_growth_threshold"
              />
            </Badge>
          </CardTitle>
          <CardDescription>
            Sorted by QoQ growth. Threshold keeps the list focused on meaningful accounts.
          </CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead className="text-right">
                  <HeaderWithTip label="Current MRR" tipKey="current_monthly_revenue" />
                </TableHead>
                <TableHead className="text-right">
                  <HeaderWithTip label="3 mo ago" tipKey="revenue_3_mo_ago" />
                </TableHead>
                <TableHead className="text-right">
                  <HeaderWithTip label="6 mo ago" tipKey="revenue_6_mo_ago" />
                </TableHead>
                <TableHead className="text-right">
                  <HeaderWithTip label="MoM %" tipKey="mom_growth_pct" />
                </TableHead>
                <TableHead className="text-right">
                  <HeaderWithTip label="QoQ %" tipKey="qoq_growth_pct" />
                </TableHead>
                <TableHead className="text-right">
                  <HeaderWithTip label="6-mo $ growth" tipKey="absolute_growth_6_mo" />
                </TableHead>
                <TableHead>
                  <HeaderWithTip label="Driving products" tipKey="growth_driving_products" />
                </TableHead>
                <TableHead>
                  <HeaderWithTip label="Trend" tipKey="revenue_trend_sparkline" />
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {highGrowth.map((g) => (
                <TableRow key={g.customerId}>
                  <TableCell className="font-medium">{g.customerName}</TableCell>
                  <TableCell className="text-right">
                    {formatCurrency(g.currentMonthlyRevenue, 0)}
                  </TableCell>
                  <TableCell className="text-right text-gray-500">
                    {formatCurrency(g.revenue3MoAgo, 0)}
                  </TableCell>
                  <TableCell className="text-right text-gray-500">
                    {formatCurrency(g.revenue6MoAgo, 0)}
                  </TableCell>
                  <TableCell className="text-right text-emerald-700">+{g.momGrowthPct}%</TableCell>
                  <TableCell className="text-right font-semibold text-emerald-700">
                    +{g.qoqGrowthPct}%
                  </TableCell>
                  <TableCell className="text-right">
                    {formatCurrency(g.absoluteGrowth6Mo, 0)}
                  </TableCell>
                  <TableCell className="max-w-[180px] text-xs text-gray-600">
                    {g.drivingProducts.map((p) => p.label.replace('Dedicated Inference (GPU)', 'GPU')).join(', ')}
                  </TableCell>
                  <TableCell>
                    <RevenueSparkline values={g.monthlyTrend} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Cohorts */}
      <Card id="customer-cohorts" className="scroll-mt-24">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Layers className="h-5 w-5" />
            <HeaderWithTip label="Customer cohorts" tipKey="customer_cohorts" />
          </CardTitle>
          <CardDescription>NRR heatmap, spend/use-case cohorts, and lifecycle</CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          <div>
            <h3 className="mb-3 text-sm font-semibold text-gray-900">
              <HeaderWithTip label="Signup-month NRR heatmap" tipKey="nrr_cohort_heatmap" />
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[480px] border-collapse text-xs">
                <thead>
                  <tr>
                    <th className="p-2 text-left text-gray-600">Cohort</th>
                    {[0, 1, 2, 3, 4, 5].map((m) => (
                      <th key={m} className="p-2 text-center text-gray-600">
                        M{m}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {nrr.map((row) => (
                    <tr key={row.cohortMonth}>
                      <td className="p-2 font-medium text-gray-800">{row.label}</td>
                      {row.cells.map((c) => (
                        <td key={c.monthsSinceStart} className="p-1">
                          <div
                            className={`mx-auto flex h-9 w-12 items-center justify-center rounded text-[11px] font-semibold ${nrrColor(c.nrrPct)}`}
                            title={`NRR ${c.nrrPct}%`}
                          >
                            {c.nrrPct}%
                          </div>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold text-gray-900">
              <HeaderWithTip label="Segment & use-case cohorts" tipKey="segment_cohorts" />
            </h3>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
              {segments.map((s) => (
                <div key={s.id} className="rounded-lg border border-gray-200 bg-gray-50 p-4">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <p className="font-medium text-gray-900">{s.name}</p>
                    <Badge variant="outline" className="text-[10px]">
                      {s.kind === 'spend_tier' ? 'Tier' : 'Use case'}
                    </Badge>
                  </div>
                  <dl className="grid grid-cols-2 gap-2 text-xs text-gray-600">
                    <div>
                      <dt>
                        <HeaderWithTip label="Customers" tipKey="cohort_customer_count" />
                      </dt>
                      <dd className="text-lg font-semibold text-gray-900">{s.customerCount}</dd>
                    </div>
                    <div>
                      <dt>
                        <HeaderWithTip label="Spend" tipKey="cohort_monthly_spend" />
                      </dt>
                      <dd className="text-lg font-semibold text-gray-900">
                        {formatCurrency(s.monthlySpend, 0)}
                      </dd>
                    </div>
                    <div>
                      <dt>
                        <HeaderWithTip label="Growth" tipKey="cohort_growth_pct" />
                      </dt>
                      <dd className="font-semibold text-emerald-700">+{s.growthPct}%</dd>
                    </div>
                    <div>
                      <dt>
                        <HeaderWithTip label="Margin" tipKey="cohort_margin_pct" />
                      </dt>
                      <dd className="font-semibold text-gray-900">{s.marginPct}%</dd>
                    </div>
                  </dl>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold text-gray-900">
              <HeaderWithTip label="Lifecycle view" tipKey="lifecycle_view" />
            </h3>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
              {lifecycle.map((b) => (
                <div key={b.stage} className="rounded-lg border border-gray-200 p-3 text-center">
                  <p className="text-xs text-gray-500">
                    <HeaderWithTip label={b.label} tipKey="lifecycle_stage" />
                  </p>
                  <p className="mt-1 text-2xl font-bold text-gray-900">{b.customerCount}</p>
                  <p className="text-xs text-gray-600" title="Lifecycle monthly revenue">
                    {formatCurrency(b.monthlyRevenue, 0)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Existing customer-level analytics */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Users className="h-5 w-5" />
              <HeaderWithTip label="Customer margin" tipKey="customer_margin_table" />
            </CardTitle>
            <CardDescription>From the shared margin analytics sample</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Customer</TableHead>
                  <TableHead className="text-right">
                    <HeaderWithTip label="Revenue" tipKey="revenue" />
                  </TableHead>
                  <TableHead className="text-right">
                    <HeaderWithTip label="COGS" tipKey="cogs" />
                  </TableHead>
                  <TableHead className="text-right">
                    <HeaderWithTip label="Margin" tipKey="margin" />
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {customerMargin.map((row) => (
                  <TableRow key={row.customerId}>
                    <TableCell className="font-medium">{row.name}</TableCell>
                    <TableCell className="text-right">{formatCurrency(row.revenue)}</TableCell>
                    <TableCell className="text-right text-gray-500">
                      {formatCurrency(row.cogs)}
                    </TableCell>
                    <TableCell className="text-right">{row.margin}%</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              <HeaderWithTip
                label="Reserved utilization by customer"
                tipKey="reserved_utilization_customer"
              />
            </CardTitle>
            <CardDescription>Reserved GPU capacity vs used</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Customer</TableHead>
                  <TableHead className="text-right">Reserved</TableHead>
                  <TableHead className="text-right">Used</TableHead>
                  <TableHead className="text-right">
                    <HeaderWithTip label="Utilization" tipKey="utilization" />
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reserved.map((row) => {
                  const name =
                    SAMPLE_CUSTOMERS.find((c) => c.id === row.customerId)?.name ?? row.customerId;
                  return (
                    <TableRow key={row.customerId}>
                      <TableCell className="font-medium">{name}</TableCell>
                      <TableCell className="text-right">{row.reserved}</TableCell>
                      <TableCell className="text-right">{row.used}</TableCell>
                      <TableCell className="text-right">{row.utilization}%</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <CommitBreakevenCalculator />
    </div>
  );
}

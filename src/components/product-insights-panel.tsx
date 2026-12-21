'use client';

import { useStore } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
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
import { formatCurrency, WTP_SURVEYS } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { GpuUtilizationMarginCard } from '@/components/gpu-utilization-margin';
import {
  AlertTriangle,
  Beaker,
  Users,
  DollarSign,
  BarChart3,
  Calculator,
  Play,
} from 'lucide-react';

/** Product / SKU / GPU / experiment content formerly on the Analytics page. */
export function ProductInsightsPanel() {
  const { marginAnalytics, discountLeakage, pricingExperiments } = useStore();

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              <HeaderWithTip label="Margin by SKU" tipKey="margin_by_sku" />
              <Badge variant="proposed" className="text-xs">
                P1
              </Badge>
            </CardTitle>
            <CardDescription>Gross margin analysis by product (illustrative)</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>
                    <HeaderWithTip label="SKU" tipKey="sku" />
                  </TableHead>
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
                {marginAnalytics.bySku.map((row) => (
                  <TableRow key={row.sku}>
                    <TableCell className="font-medium">{row.sku}</TableCell>
                    <TableCell className="text-right">{formatCurrency(row.revenue)}</TableCell>
                    <TableCell className="text-right text-gray-500">
                      {formatCurrency(row.cogs)}
                    </TableCell>
                    <TableCell className="text-right">
                      <span
                        className={
                          row.margin >= 50
                            ? 'text-green-600'
                            : row.margin >= 35
                              ? 'text-yellow-600'
                              : 'text-red-600'
                        }
                      >
                        {row.margin}%
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              <HeaderWithTip label="GPU Utilization" tipKey="gpu_utilization" />
              <Badge variant="proposed" className="text-xs">
                P1
              </Badge>
            </CardTitle>
            <CardDescription>Reserved capacity utilization (illustrative)</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>
                    <HeaderWithTip label="GPU Type" tipKey="gpu_type" />
                  </TableHead>
                  <TableHead className="text-right">
                    <HeaderWithTip label="Revenue" tipKey="revenue" />
                  </TableHead>
                  <TableHead className="text-right">
                    <HeaderWithTip label="Margin" tipKey="margin" />
                  </TableHead>
                  <TableHead className="text-right">
                    <HeaderWithTip label="Utilization" tipKey="utilization" />
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {marginAnalytics.byGpuType.map((row) => (
                  <TableRow key={row.gpu}>
                    <TableCell className="font-medium">{row.gpu}</TableCell>
                    <TableCell className="text-right">{formatCurrency(row.revenue)}</TableCell>
                    <TableCell className="text-right">{row.margin}%</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <div className="h-2 w-16 rounded-full bg-gray-100">
                          <div
                            className={`h-2 rounded-full ${
                              row.utilization >= 75
                                ? 'bg-green-500'
                                : row.utilization >= 50
                                  ? 'bg-yellow-500'
                                  : 'bg-red-500'
                            }`}
                            style={{ width: `${row.utilization}%` }}
                          />
                        </div>
                        <span className="text-sm">{row.utilization}%</span>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <GpuUtilizationMarginCard />
        <Card className="border-dashed border-gray-200 bg-gray-50/50">
          <CardHeader>
            <CardTitle className="text-base text-gray-700">Self-Serve → Commit</CardTitle>
            <CardDescription>
              The commit breakeven calculator lives under{' '}
              <span className="font-medium text-indigo-700">Customer Insights</span> (account-level
              motion).
            </CardDescription>
          </CardHeader>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-orange-500" />
            <HeaderWithTip label="Discount Leakage" tipKey="discount_leakage_card" />
            <Badge variant="proposed" className="text-xs">
              P1
            </Badge>
          </CardTitle>
          <CardDescription>
            Realized price versus list beyond guardrails (illustrative)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <div>
              <h4 className="mb-3 text-sm font-medium text-gray-700">
                <HeaderWithTip label="By Sales Rep" tipKey="by_sales_rep" />
              </h4>
              <div className="space-y-3">
                {discountLeakage.byRep.map((row) => (
                  <div
                    key={row.rep}
                    className="flex items-center justify-between rounded-lg bg-gray-50 p-3"
                  >
                    <div>
                      <p className="text-sm font-medium">{row.rep}</p>
                      <p className="text-xs text-gray-500">
                        {row.deals} deals, avg {row.avgDiscount.toFixed(1)}% discount
                      </p>
                    </div>
                    <div
                      className={`text-sm font-semibold ${
                        row.leakage > 3
                          ? 'text-red-600'
                          : row.leakage > 1
                            ? 'text-yellow-600'
                            : 'text-green-600'
                      }`}
                    >
                      {row.leakage.toFixed(1)}% leakage
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h4 className="mb-3 text-sm font-medium text-gray-700">
                <HeaderWithTip label="By Segment" tipKey="by_segment" />
              </h4>
              <div className="space-y-3">
                {discountLeakage.bySegment.map((row) => (
                  <div
                    key={row.segment}
                    className="flex items-center justify-between rounded-lg bg-gray-50 p-3"
                  >
                    <div>
                      <p className="text-sm font-medium">{row.segment}</p>
                      <p className="text-xs text-gray-500">{row.deals} deals</p>
                    </div>
                    <div
                      className={`text-sm font-semibold ${
                        row.leakage > 3
                          ? 'text-red-600'
                          : row.leakage > 1
                            ? 'text-yellow-600'
                            : 'text-green-600'
                      }`}
                    >
                      {row.leakage.toFixed(1)}%
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h4 className="mb-3 text-sm font-medium text-gray-700">
                <HeaderWithTip label="By SKU" tipKey="by_sku" />
              </h4>
              <div className="space-y-3">
                {discountLeakage.bySku.map((row) => (
                  <div
                    key={row.sku}
                    className="flex items-center justify-between rounded-lg bg-gray-50 p-3"
                  >
                    <div>
                      <p className="text-sm font-medium">{row.sku}</p>
                      <p className="text-xs text-gray-500">
                        List: {formatCurrency(row.listPrice, 4)}
                      </p>
                    </div>
                    <div
                      className={`text-sm font-semibold ${
                        row.leakage > 15
                          ? 'text-red-600'
                          : row.leakage > 10
                            ? 'text-yellow-600'
                            : 'text-green-600'
                      }`}
                    >
                      {row.leakage.toFixed(0)}% off
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Beaker className="h-5 w-5" />
            <HeaderWithTip label="Pricing Experiments" tipKey="pricing_experiments" />
            <Badge variant="proposed" className="text-xs">
              P1
            </Badge>
          </CardTitle>
          <CardDescription>A/B tests on pricing and packaging (illustrative)</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {pricingExperiments.map((exp) => (
              <div key={exp.id} className="rounded-lg border p-4">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold text-gray-900">{exp.name}</h4>
                    <p className="text-sm text-gray-500">
                      {exp.type.toUpperCase()} test • Primary metric:{' '}
                      {exp.primaryMetric.replace(/_/g, ' ')}
                    </p>
                  </div>
                  <Badge
                    variant={
                      exp.status === 'completed'
                        ? 'success'
                        : exp.status === 'running'
                          ? 'default'
                          : 'secondary'
                    }
                  >
                    {exp.status}
                  </Badge>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  {exp.variants.map((variant) => {
                    const result = exp.results?.find(
                      (r) => r.variantId === variant.id && r.metric === exp.primaryMetric
                    );
                    const isWinner =
                      exp.status === 'completed' &&
                      result &&
                      exp.results &&
                      result.value ===
                        Math.max(
                          ...exp.results
                            .filter((r) => r.metric === exp.primaryMetric)
                            .map((r) => r.value)
                        );
                    return (
                      <div
                        key={variant.id}
                        className={`rounded-lg p-4 ${
                          isWinner ? 'bg-green-50 ring-2 ring-green-500' : 'bg-gray-50'
                        }`}
                      >
                        <div className="mb-2 flex items-center justify-between">
                          <span className="font-medium">{variant.name}</span>
                          {isWinner && <Badge variant="success">Winner</Badge>}
                        </div>
                        <p className="mb-2 text-sm text-gray-500">
                          n = {variant.sampleSize.toLocaleString('en-US')}
                        </p>
                        {result && (
                          <div className="space-y-1">
                            <div className="flex justify-between text-sm">
                              <span>{exp.primaryMetric.replace(/_/g, ' ')}</span>
                              <span className="font-semibold">
                                {typeof result.value === 'number' && result.value > 100
                                  ? formatCurrency(result.value)
                                  : `${result.value}%`}
                              </span>
                            </div>
                            {result.lift !== 0 && (
                              <div className="flex justify-between text-sm">
                                <span>Lift</span>
                                <span
                                  className={result.lift > 0 ? 'text-green-600' : 'text-red-600'}
                                >
                                  {result.lift > 0 ? '+' : ''}
                                  {result.lift.toFixed(1)}%
                                </span>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            <HeaderWithTip label="Willingness-to-Pay Research" tipKey="wtp_research" />
            <Badge variant="proposed" className="text-xs">
              P2
            </Badge>
          </CardTitle>
          <CardDescription>
            Van Westendorp and Gabor-Granger survey results (illustrative)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {WTP_SURVEYS.map((survey) => (
              <div key={survey.id} className="rounded-lg border p-4">
                <div className="mb-3 flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold text-gray-900">{survey.segment}</h4>
                    <p className="text-sm text-gray-500">
                      {survey.method.replace('_', ' ')} • n={survey.sampleSize}
                    </p>
                  </div>
                  <Badge variant="outline">{survey.priority}</Badge>
                </div>
                <div className="space-y-3">
                  {survey.optimalPrice && (
                    <div className="flex items-center justify-between rounded-lg bg-green-50 p-3">
                      <span className="text-sm font-medium text-green-800">
                        <HeaderWithTip label="Optimal Price Point" tipKey="optimal_price_point" />
                      </span>
                      <span className="text-lg font-bold text-green-700">
                        {formatCurrency(survey.optimalPrice)}
                      </span>
                    </div>
                  )}
                  {survey.acceptableRange && (
                    <div className="flex items-center justify-between rounded-lg bg-orange-50 p-3">
                      <span className="text-sm font-medium text-orange-800">
                        <HeaderWithTip label="Acceptable Range" tipKey="acceptable_range" />
                      </span>
                      <span className="text-sm font-bold text-orange-700">
                        {formatCurrency(survey.acceptableRange.min)} -{' '}
                        {formatCurrency(survey.acceptableRange.max)}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calculator className="h-5 w-5" />
            <HeaderWithTip label="Price Simulator" tipKey="price_simulator" />
            <Badge variant="proposed" className="text-xs">
              P2
            </Badge>
          </CardTitle>
          <CardDescription>Re-rate the last 90 days under a draft price book</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="space-y-4">
              <h4 className="font-medium text-gray-700">Simulation Parameters</h4>
              <div>
                <label className="mb-1 block text-sm text-gray-600">
                  <HeaderWithTip label="Price Change" tipKey="price_change" />
                </label>
                <Select
                  options={[
                    { value: 'increase_10', label: 'Increase all prices by 10%' },
                    { value: 'decrease_10', label: 'Decrease all prices by 10%' },
                    { value: 'gpu_increase_15', label: 'Increase GPU prices by 15%' },
                    { value: 'tokens_decrease_20', label: 'Decrease token prices by 20%' },
                  ]}
                  defaultValue="increase_10"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm text-gray-600">
                  <HeaderWithTip label="Lookback Period" tipKey="lookback_period" />
                </label>
                <Select
                  options={[
                    { value: '30', label: 'Last 30 days' },
                    { value: '60', label: 'Last 60 days' },
                    { value: '90', label: 'Last 90 days' },
                  ]}
                  defaultValue="90"
                />
              </div>
              <Button className="w-full">
                <Play className="mr-2 h-4 w-4" />
                Run Simulation
              </Button>
            </div>
            <div className="rounded-lg bg-gray-50 p-4">
              <h4 className="mb-4 font-medium text-gray-700">Simulation Results (Illustrative)</h4>
              <div className="space-y-3">
                <div className="flex items-center justify-between rounded border bg-white p-3">
                  <span className="text-gray-600">
                    <HeaderWithTip label="Total Revenue (Before)" tipKey="total_revenue_before" />
                  </span>
                  <span className="font-semibold">{formatCurrency(1250000)}</span>
                </div>
                <div className="flex items-center justify-between rounded border bg-white p-3">
                  <span className="text-gray-600">
                    <HeaderWithTip label="Total Revenue (After)" tipKey="total_revenue_after" />
                  </span>
                  <span className="font-semibold">{formatCurrency(1375000)}</span>
                </div>
                <div className="flex items-center justify-between rounded border border-green-200 bg-green-50 p-3">
                  <span className="font-medium text-green-700">
                    <HeaderWithTip label="Revenue Delta" tipKey="revenue_delta" />
                  </span>
                  <span className="font-bold text-green-700">
                    +{formatCurrency(125000)} (+10%)
                  </span>
                </div>
              </div>
              <div className="mt-4 border-t pt-4">
                <h5 className="mb-2 text-sm font-medium text-gray-700">
                  <HeaderWithTip label="Customer Impacts" tipKey="customer_impacts" />
                </h5>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>MegaCorp Enterprise</span>
                    <span className="text-red-600">+$45,000</span>
                  </div>
                  <div className="flex justify-between">
                    <span>DataFlow Inc</span>
                    <span className="text-red-600">+$12,500</span>
                  </div>
                  <div className="flex justify-between">
                    <span>TechStartup AI</span>
                    <span className="text-red-600">+$2,800</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <p className="mt-4 text-center text-xs text-gray-500">
            Simulation uses sample historical data. Real implementation would re-rate actual usage
            events.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Beaker className="h-5 w-5" />
            <HeaderWithTip label="Packaging Experiments" tipKey="packaging_experiments" />
            <Badge variant="proposed" className="text-xs">
              P2
            </Badge>
          </CardTitle>
          <CardDescription>Test different plan structures and feature bundles</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-lg border p-4">
              <div className="mb-3 flex items-center justify-between">
                <h4 className="font-semibold">
                  <HeaderWithTip label="Bundle vs. À La Carte" tipKey="bundle_vs_alacarte" />
                </h4>
                <Badge variant="default">Running</Badge>
              </div>
              <p className="mb-3 text-sm text-gray-600">
                Test unified Dedicated Deployments + APIs bundle vs. separate product purchases
              </p>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded bg-gray-50 p-3">
                  <p className="text-xs text-gray-500">Control</p>
                  <p className="text-sm font-medium">Separate pricing</p>
                  <p className="mt-1 text-xs text-gray-500">n=1,250</p>
                </div>
                <div className="rounded bg-indigo-50 p-3">
                  <p className="text-xs text-indigo-500">Variant</p>
                  <p className="text-sm font-medium">Unified bundle</p>
                  <p className="mt-1 text-xs text-gray-500">n=1,180</p>
                </div>
              </div>
            </div>
            <div className="rounded-lg border p-4">
              <div className="mb-3 flex items-center justify-between">
                <h4 className="font-semibold">
                  <HeaderWithTip label="Freemium Tier Test" tipKey="freemium_tier_test" />
                </h4>
                <Badge variant="success">Completed</Badge>
              </div>
              <p className="mb-3 text-sm text-gray-600">
                Test $0 tier with 100K tokens/mo vs. trial-only
              </p>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded bg-gray-50 p-3">
                  <p className="text-xs text-gray-500">Control</p>
                  <p className="text-sm font-medium">14-day trial</p>
                  <p className="mt-1 text-xs text-green-600">12% conversion</p>
                </div>
                <div className="rounded bg-green-50 p-3 ring-2 ring-green-500">
                  <p className="text-xs text-green-500">Winner</p>
                  <p className="text-sm font-medium">Free tier</p>
                  <p className="mt-1 text-xs text-green-600">18% conversion</p>
                </div>
              </div>
            </div>
          </div>
          <p className="mt-4 text-center text-xs text-gray-500">
            Packaging experiment data is illustrative sample data.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

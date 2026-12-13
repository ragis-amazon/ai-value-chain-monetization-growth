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
import { formatCurrency, WTP_SURVEYS } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import {
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Beaker,
  Users,
  DollarSign,
  Percent,
  BarChart3,
  Calculator,
  Play,
} from 'lucide-react';

export default function AnalyticsPage() {
  const { marginAnalytics, discountLeakage, pricingExperiments, completeStep } = useStore();

  return (
    <div className="p-8">
      <div className="mb-8">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-gray-900">Analytics & Experiments</h1>
          <Badge variant="proposed">P1</Badge>
        </div>
        <p className="text-gray-500 mt-1">
          Margin analytics, discount leakage, and pricing experiments
        </p>
      </div>

      {/* Margin Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="w-5 h-5" />
              Margin by SKU
              <Badge variant="proposed" className="text-xs">P1</Badge>
            </CardTitle>
            <CardDescription>Gross margin analysis by product (illustrative)</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>SKU</TableHead>
                  <TableHead className="text-right">Revenue</TableHead>
                  <TableHead className="text-right">COGS</TableHead>
                  <TableHead className="text-right">Margin</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {marginAnalytics.bySku.map((row) => (
                  <TableRow key={row.sku}>
                    <TableCell className="font-medium">{row.sku}</TableCell>
                    <TableCell className="text-right">{formatCurrency(row.revenue)}</TableCell>
                    <TableCell className="text-right text-gray-500">{formatCurrency(row.cogs)}</TableCell>
                    <TableCell className="text-right">
                      <span className={row.margin >= 50 ? 'text-green-600' : row.margin >= 35 ? 'text-yellow-600' : 'text-red-600'}>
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
              <BarChart3 className="w-5 h-5" />
              GPU Utilization
              <Badge variant="proposed" className="text-xs">P1</Badge>
            </CardTitle>
            <CardDescription>Reserved capacity utilization (illustrative)</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>GPU Type</TableHead>
                  <TableHead className="text-right">Revenue</TableHead>
                  <TableHead className="text-right">Margin</TableHead>
                  <TableHead className="text-right">Utilization</TableHead>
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
                        <div className="w-16 bg-gray-100 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full ${row.utilization >= 75 ? 'bg-green-500' : row.utilization >= 50 ? 'bg-yellow-500' : 'bg-red-500'}`}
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

      {/* Discount Leakage */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-orange-500" />
            Discount Leakage
            <Badge variant="proposed" className="text-xs">P1</Badge>
          </CardTitle>
          <CardDescription>Realized price versus list beyond guardrails (illustrative)</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-3">By Sales Rep</h4>
              <div className="space-y-3">
                {discountLeakage.byRep.map((row) => (
                  <div key={row.rep} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-sm">{row.rep}</p>
                      <p className="text-xs text-gray-500">{row.deals} deals, avg {row.avgDiscount.toFixed(1)}% discount</p>
                    </div>
                    <div className={`text-sm font-semibold ${row.leakage > 3 ? 'text-red-600' : row.leakage > 1 ? 'text-yellow-600' : 'text-green-600'}`}>
                      {row.leakage.toFixed(1)}% leakage
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-3">By Segment</h4>
              <div className="space-y-3">
                {discountLeakage.bySegment.map((row) => (
                  <div key={row.segment} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-sm">{row.segment}</p>
                      <p className="text-xs text-gray-500">{row.deals} deals</p>
                    </div>
                    <div className={`text-sm font-semibold ${row.leakage > 3 ? 'text-red-600' : row.leakage > 1 ? 'text-yellow-600' : 'text-green-600'}`}>
                      {row.leakage.toFixed(1)}%
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-3">By SKU</h4>
              <div className="space-y-3">
                {discountLeakage.bySku.map((row) => (
                  <div key={row.sku} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-sm">{row.sku}</p>
                      <p className="text-xs text-gray-500">List: {formatCurrency(row.listPrice, 4)}</p>
                    </div>
                    <div className={`text-sm font-semibold ${row.leakage > 15 ? 'text-red-600' : row.leakage > 10 ? 'text-yellow-600' : 'text-green-600'}`}>
                      {row.leakage.toFixed(0)}% off
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Pricing Experiments */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Beaker className="w-5 h-5" />
            Pricing Experiments
            <Badge variant="proposed" className="text-xs">P1</Badge>
          </CardTitle>
          <CardDescription>A/B tests on pricing and packaging (illustrative)</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {pricingExperiments.map((exp) => (
              <div key={exp.id} className="border rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h4 className="font-semibold text-gray-900">{exp.name}</h4>
                    <p className="text-sm text-gray-500">
                      {exp.type.toUpperCase()} test • Primary metric: {exp.primaryMetric.replace(/_/g, ' ')}
                    </p>
                  </div>
                  <Badge variant={exp.status === 'completed' ? 'success' : exp.status === 'running' ? 'default' : 'secondary'}>
                    {exp.status}
                  </Badge>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {exp.variants.map((variant) => {
                    const result = exp.results?.find((r) => r.variantId === variant.id && r.metric === exp.primaryMetric);
                    const isWinner = exp.status === 'completed' && result && exp.results && 
                      result.value === Math.max(...exp.results.filter(r => r.metric === exp.primaryMetric).map(r => r.value));
                    
                    return (
                      <div
                        key={variant.id}
                        className={`p-4 rounded-lg ${isWinner ? 'bg-green-50 ring-2 ring-green-500' : 'bg-gray-50'}`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium">{variant.name}</span>
                          {isWinner && <Badge variant="success">Winner</Badge>}
                        </div>
                        <p className="text-sm text-gray-500 mb-2">n = {variant.sampleSize.toLocaleString()}</p>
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
                                <span className={result.lift > 0 ? 'text-green-600' : 'text-red-600'}>
                                  {result.lift > 0 ? '+' : ''}{result.lift.toFixed(1)}%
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

      {/* WTP Research */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            Willingness-to-Pay Research
            <Badge variant="proposed" className="text-xs">P2</Badge>
          </CardTitle>
          <CardDescription>Van Westendorp and Gabor-Granger survey results (illustrative)</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {WTP_SURVEYS.map((survey) => (
              <div key={survey.id} className="border rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h4 className="font-semibold text-gray-900">{survey.segment}</h4>
                    <p className="text-sm text-gray-500">{survey.method.replace('_', ' ')} • n={survey.sampleSize}</p>
                  </div>
                  <Badge variant="outline">{survey.priority}</Badge>
                </div>
                
                <div className="space-y-3">
                  {survey.optimalPrice && (
                    <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                      <span className="text-sm font-medium text-green-800">Optimal Price Point</span>
                      <span className="text-lg font-bold text-green-700">{formatCurrency(survey.optimalPrice)}</span>
                    </div>
                  )}
                  {survey.acceptableRange && (
                    <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                      <span className="text-sm font-medium text-blue-800">Acceptable Range</span>
                      <span className="text-sm font-bold text-blue-700">
                        {formatCurrency(survey.acceptableRange.min)} - {formatCurrency(survey.acceptableRange.max)}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* P2: Price Simulator */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calculator className="w-5 h-5" />
            Price Simulator
            <Badge variant="proposed" className="text-xs">P2</Badge>
          </CardTitle>
          <CardDescription>Re-rate the last 90 days under a draft price book</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h4 className="font-medium text-gray-700">Simulation Parameters</h4>
              <div>
                <label className="text-sm text-gray-600 block mb-1">Price Change</label>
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
                <label className="text-sm text-gray-600 block mb-1">Lookback Period</label>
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
                <Play className="w-4 h-4 mr-2" />
                Run Simulation
              </Button>
            </div>

            <div className="p-4 bg-gray-50 rounded-lg">
              <h4 className="font-medium text-gray-700 mb-4">Simulation Results (Illustrative)</h4>
              <div className="space-y-3">
                <div className="flex justify-between items-center p-3 bg-white rounded border">
                  <span className="text-gray-600">Total Revenue (Before)</span>
                  <span className="font-semibold">{formatCurrency(1250000)}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-white rounded border">
                  <span className="text-gray-600">Total Revenue (After)</span>
                  <span className="font-semibold">{formatCurrency(1375000)}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-green-50 rounded border border-green-200">
                  <span className="text-green-700 font-medium">Revenue Delta</span>
                  <span className="font-bold text-green-700">+{formatCurrency(125000)} (+10%)</span>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t">
                <h5 className="text-sm font-medium text-gray-700 mb-2">Customer Impacts</h5>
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
          <p className="text-xs text-gray-500 mt-4 text-center">
            Simulation uses sample historical data. Real implementation would re-rate actual usage events.
          </p>
        </CardContent>
      </Card>

      {/* P2: Packaging Experiments */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Beaker className="w-5 h-5" />
            Packaging Experiments
            <Badge variant="proposed" className="text-xs">P2</Badge>
          </CardTitle>
          <CardDescription>Test different plan structures and feature bundles</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="border rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-semibold">Bundle vs. À La Carte</h4>
                <Badge variant="default">Running</Badge>
              </div>
              <p className="text-sm text-gray-600 mb-3">
                Test unified Grid+APIs bundle vs. separate product purchases
              </p>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-gray-50 rounded">
                  <p className="text-xs text-gray-500">Control</p>
                  <p className="text-sm font-medium">Separate pricing</p>
                  <p className="text-xs text-gray-500 mt-1">n=1,250</p>
                </div>
                <div className="p-3 bg-indigo-50 rounded">
                  <p className="text-xs text-indigo-500">Variant</p>
                  <p className="text-sm font-medium">Unified bundle</p>
                  <p className="text-xs text-gray-500 mt-1">n=1,180</p>
                </div>
              </div>
            </div>

            <div className="border rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-semibold">Freemium Tier Test</h4>
                <Badge variant="success">Completed</Badge>
              </div>
              <p className="text-sm text-gray-600 mb-3">
                Test $0 tier with 100K tokens/mo vs. trial-only
              </p>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-gray-50 rounded">
                  <p className="text-xs text-gray-500">Control</p>
                  <p className="text-sm font-medium">14-day trial</p>
                  <p className="text-xs text-green-600 mt-1">12% conversion</p>
                </div>
                <div className="p-3 bg-green-50 rounded ring-2 ring-green-500">
                  <p className="text-xs text-green-500">Winner</p>
                  <p className="text-sm font-medium">Free tier</p>
                  <p className="text-xs text-green-600 mt-1">18% conversion</p>
                </div>
              </div>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-4 text-center">
            Packaging experiment data is illustrative sample data.
          </p>
        </CardContent>
      </Card>

      {/* Footer */}
      <div className="mt-8 p-4 bg-gray-50 rounded-lg">
        <p className="text-xs text-gray-500 text-center">
          All analytics data is illustrative sample data for demonstration purposes.
          Actual implementation would connect to real usage and billing systems.
        </p>
      </div>
    </div>
  );
}

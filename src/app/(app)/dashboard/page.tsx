'use client';

import { useStore } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatCurrency } from '@/lib/data';
import {
  TrendingUp,
  TrendingDown,
  Users,
  DollarSign,
  Clock,
  CheckCircle,
  AlertTriangle,
  Percent,
} from 'lucide-react';

const kpis = [
  {
    name: 'Net Revenue Retention',
    value: '124%',
    change: '+8%',
    trend: 'up',
    icon: TrendingUp,
    description: 'vs last quarter',
  },
  {
    name: 'ARPU',
    value: '$2,847',
    change: '+12%',
    trend: 'up',
    icon: DollarSign,
    description: 'per active account',
  },
  {
    name: 'Quote Cycle Time',
    value: '3.2 days',
    change: '-45%',
    trend: 'down',
    icon: Clock,
    description: 'from creation to signature',
  },
  {
    name: 'Billing Accuracy',
    value: '99.94%',
    change: '+0.02%',
    trend: 'up',
    icon: CheckCircle,
    description: 'invoices without disputes',
  },
  {
    name: 'Discount Leakage',
    value: '2.1%',
    change: '-0.8%',
    trend: 'down',
    icon: AlertTriangle,
    description: 'beyond guardrails',
  },
  {
    name: 'Self-Serve → Commit',
    value: '8.3%',
    change: '+1.2%',
    trend: 'up',
    icon: Users,
    description: 'conversion rate',
  },
];

const revenueByProduct = [
  { name: 'Model APIs', revenue: 2850000, percent: 45 },
  { name: 'Dedicated Inference', revenue: 1900000, percent: 30 },
  { name: 'Training', revenue: 950000, percent: 15 },
  { name: 'Sandboxes', revenue: 380000, percent: 6 },
  { name: 'Grid', revenue: 253000, percent: 4 },
];

export default function DashboardPage() {
  const { batchEnabled, customers, contracts, invoices, quotes } = useStore();

  const totalRevenue = revenueByProduct.reduce((sum, p) => sum + p.revenue, 0);
  const activeContracts = contracts.filter((c) => c.status === 'active').length;
  const totalCommitValue = contracts.reduce((sum, c) => sum + c.commitAmount, 0);
  const commitUtilization = contracts.reduce((sum, c) => sum + (c.commitUsed / c.commitAmount) * 100, 0) / contracts.length;

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Revenue Dashboard</h1>
        <p className="text-gray-500 mt-1">Platform KPIs and revenue analytics</p>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {kpis.map((kpi) => (
          <Card key={kpi.name}>
            <CardContent className="pt-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">{kpi.name}</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">{kpi.value}</p>
                  <div className="flex items-center mt-2">
                    <span
                      className={`text-sm font-medium ${
                        kpi.trend === 'up' ? 'text-green-600' : 'text-green-600'
                      }`}
                    >
                      {kpi.change}
                    </span>
                    <span className="text-xs text-gray-500 ml-2">{kpi.description}</span>
                  </div>
                </div>
                <div
                  className={`p-2 rounded-lg ${
                    kpi.trend === 'up' ? 'bg-green-100' : 'bg-green-100'
                  }`}
                >
                  <kpi.icon
                    className={`w-5 h-5 ${
                      kpi.trend === 'up' ? 'text-green-600' : 'text-green-600'
                    }`}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Revenue Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <Card>
          <CardHeader>
            <CardTitle>Revenue by Product Line</CardTitle>
            <CardDescription>Monthly recurring revenue breakdown</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {revenueByProduct.map((product) => (
                <div key={product.name}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-gray-700">
                      {product.name}
                    </span>
                    <span className="text-sm text-gray-500">
                      {formatCurrency(product.revenue)} ({product.percent}%)
                    </span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2">
                    <div
                      className="bg-indigo-600 h-2 rounded-full transition-all"
                      style={{ width: `${product.percent}%` }}
                    />
                  </div>
                </div>
              ))}
              <div className="pt-4 border-t mt-4">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-gray-900">Total MRR</span>
                  <span className="font-bold text-lg text-gray-900">
                    {formatCurrency(totalRevenue)}
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Contract Summary</CardTitle>
            <CardDescription>Active commitments and utilization</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <p className="text-sm font-medium text-gray-500">Active Contracts</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">{activeContracts}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Total Commit Value</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">
                  {formatCurrency(totalCommitValue)}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Avg Utilization</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">
                  {commitUtilization.toFixed(0)}%
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Pending Quotes</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">
                  {quotes.filter((q) => q.status === 'pending_approval').length}
                </p>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t">
              <h4 className="text-sm font-medium text-gray-700 mb-3">Commit Burn-down</h4>
              <div className="space-y-3">
                {contracts
                  .filter((c) => c.status === 'active')
                  .map((contract) => {
                    const customer = customers.find((cust) => cust.id === contract.customerId);
                    const utilization = (contract.commitUsed / contract.commitAmount) * 100;
                    return (
                      <div key={contract.id}>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm text-gray-700">
                            {customer?.name || 'Unknown'}
                          </span>
                          <span className="text-sm text-gray-500">
                            {formatCurrency(contract.commitUsed)} / {formatCurrency(contract.commitAmount)}
                          </span>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full transition-all ${
                              utilization > 80 ? 'bg-orange-500' : 'bg-green-500'
                            }`}
                            style={{ width: `${Math.min(utilization, 100)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Batch Launch Dashboard (if enabled) */}
      {batchEnabled && (
        <Card className="mb-8">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  Batch Inference Launch
                  <Badge variant="success">Live</Badge>
                </CardTitle>
                <CardDescription>Performance since launch</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="bg-green-50 rounded-lg p-4">
                <p className="text-sm font-medium text-green-700">Batch Adopters</p>
                <p className="text-2xl font-bold text-green-900 mt-1">23%</p>
                <p className="text-xs text-green-600 mt-1">of Model API accounts</p>
              </div>
              <div className="bg-blue-50 rounded-lg p-4">
                <p className="text-sm font-medium text-blue-700">Net-New Volume</p>
                <p className="text-2xl font-bold text-blue-900 mt-1">67%</p>
                <p className="text-xs text-blue-600 mt-1">incremental tokens</p>
              </div>
              <div className="bg-purple-50 rounded-lg p-4">
                <p className="text-sm font-medium text-purple-700">Batch Revenue</p>
                <p className="text-2xl font-bold text-purple-900 mt-1">$284K</p>
                <p className="text-xs text-purple-600 mt-1">this month</p>
              </div>
              <div className="bg-orange-50 rounded-lg p-4">
                <p className="text-sm font-medium text-orange-700">Batch Margin</p>
                <p className="text-2xl font-bold text-orange-900 mt-1">62%</p>
                <p className="text-xs text-orange-600 mt-1">gross margin</p>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t">
              <h4 className="text-sm font-medium text-gray-700 mb-3">
                Pricing Experiment: 40% vs 50% Discount
              </h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">40% Off Cohort</span>
                    <Badge variant="outline">Control</Badge>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Batch Revenue/Acct</span>
                      <span className="font-medium">$127</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Adoption Rate</span>
                      <span className="font-medium">18%</span>
                    </div>
                  </div>
                </div>
                <div className="bg-indigo-50 rounded-lg p-4 ring-2 ring-indigo-500">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-gray-700">50% Off Cohort</span>
                    <Badge variant="success">Winner</Badge>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Batch Revenue/Acct</span>
                      <span className="font-medium">$168</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Adoption Rate</span>
                      <span className="font-medium">28%</span>
                    </div>
                  </div>
                </div>
              </div>
              <p className="text-xs text-gray-500 mt-3">
                50% discount shows +32% higher revenue per account with higher adoption. 
                Recommendation: Roll out 50% as the standard batch discount.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Customer Segments */}
      <Card>
        <CardHeader>
          <CardTitle>Customer Segments</CardTitle>
          <CardDescription>Active customers by segment</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-6">
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <p className="text-3xl font-bold text-gray-900">
                {customers.filter((c) => c.segment === 'self_serve').length}
              </p>
              <p className="text-sm text-gray-500 mt-1">Self-Serve</p>
              <p className="text-xs text-gray-400">Pay-as-you-go</p>
            </div>
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <p className="text-3xl font-bold text-blue-900">
                {customers.filter((c) => c.segment === 'startup').length}
              </p>
              <p className="text-sm text-blue-700 mt-1">Startup</p>
              <p className="text-xs text-blue-500">Pro plan</p>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <p className="text-3xl font-bold text-purple-900">
                {customers.filter((c) => c.segment === 'enterprise').length}
              </p>
              <p className="text-sm text-purple-700 mt-1">Enterprise</p>
              <p className="text-xs text-purple-500">Contracted</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Footer Note */}
      <div className="mt-8 text-center">
        <p className="text-xs text-gray-400">
          Sample data shown for demonstration purposes. 
          KPIs and metrics are illustrative.
        </p>
      </div>
    </div>
  );
}

'use client';

import { useState } from 'react';
import { useStore } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { HeaderWithTip } from '@/components/info-tip';
import { formatCurrency, calculateReservedWithBurst } from '@/lib/data';
import { DEMO_AS_OF, formatTime } from '@/lib/dates';
import {
  Server,
  AlertTriangle,
  CheckCircle2,
  TrendingUp,
  Users,
  Folder,
  Key,
  Activity,
  Bell,
  Shield,
} from 'lucide-react';

export default function CapacityPage() {
  const {
    contracts,
    customers,
    spendControls,
    updateSpendControl,
    usageEvents,
    completeStep,
  } = useStore();

  const [selectedCustomerId, setSelectedCustomerId] = useState(customers[2]?.id ?? customers[0]?.id);

  const selectedCustomer = customers.find((c) => c.id === selectedCustomerId);
  const customerContract = contracts.find((c) => c.customerId === selectedCustomerId);
  const customerSpendControls = spendControls.filter((sc) => sc.customerId === selectedCustomerId);
  const customerUsage = usageEvents.filter((e) => e.customerId === selectedCustomerId);

  const reservedCapacity = customerContract?.reservedCapacity ?? [];

  const getAlertStatus = (sc: typeof spendControls[0]) => {
    const percent = (sc.currentSpend / sc.amount) * 100;
    if (percent >= 100) return { color: 'text-red-600', bg: 'bg-red-50', icon: AlertTriangle, text: 'Limit reached' };
    if (percent >= 80) return { color: 'text-orange-600', bg: 'bg-orange-50', icon: AlertTriangle, text: '80% alert' };
    if (percent >= 50) return { color: 'text-yellow-600', bg: 'bg-yellow-50', icon: Bell, text: '50% alert' };
    return { color: 'text-green-600', bg: 'bg-green-50', icon: CheckCircle2, text: 'On track' };
  };

  const attributionBreakdown = customerUsage.reduce((acc, event) => {
    const project = event.attribution?.project ?? 'Unassigned';
    const team = event.attribution?.team ?? 'Unassigned';
    const env = event.attribution?.environment ?? 'production';
    
    const key = `${project}-${team}`;
    if (!acc[key]) {
      acc[key] = { project, team, environment: env, amount: 0, quantity: 0 };
    }
    acc[key].amount += event.ratedAmount ?? 0;
    acc[key].quantity += event.quantity;
    return acc;
  }, {} as Record<string, { project: string; team: string; environment: string; amount: number; quantity: number }>);

  return (
    <div className="p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-gray-900">Capacity & Controls</h1>
            <Badge variant="proposed">P1</Badge>
          </div>
          <p className="text-gray-500 mt-1">
            Reserved capacity, spend controls, and chargeback attribution
          </p>
        </div>
        <div className="w-64">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            <HeaderWithTip label="Customer" tipKey="customer" />
          </label>
          <Select
            options={customers.map((c) => ({ value: c.id, label: c.name }))}
            value={selectedCustomerId ?? ''}
            onChange={(e) => setSelectedCustomerId(e.target.value)}
          />
        </div>
      </div>

      {selectedCustomer && (
        <div className="space-y-6">
          {/* Reserved Capacity */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Server className="w-5 h-5" />
                <HeaderWithTip label="Reserved GPU Capacity" tipKey="reserved_gpu_capacity" />
                <Badge variant="proposed" className="text-xs">P1</Badge>
              </CardTitle>
              <CardDescription>Reserved capacity with burst billing and utilization tracking</CardDescription>
            </CardHeader>
            <CardContent>
              {reservedCapacity.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Server className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p>No reserved capacity for this customer</p>
                  <p className="text-sm mt-1">Create an Enterprise quote to add reserved GPUs</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {reservedCapacity.map((rc) => {
                    const reservedMinutes = rc.count * 24 * 30 * 60;
                    const usedMinutes = Math.round(reservedMinutes * (rc.utilizationPercent / 100));
                    const burstCost = rc.burstUsage > 0 ? calculateReservedWithBurst(
                      rc.count,
                      rc.monthlyFee / (rc.count * 24 * 30 * 60),
                      usedMinutes,
                      rc.burstUsage,
                      0.11 // burst rate
                    ) : { burstCost: 0 };
                    
                    return (
                      <div key={rc.id} className="border rounded-lg p-4">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-indigo-100 rounded-lg">
                              <Server className="w-6 h-6 text-indigo-600" />
                            </div>
                            <div>
                              <h4 className="font-semibold text-gray-900">
                                {rc.count}x {rc.gpuType}
                              </h4>
                              <p className="text-sm text-gray-500">{rc.region}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-lg font-bold">{formatCurrency(rc.monthlyFee)}/mo</p>
                            <p className="text-sm text-gray-500">
                              <HeaderWithTip label="Reserved fee" tipKey="reserved_fee" />
                            </p>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4 mb-4">
                          <div className="p-3 bg-gray-50 rounded-lg">
                            <p className="text-sm text-gray-600">
                              <HeaderWithTip label="Utilization" tipKey="utilization" />
                            </p>
                            <div className="flex items-center gap-2 mt-1">
                              <div className="flex-1 bg-gray-200 rounded-full h-3">
                                <div
                                  className={`h-3 rounded-full ${
                                    rc.utilizationPercent >= 75 ? 'bg-green-500' : 
                                    rc.utilizationPercent >= 50 ? 'bg-yellow-500' : 'bg-red-500'
                                  }`}
                                  style={{ width: `${rc.utilizationPercent}%` }}
                                />
                              </div>
                              <span className="font-semibold">{rc.utilizationPercent}%</span>
                            </div>
                          </div>
                          <div className="p-3 bg-gray-50 rounded-lg">
                            <p className="text-sm text-gray-600">
                              <HeaderWithTip label="Burst Usage" tipKey="burst_usage" />
                            </p>
                            <p className="text-lg font-semibold mt-1">
                              {rc.burstUsage > 0 ? (
                                <span className="text-orange-600">{rc.burstUsage.toLocaleString('en-US')} min</span>
                              ) : (
                                <span className="text-green-600">None</span>
                              )}
                            </p>
                          </div>
                        </div>

                        {rc.burstUsage > 0 && (
                          <div className="p-3 bg-orange-50 rounded-lg flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <AlertTriangle className="w-5 h-5 text-orange-500" />
                              <span className="text-sm text-orange-800">
                                <HeaderWithTip label="Burst billing" tipKey="burst_billing" /> (above reservation)
                              </span>
                            </div>
                            <span className="font-semibold text-orange-700">
                              +{formatCurrency(burstCost.burstCost)}
                            </span>
                          </div>
                        )}

                        <div className="mt-4 pt-4 border-t text-sm text-gray-500">
                          Term: {rc.startDate} to {rc.endDate} ({rc.termMonths} months)
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Spend Controls */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5" />
                <HeaderWithTip label="Spend Controls" tipKey="spend_controls" />
                <Badge variant="proposed" className="text-xs">P1</Badge>
              </CardTitle>
              <CardDescription>Budgets, alerts (50/80/100%), and hard caps per team/project</CardDescription>
            </CardHeader>
            <CardContent>
              {customerSpendControls.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Shield className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p>No spend controls configured</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {customerSpendControls.map((sc) => {
                    const status = getAlertStatus(sc);
                    const StatusIcon = status.icon;
                    const percent = Math.min((sc.currentSpend / sc.amount) * 100, 100);
                    
                    return (
                      <div key={sc.id} className={`border rounded-lg p-4 ${status.bg}`}>
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <StatusIcon className={`w-5 h-5 ${status.color}`} />
                            <div>
                              <h4 className="font-semibold text-gray-900 capitalize">
                                {sc.scope} {sc.type.replace('_', ' ')}
                              </h4>
                              <p className="text-sm text-gray-500">
                                {sc.scopeId ?? 'All'} • {sc.period}
                              </p>
                            </div>
                          </div>
                          <Badge variant={sc.type === 'hard_cap' ? 'danger' : 'outline'}>
                            {sc.type.replace('_', ' ')}
                          </Badge>
                        </div>

                        <div className="mb-3">
                          <div className="flex justify-between text-sm mb-1">
                            <span className="text-gray-600">
                              {formatCurrency(sc.currentSpend)} of {formatCurrency(sc.amount)}
                            </span>
                            <span className={status.color}>{status.text}</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-3">
                            <div
                              className={`h-3 rounded-full ${
                                percent >= 100 ? 'bg-red-500' : 
                                percent >= 80 ? 'bg-orange-500' : 
                                percent >= 50 ? 'bg-yellow-500' : 'bg-green-500'
                              }`}
                              style={{ width: `${percent}%` }}
                            />
                          </div>
                        </div>

                        {sc.alertThresholds && (
                          <div className="flex gap-2 text-xs text-gray-500">
                            <span>Alerts at:</span>
                            {sc.alertThresholds.map((t) => (
                              <Badge
                                key={t}
                                variant={percent >= t ? 'default' : 'outline'}
                                className="text-xs"
                              >
                                {t}%
                              </Badge>
                            ))}
                          </div>
                        )}

                        <div className="mt-3 pt-3 border-t flex items-center gap-2">
                          <Input
                            type="number"
                            value={sc.amount}
                            onChange={(e) => updateSpendControl(sc.id, { amount: parseFloat(e.target.value) || 0 })}
                            className="w-32"
                          />
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => updateSpendControl(sc.id, { currentSpend: 0 })}
                          >
                            Reset
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                <h4 className="font-medium text-blue-900 mb-2">Add Spend Control</h4>
                <div className="grid grid-cols-4 gap-2">
                  <Select
                    options={[
                      { value: 'budget', label: 'Budget' },
                      { value: 'alert', label: 'Alert Only' },
                      { value: 'hard_cap', label: 'Hard Cap' },
                    ]}
                    defaultValue="budget"
                  />
                  <Select
                    options={[
                      { value: 'account', label: 'Account' },
                      { value: 'project', label: 'Project' },
                      { value: 'team', label: 'Team' },
                    ]}
                    defaultValue="project"
                  />
                  <Input type="number" placeholder="Amount" defaultValue="10000" />
                  <Button disabled>Add (Demo)</Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Attribution / Chargeback */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Folder className="w-5 h-5" />
                <HeaderWithTip label="Attribution & Chargeback" tipKey="attribution_chargeback" />
                <Badge variant="proposed" className="text-xs">P1</Badge>
              </CardTitle>
              <CardDescription>Usage breakdown by project, team, environment, API key</CardDescription>
            </CardHeader>
            <CardContent>
              {Object.keys(attributionBreakdown).length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Folder className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p>No usage data with attribution tags</p>
                  <p className="text-sm mt-1">Generate usage events to see chargeback breakdown</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead><HeaderWithTip label="Project" tipKey="project" /></TableHead>
                      <TableHead><HeaderWithTip label="Team" tipKey="team" /></TableHead>
                      <TableHead><HeaderWithTip label="Environment" tipKey="environment" /></TableHead>
                      <TableHead className="text-right"><HeaderWithTip label="Usage" tipKey="usage" /></TableHead>
                      <TableHead className="text-right"><HeaderWithTip label="Cost" tipKey="cost" /></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {Object.values(attributionBreakdown).map((row, i) => (
                      <TableRow key={i}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Folder className="w-4 h-4 text-gray-400" />
                            {row.project}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Users className="w-4 h-4 text-gray-400" />
                            {row.team}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{row.environment}</Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          {row.quantity.toLocaleString('en-US')}
                        </TableCell>
                        <TableCell className="text-right font-medium">
                          {formatCurrency(row.amount)}
                        </TableCell>
                      </TableRow>
                    ))}
                    <TableRow className="bg-gray-50 font-semibold">
                      <TableCell colSpan={4}>Total</TableCell>
                      <TableCell className="text-right">
                        {formatCurrency(Object.values(attributionBreakdown).reduce((sum, r) => sum + r.amount, 0))}
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              )}

              <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                <h4 className="font-medium text-gray-700 mb-2">Attribution Tags</h4>
                <div className="grid grid-cols-4 gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <Folder className="w-4 h-4 text-indigo-500" />
                    <HeaderWithTip label="Project" tipKey="project" />
                  </div>
                  <div className="flex items-center gap-2">
                    <Activity className="w-4 h-4 text-green-500" />
                    <HeaderWithTip label="Environment" tipKey="environment" />
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-orange-500" />
                    <HeaderWithTip label="Team" tipKey="team" />
                  </div>
                  <div className="flex items-center gap-2">
                    <Key className="w-4 h-4 text-amber-600" />
                    <HeaderWithTip label="API Key" tipKey="api_key" />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Real-time Usage Aggregates */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5" />
                <HeaderWithTip label="Real-time Usage Aggregates" tipKey="realtime_usage_aggregates" />
                <Badge variant="proposed" className="text-xs">P1</Badge>
              </CardTitle>
              <CardDescription>Aggregated usage updated in real-time</CardDescription>
            </CardHeader>
            <CardContent>
              {customerUsage.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Activity className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p>No usage events yet</p>
                  <p className="text-sm mt-1">Go to Usage & Billing to generate usage</p>
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-4">
                  {Object.entries(
                    customerUsage.reduce((acc, e) => {
                      acc[e.meterId] = (acc[e.meterId] ?? 0) + e.quantity;
                      return acc;
                    }, {} as Record<string, number>)
                  ).map(([meterId, qty]) => (
                    <div key={meterId} className="p-4 bg-gray-50 rounded-lg">
                      <p className="text-sm text-gray-500 capitalize">
                        <HeaderWithTip label={meterId.replace('_', ' ')} tipKey="meter" />
                      </p>
                      <p className="text-2xl font-bold mt-1">{qty.toLocaleString('en-US')}</p>
                      <p className="text-xs text-gray-400 mt-1">
                        Last updated: {formatTime(DEMO_AS_OF)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Footer */}
      <div className="mt-8 p-4 bg-gray-50 rounded-lg">
        <p className="text-xs text-gray-500 text-center">
          Capacity data is illustrative. Actual implementation would connect to real GPU fleet management.
        </p>
      </div>
    </div>
  );
}

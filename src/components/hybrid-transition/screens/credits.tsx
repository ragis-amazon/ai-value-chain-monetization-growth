'use client';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { getCompany } from '@/lib/hybrid-transition/data';
import { formatUsd } from '@/lib/hybrid-transition/pricing';
import { useHybridTransitionStore } from '@/lib/hybrid-transition/store';

export function HybridCreditsScreen() {
  const companyId = useHybridTransitionStore((s) => s.companyId);
  const rows = useHybridTransitionStore((s) => s.creditRows)();
  const softAlertPct = useHybridTransitionStore((s) => s.softAlertPct);
  const setSoftAlertPct = useHybridTransitionStore((s) => s.setSoftAlertPct);
  const hardGraceMode = useHybridTransitionStore((s) => s.hardGraceMode);
  const setHardGraceMode = useHybridTransitionStore((s) => s.setHardGraceMode);
  const creditExchangeUsd = useHybridTransitionStore((s) => s.creditExchangeUsd);
  const setCreditExchangeUsd = useHybridTransitionStore((s) => s.setCreditExchangeUsd);
  const workflowCredits = useHybridTransitionStore((s) => s.workflowCredits);
  const setWorkflowCredits = useHybridTransitionStore((s) => s.setWorkflowCredits);
  const company = getCompany(companyId);

  const estimatorCost = workflowCredits * creditExchangeUsd;

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-bold text-gray-900">Credits, ledger & spend caps</h1>
          <Badge variant="proposed">Demo data</Badge>
        </div>
        <p className="mt-1 text-sm text-gray-500">
          Real-time drawdown view for {company.name} (illustrative balances)
        </p>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Rate-card & alerts</CardTitle>
            <CardDescription>Exchange rates and soft/hard cap behavior</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <label className="block text-sm">
              <span className="font-medium text-gray-700">1 credit = USD</span>
              <Input
                type="number"
                step="0.001"
                min={0.001}
                value={creditExchangeUsd}
                onChange={(e) => setCreditExchangeUsd(Number(e.target.value) || 0.01)}
                className="mt-1"
              />
            </label>
            <label className="block text-sm">
              <span className="font-medium text-gray-700">Soft alert threshold (%)</span>
              <Input
                type="number"
                min={50}
                max={99}
                value={softAlertPct}
                onChange={(e) => setSoftAlertPct(Number(e.target.value) || 80)}
                className="mt-1"
              />
            </label>
            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={hardGraceMode}
                onChange={(e) => setHardGraceMode(e.target.checked)}
                className="accent-orange-600"
              />
              Hard-cap grace mode (absorb overages temporarily)
            </label>
          </CardContent>
        </Card>

        <Card className="border-orange-100 bg-orange-50/40">
          <CardHeader>
            <CardTitle className="text-base">Pre-run workflow cost estimator</CardTitle>
            <CardDescription>Customer-facing credit preview (example)</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <label className="block text-sm">
              <span className="font-medium text-gray-700">Credits per workflow run</span>
              <Input
                type="number"
                min={1}
                value={workflowCredits}
                onChange={(e) => setWorkflowCredits(Number(e.target.value) || 1)}
                className="mt-1"
              />
            </label>
            <div className="rounded-lg bg-white p-3 ring-1 ring-orange-100">
              <p className="text-xs text-gray-500">Estimated cost per run</p>
              <p className="text-2xl font-bold text-orange-800">{formatUsd(estimatorCost, 2)}</p>
              <p className="mt-1 text-xs text-gray-500">
                {workflowCredits} credits × {formatUsd(creditExchangeUsd, 3)}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Credit ledger</CardTitle>
          <CardDescription>Org/workspace pools with soft and hard caps</CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Account</TableHead>
                <TableHead>Pool</TableHead>
                <TableHead className="text-right">Balance</TableHead>
                <TableHead className="text-right">Burn / day</TableHead>
                <TableHead className="text-right">Hard cap</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="font-medium">{row.name}</TableCell>
                  <TableCell>{row.poolLabel}</TableCell>
                  <TableCell className="text-right">{row.balance.toLocaleString()}</TableCell>
                  <TableCell className="text-right">{row.burnRatePerDay.toLocaleString()}</TableCell>
                  <TableCell className="text-right">{row.hardCap.toLocaleString()}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        row.status === 'hard' ? 'danger' : row.status === 'soft' ? 'warning' : 'success'
                      }
                    >
                      {row.status === 'ok' ? 'ok' : row.status === 'soft' ? `${softAlertPct}% soft` : 'hard'}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

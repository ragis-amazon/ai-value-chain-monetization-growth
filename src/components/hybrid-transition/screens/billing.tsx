'use client';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { HybridHeaderWithTip } from '@/components/hybrid-transition/info-tip';
import { getCompany } from '@/lib/hybrid-transition/data';
import { formatPct, formatUsd } from '@/lib/hybrid-transition/pricing';
import { useHybridTransitionStore } from '@/lib/hybrid-transition/store';
import { cn } from '@/lib/utils';

export function HybridBillingScreen() {
  const companyId = useHybridTransitionStore((s) => s.companyId);
  const shadow = useHybridTransitionStore((s) => s.shadowRows)();
  const asc = useHybridTransitionStore((s) => s.asc606Rows)();
  const company = getCompany(companyId);
  const minMatch = Math.min(...shadow.map((r) => r.matchPct));
  const gatePass = minMatch >= 99.95;

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-bold text-gray-900">Dual-stack billing & finance</h1>
          <Badge variant="proposed">Demo data</Badge>
        </div>
        <p className="mt-1 text-sm text-gray-500">
          Shadow vs live reconciliation and ASC 606 waterfall for {company.name} → {company.erpStack}
        </p>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex flex-wrap items-center gap-2 text-base">
            <HybridHeaderWithTip label="Shadow-vs-live invoice match" tipKey="shadow_match" />
            <Badge variant={gatePass ? 'success' : 'danger'}>
              {gatePass ? 'Gate pass >99.95%' : 'Below gate'}
            </Badge>
          </CardTitle>
          <CardDescription>
            Lowest account match {formatPct(minMatch, 3)} · illustrative cycles
          </CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Account</TableHead>
                <TableHead className="text-right">Live total</TableHead>
                <TableHead className="text-right">Shadow total</TableHead>
                <TableHead className="text-right">Match</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {shadow.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="font-medium">{row.accountName}</TableCell>
                  <TableCell className="text-right">{formatUsd(row.liveTotal, 2)}</TableCell>
                  <TableCell className="text-right">{formatUsd(row.shadowTotal, 2)}</TableCell>
                  <TableCell
                    className={cn(
                      'text-right font-semibold',
                      row.matchPct >= 99.95 ? 'text-green-700' : 'text-red-700'
                    )}
                  >
                    {formatPct(row.matchPct, 3)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>
            <HybridHeaderWithTip label="ASC 606 waterfall" tipKey="asc_606" />
          </CardTitle>
          <CardDescription>
            Deferred → drawdown → breakage → overage (example schedule export)
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex h-10 w-full overflow-hidden rounded-lg">
            {asc.map((bucket, i) => (
              <div
                key={bucket.id}
                style={{ width: `${bucket.sharePct}%` }}
                className={cn(
                  i === 0 && 'bg-orange-600',
                  i === 1 && 'bg-amber-500',
                  i === 2 && 'bg-stone-400',
                  i === 3 && 'bg-orange-300'
                )}
                title={bucket.label}
              />
            ))}
          </div>
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {asc.map((bucket, i) => (
              <li key={bucket.id} className="flex items-start gap-3 rounded-lg border border-gray-100 p-3">
                <span
                  className={cn(
                    'mt-1 h-3 w-3 shrink-0 rounded-sm',
                    i === 0 && 'bg-orange-600',
                    i === 1 && 'bg-amber-500',
                    i === 2 && 'bg-stone-400',
                    i === 3 && 'bg-orange-300'
                  )}
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-gray-900">{bucket.label}</p>
                  <p className="text-xs text-gray-500">
                    {formatUsd(bucket.amount)} · {bucket.sharePct}% of variable consideration
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}

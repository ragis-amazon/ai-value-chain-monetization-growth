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
import { accountGrossMarginPct, formatPct, formatUsd } from '@/lib/hybrid-transition/pricing';
import { useHybridTransitionStore } from '@/lib/hybrid-transition/store';
import { cn } from '@/lib/utils';

export function HybridUnitCostScreen() {
  const companyId = useHybridTransitionStore((s) => s.companyId);
  const openWeightSharePct = useHybridTransitionStore((s) => s.openWeightSharePct);
  const setOpenWeightSharePct = useHybridTransitionStore((s) => s.setOpenWeightSharePct);
  const rows = useHybridTransitionStore((s) => s.marginRows)();
  const swap = useHybridTransitionStore((s) => s.modelSwap)();
  const company = getCompany(companyId);

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-bold text-gray-900">AI unit cost & gross margin</h1>
          <Badge variant="proposed">Demo data</Badge>
        </div>
        <p className="mt-1 text-sm text-gray-500">
          Live COGS attribution for {company.name} accounts and features (illustrative)
        </p>
      </div>

      <Card className="mb-6 border-orange-100">
        <CardHeader>
          <CardTitle className="text-base">
            <HybridHeaderWithTip label="Model-swap recalibration" tipKey="model_swap" />
          </CardTitle>
          <CardDescription>
            Shift agent traffic to open-weight models and see margin recovery instantly
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <label className="block text-sm font-medium text-gray-700">
            Open-weight share: {openWeightSharePct}%
          </label>
          <input
            type="range"
            min={0}
            max={80}
            step={5}
            value={openWeightSharePct}
            onChange={(e) => setOpenWeightSharePct(Number(e.target.value))}
            className="w-full accent-orange-600"
            aria-label="Open-weight model share"
          />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-lg bg-orange-50 p-3">
              <p className="text-xs font-medium text-orange-800">Blended AI GM after swap</p>
              <p className="text-2xl font-bold text-orange-900">{formatPct(swap.blendedMarginPct)}</p>
            </div>
            <div className="rounded-lg bg-stone-100 p-3">
              <p className="text-xs font-medium text-stone-700">Monthly COGS recovered</p>
              <p className="text-2xl font-bold text-stone-900">{formatUsd(swap.recoveredUsd)}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Customer & feature margin table</CardTitle>
          <CardDescription>Example seed — negative-margin power users highlighted</CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Account</TableHead>
                <TableHead>Feature</TableHead>
                <TableHead className="text-right">Revenue</TableHead>
                <TableHead className="text-right">COGS</TableHead>
                <TableHead className="text-right">GM %</TableHead>
                <TableHead>Risk</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => {
                const gm = accountGrossMarginPct(row);
                return (
                  <TableRow
                    key={row.id}
                    className={cn(row.risk === 'negative' && 'bg-red-50/60', row.risk === 'watch' && 'bg-amber-50/50')}
                  >
                    <TableCell className="font-medium">{row.name}</TableCell>
                    <TableCell>{row.feature}</TableCell>
                    <TableCell className="text-right">{formatUsd(row.monthlyRevenue)}</TableCell>
                    <TableCell className="text-right">{formatUsd(row.attributedCogs)}</TableCell>
                    <TableCell
                      className={cn(
                        'text-right font-semibold',
                        gm < 0 ? 'text-red-700' : gm < 40 ? 'text-amber-700' : 'text-green-700'
                      )}
                    >
                      {formatPct(gm)}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          row.risk === 'negative' ? 'danger' : row.risk === 'watch' ? 'warning' : 'success'
                        }
                      >
                        {row.risk}
                      </Badge>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

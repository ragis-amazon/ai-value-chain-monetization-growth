'use client';

import { useMemo, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { HeaderWithTip } from '@/components/info-tip';
import { commitBreakeven, formatCurrency } from '@/lib/data';

type Props = {
  defaultPaygMonthly?: number;
  defaultAnnualCommit?: number;
  defaultDiscountPercent?: number;
};

export function CommitBreakevenCalculator({
  defaultPaygMonthly = 8000,
  defaultAnnualCommit = 100000,
  defaultDiscountPercent = 10,
}: Props) {
  const [paygMonthly, setPaygMonthly] = useState(defaultPaygMonthly);
  const [annualCommit, setAnnualCommit] = useState(defaultAnnualCommit);
  const [discountPercent, setDiscountPercent] = useState(defaultDiscountPercent);

  const result = useMemo(
    () => commitBreakeven(paygMonthly, annualCommit, discountPercent),
    [paygMonthly, annualCommit, discountPercent]
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <HeaderWithTip label="Self-Serve → Commit Breakeven" tipKey="commit_breakeven" />
          <Badge variant="proposed" className="text-xs">
            P2
          </Badge>
        </CardTitle>
        <CardDescription>
          Ties to the Self-Serve → Commit KPI: compare PAYG monthly spend to an annual commit with
          discount and see whether commit wins.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="text-xs font-medium text-gray-500 mb-1 block">
              <HeaderWithTip label="PAYG monthly spend" tipKey="payg_monthly_spend" />
            </label>
            <Input
              type="number"
              min={0}
              step={100}
              value={paygMonthly}
              onChange={(e) => setPaygMonthly(parseFloat(e.target.value) || 0)}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-500 mb-1 block">
              <HeaderWithTip label="Annual commit" tipKey="annual_commit_amount" />
            </label>
            <Input
              type="number"
              min={0}
              step={1000}
              value={annualCommit}
              onChange={(e) => setAnnualCommit(parseFloat(e.target.value) || 0)}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-500 mb-1 block">
              <HeaderWithTip label="Commit discount %" tipKey="commit_discount_pct" />
            </label>
            <Input
              type="number"
              min={0}
              max={100}
              step={1}
              value={discountPercent}
              onChange={(e) => setDiscountPercent(parseFloat(e.target.value) || 0)}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="rounded-lg border bg-gray-50 p-3">
            <p className="text-xs text-gray-500">
              <HeaderWithTip label="Monthly commit cost" tipKey="monthly_commit_cost" />
            </p>
            <p className="text-lg font-bold tabular-nums">
              {formatCurrency(result.monthlyCommitCost)}
            </p>
          </div>
          <div className="rounded-lg border bg-gray-50 p-3">
            <p className="text-xs text-gray-500">
              <HeaderWithTip label="Saves / month" tipKey="saves_per_month" />
            </p>
            <p className="text-lg font-bold tabular-nums text-green-700">
              {formatCurrency(result.savesPerMonth)}
            </p>
          </div>
          <div className="rounded-lg border bg-gray-50 p-3">
            <p className="text-xs text-gray-500">
              <HeaderWithTip label="Breakeven months" tipKey="breakeven_months" />
            </p>
            <p className="text-lg font-bold tabular-nums">
              {Number.isFinite(result.breakevenMonths)
                ? result.breakevenMonths.toFixed(1)
                : '—'}
            </p>
          </div>
          <div
            className={`rounded-lg border p-3 ${
              result.worthIt ? 'bg-green-50 border-green-200' : 'bg-amber-50 border-amber-200'
            }`}
          >
            <p className="text-xs text-gray-500">
              <HeaderWithTip label="Commit worth it?" tipKey="worth_it_commit" />
            </p>
            <p
              className={`text-lg font-bold ${
                result.worthIt ? 'text-green-700' : 'text-amber-700'
              }`}
            >
              {result.worthIt ? 'Yes — commit wins' : 'Not yet — stay PAYG'}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

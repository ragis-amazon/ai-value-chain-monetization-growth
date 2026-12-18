'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { AiAppsHeaderWithTip } from '@/components/ai-apps/info-tip';
import { CompanySwitcher } from '@/components/ai-apps/company-switcher';
import { BUDGET_TREES, REPO_RULES } from '@/lib/ai-apps/data';
import { useAiAppsStore } from '@/lib/ai-apps/store';
import {
  COGNITION_ACU_OVERAGE,
  formatUsd,
  PERPLEXITY_CREDIT_OVERAGE_PER_100,
  simulateOverage,
} from '@/lib/ai-apps/pricing';
import { BRAND } from '@/lib/ai-apps/data';

export default function AiAppsCreditsPage() {
  const { company, overageSimRequest, setOverageSimRequest } = useAiAppsStore();
  const tree = BUDGET_TREES[company];
  const root = tree.find((n) => n.level === 'account')!;
  const overagePrice =
    company === 'perplexity' ? PERPLEXITY_CREDIT_OVERAGE_PER_100 : COGNITION_ACU_OVERAGE;
  const sim = simulateOverage({
    capacity: root.capacity,
    spent: root.spent,
    request: overageSimRequest,
    overageUnitPrice: overagePrice,
  });

  return (
    <div className="w-full max-w-full overflow-x-hidden p-4 sm:p-6 lg:p-8">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">
            Credits, ACUs &amp; Budgets
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Hierarchical spend governance — {BRAND.companies[company].label}
          </p>
        </div>
        <CompanySwitcher />
      </div>

      <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              <AiAppsHeaderWithTip
                label="Budget hierarchy"
                tipKey="hierarchical_budget"
              />
            </CardTitle>
            <CardDescription>Account → Team → User</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {tree.map((n) => {
              const pct = n.capacity > 0 ? Math.min(100, (n.spent / n.capacity) * 100) : 0;
              const indent =
                n.level === 'team' ? 'ml-4' : n.level === 'user' ? 'ml-8' : '';
              return (
                <div key={n.id} className={`rounded-lg border border-gray-100 p-3 ${indent}`}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-medium text-gray-900">{n.name}</p>
                      <p className="text-xs capitalize text-gray-500">{n.level}</p>
                    </div>
                    <div className="text-right text-sm">
                      <p>
                        {n.spent.toLocaleString()} / {n.capacity.toLocaleString()} {n.unit}
                      </p>
                      {n.hardCap && <Badge variant="warning">Hard cap</Badge>}
                    </div>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-gray-100">
                    <div
                      className={`h-full rounded-full ${
                        pct >= 100 ? 'bg-red-500' : pct >= 80 ? 'bg-amber-500' : 'bg-teal-600'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              <AiAppsHeaderWithTip label="Overage simulator" tipKey="overage" />
            </CardTitle>
            <CardDescription>
              Draw pool first, then overage at{' '}
              {company === 'perplexity'
                ? '$1 per 100 credits'
                : `~$${COGNITION_ACU_OVERAGE}/ACU`}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Input
              type="number"
              min={0}
              label={`Request (${root.unit})`}
              value={overageSimRequest}
              onChange={(e) =>
                setOverageSimRequest(Math.max(0, Number(e.target.value) || 0))
              }
            />
            <ul className="space-y-2 text-sm">
              <li className="flex justify-between">
                <span className="text-gray-500">From pool</span>
                <span className="font-medium">{sim.fromPool.toLocaleString()}</span>
              </li>
              <li className="flex justify-between">
                <span className="text-gray-500">Overage units</span>
                <span className="font-medium">{sim.overageUnits.toLocaleString()}</span>
              </li>
              <li className="flex justify-between">
                <span className="text-gray-500">Overage $</span>
                <span className="font-bold">{formatUsd(sim.overageUsd, 2)}</span>
              </li>
              <li className="flex justify-between">
                <span className="text-gray-500">Remaining capacity</span>
                <span>{sim.remainingCapacity.toLocaleString()}</span>
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>

      {company === 'cognition' && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Repository billing rules</CardTitle>
            <CardDescription>Devin Review trigger policies + monthly ACU caps</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Repo</TableHead>
                  <TableHead>Bill to</TableHead>
                  <TableHead>Trigger</TableHead>
                  <TableHead>Monthly cap</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {REPO_RULES.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="font-medium">{r.repo}</TableCell>
                    <TableCell>{r.billTo}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{r.triggerPolicy.replace('_', ' ')}</Badge>
                    </TableCell>
                    <TableCell>{r.monthlyCapAcus} ACU</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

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
import { getCompany, MIGRATION_PHASES } from '@/lib/hybrid-transition/data';
import { useHybridTransitionStore } from '@/lib/hybrid-transition/store';
import { cn } from '@/lib/utils';

export function HybridMigrationScreen() {
  const companyId = useHybridTransitionStore((s) => s.companyId);
  const stack = useHybridTransitionStore((s) => s.stackRows)();
  const company = getCompany(companyId);

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-bold text-gray-900">Migration planner</h1>
          <Badge variant="proposed">Demo data</Badge>
        </div>
        <p className="mt-1 text-sm text-gray-500">
          Six-phase blueprint for {company.name} with dual-stack coexistence
        </p>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>
            <HybridHeaderWithTip label="Current vs proposed stack" tipKey="dual_stack" />
          </CardTitle>
          <CardDescription>
            {company.name}: {company.billingStack} · {company.cpqStack} · {company.erpStack}
          </CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Layer</TableHead>
                <TableHead>Current</TableHead>
                <TableHead>Proposed</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {stack.map((row) => (
                <TableRow key={row.layer}>
                  <TableCell className="font-medium">{row.layer}</TableCell>
                  <TableCell className="text-sm text-gray-600">{row.current}</TableCell>
                  <TableCell className="text-sm text-orange-800">{row.proposed}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <div className="space-y-4">
        {MIGRATION_PHASES.map((phase) => (
          <Card
            key={phase.id}
            className={cn(phase.status === 'active' && 'border-orange-300 ring-1 ring-orange-200')}
          >
            <CardHeader className="pb-2">
              <div className="flex flex-wrap items-center gap-2">
                <CardTitle className="text-base">
                  Phase {phase.order}: {phase.name}
                </CardTitle>
                <Badge
                  variant={
                    phase.status === 'complete'
                      ? 'success'
                      : phase.status === 'active'
                        ? 'proposed'
                        : 'secondary'
                  }
                >
                  {phase.status}
                </Badge>
                <span className="text-xs text-gray-400">{phase.window}</span>
              </div>
              <CardDescription>{phase.activities}</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-4 text-sm md:grid-cols-3">
              <div>
                <p className="mb-1 font-semibold text-gray-800">Entry criteria</p>
                <ul className="list-disc space-y-1 pl-4 text-gray-600">
                  {phase.entryCriteria.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="mb-1 font-semibold text-gray-800">Exit criteria</p>
                <ul className="list-disc space-y-1 pl-4 text-gray-600">
                  {phase.exitCriteria.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="mb-1 font-semibold text-gray-800">Owners & rollback</p>
                <p className="text-gray-600">{phase.owners.join(' · ')}</p>
                <p className="mt-2 text-xs text-amber-800">{phase.rollback}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

'use client';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { HybridMoneti } from '@/components/hybrid-transition/moneti';
import { HybridHeaderWithTip } from '@/components/hybrid-transition/info-tip';
import { getCompany, MIGRATION_PHASES, portfolioGrossMarginPct, readinessPct } from '@/lib/hybrid-transition/data';
import { useHybridTransitionStore } from '@/lib/hybrid-transition/store';
import { formatPct } from '@/lib/hybrid-transition/pricing';
import { cn } from '@/lib/utils';
import { CheckCircle2, Circle, CircleDot } from 'lucide-react';

function phaseIcon(status: string) {
  if (status === 'complete') return <CheckCircle2 className="h-4 w-4 text-green-600" aria-hidden />;
  if (status === 'active') return <CircleDot className="h-4 w-4 text-orange-600" aria-hidden />;
  return <Circle className="h-4 w-4 text-gray-300" aria-hidden />;
}

export function HybridDashboardScreen() {
  const companyId = useHybridTransitionStore((s) => s.companyId);
  const company = getCompany(companyId);
  const ready = readinessPct(companyId);
  const gm = portfolioGrossMarginPct(companyId);
  const active = MIGRATION_PHASES.find((p) => p.status === 'active');

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold text-gray-900">Transition overview</h1>
            <Badge variant="proposed">Demo data</Badge>
          </div>
          <p className="mt-1 text-sm text-gray-500">
            {company.name} · {company.billingStack} · Hybrid Transition Workbench
          </p>
        </div>
      </div>

      <HybridMoneti />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              <HybridHeaderWithTip label="Readiness" tipKey="readiness" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-orange-700">{formatPct(ready, 0)}</p>
            <p className="mt-1 text-xs text-gray-500">Illustrative transition score</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Portfolio AI GM</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-gray-900">{formatPct(gm, 1)}</p>
            <p className="mt-1 text-xs text-gray-500">Revenue − attributed LLM/compute COGS</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Active phase</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-bold text-gray-900">{active?.name ?? '—'}</p>
            <p className="mt-1 text-xs text-gray-500">{active?.window}</p>
          </CardContent>
        </Card>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>6-phase migration tracker</CardTitle>
          <CardDescription>Assessment → decommission (illustrative status for {company.name})</CardDescription>
        </CardHeader>
        <CardContent>
          <ol className="space-y-3">
            {MIGRATION_PHASES.map((phase) => (
              <li
                key={phase.id}
                className={cn(
                  'flex gap-3 rounded-lg border p-3',
                  phase.status === 'active' ? 'border-orange-300 bg-orange-50' : 'border-gray-100 bg-white'
                )}
              >
                <div className="mt-0.5">{phaseIcon(phase.status)}</div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold text-gray-900">
                      Phase {phase.order}: {phase.name}
                    </p>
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
                  <p className="mt-1 text-xs text-gray-600">{phase.activities}</p>
                </div>
              </li>
            ))}
          </ol>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Public context (verified facts)</CardTitle>
          <CardDescription>Demo framing only — not confidential</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700">
            {company.publicFacts.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}

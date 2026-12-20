'use client';

import { useMemo, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { FrontierHeaderWithTip } from '@/components/frontier/info-tip';
import { useFrontierStore } from '@/lib/frontier/store';
import {
  MARGIN_FLOOR,
  applyRoutineCap,
  formatPct,
  formatUsd,
  rollupAgentRun,
  usdToCredits,
} from '@/lib/frontier/pricing';
import { ChevronDown, ChevronRight, AlertTriangle } from 'lucide-react';

export default function FrontierAgentRunsPage() {
  const { agentRuns, accounts, setAgentRunCap } = useFrontierStore();
  const [expanded, setExpanded] = useState<string>(agentRuns[0]?.id ?? '');

  const rows = useMemo(
    () =>
      agentRuns.map((run) => {
        const roll = rollupAgentRun(run);
        const cap = applyRoutineCap(roll.revenue, run.simulatedCapCredits);
        return { run, roll, cap };
      }),
    [agentRuns]
  );

  return (
    <div className="w-full max-w-full overflow-x-hidden p-4 sm:p-6 lg:p-8">
      <div className="mb-6 sm:mb-8">
        <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">Agent Run Explorer</h1>
        <p className="mt-1 text-sm text-gray-500">
          Grok Bot routines expanded into subagents, tools, tokens and box-minutes — with
          revenue, COGS and margin per child
        </p>
      </div>

      <Card className="mb-6 border-amber-100 bg-amber-50/50">
        <CardContent className="flex flex-wrap items-start gap-3 pt-6 text-sm text-amber-950">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <div>
            <p className="font-medium">
              Margin floor {formatPct(MARGIN_FLOOR)} — routines below floor are flagged
            </p>
            <p className="mt-1 text-amber-900/80">
              Worked example: Nightly code review swarm (6 subagents, 40 searches, 18 box-minutes).
              Simulate a routine cap before attaching it as a Deal Desk condition.
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        {rows.map(({ run, roll, cap }) => {
          const account = accounts.find((a) => a.id === run.accountId);
          const open = expanded === run.id;
          return (
            <Card
              key={run.id}
              className={roll.belowFloor ? 'border-red-200' : undefined}
            >
              <CardHeader className="pb-3">
                <button
                  type="button"
                  className="flex w-full items-start justify-between gap-3 text-left"
                  onClick={() => setExpanded(open ? '' : run.id)}
                  aria-expanded={open}
                >
                  <div className="min-w-0">
                    <CardTitle className="flex flex-wrap items-center gap-2 text-base">
                      {open ? (
                        <ChevronDown className="h-4 w-4" aria-hidden />
                      ) : (
                        <ChevronRight className="h-4 w-4" aria-hidden />
                      )}
                      <FrontierHeaderWithTip label={run.routineName} tipKey="agent_run" />
                      {roll.belowFloor && <Badge variant="danger">Below {formatPct(MARGIN_FLOOR)} floor</Badge>}
                      {cap.capped && <Badge variant="warning">Cap applied</Badge>}
                    </CardTitle>
                    <CardDescription className="mt-1">
                      {account?.name} · {run.trigger} · {run.durationMin} min · {run.startedAt}
                    </CardDescription>
                  </div>
                  <div className="shrink-0 text-right text-sm">
                    <p className="font-semibold text-gray-900">
                      {formatUsd(cap.billedUsd, 2)} rev
                    </p>
                    <p className="text-gray-500">
                      COGS {formatUsd(roll.cogs, 2)} · GM {formatPct(roll.margin)}
                    </p>
                  </div>
                </button>
              </CardHeader>
              {open && (
                <CardContent className="space-y-4">
                  <div className="flex flex-wrap items-end gap-3 rounded-lg border border-gray-100 bg-gray-50/80 p-3">
                    <Input
                      type="number"
                      label="Simulate routine cap (credits)"
                      className="max-w-xs"
                      value={run.simulatedCapCredits ?? ''}
                      placeholder="No cap"
                      onChange={(e) => {
                        const v = e.target.value;
                        setAgentRunCap(run.id, v === '' ? null : Number(v) || 0);
                      }}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setAgentRunCap(run.id, usdToCredits(roll.revenue * 0.7))
                      }
                    >
                      Cap at 70% of list
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setAgentRunCap(run.id, null)}
                    >
                      Clear cap
                    </Button>
                    {cap.capped && (
                      <p className="text-sm text-amber-800">
                        Billed {formatUsd(cap.billedUsd, 2)} (capped from{' '}
                        {formatUsd(roll.revenue, 2)})
                      </p>
                    )}
                  </div>

                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Child</TableHead>
                        <TableHead>Kind</TableHead>
                        <TableHead>Qty</TableHead>
                        <TableHead>Revenue</TableHead>
                        <TableHead>COGS</TableHead>
                        <TableHead>GM</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {roll.children.map((c) => (
                        <TableRow
                          key={c.id}
                          className={c.belowFloor ? 'bg-red-50/60' : undefined}
                        >
                          <TableCell className="font-medium">{c.label}</TableCell>
                          <TableCell>
                            <Badge variant="outline">{c.kind}</Badge>
                          </TableCell>
                          <TableCell>
                            {c.quantity} {c.unit}
                          </TableCell>
                          <TableCell>{formatUsd(c.revenue, 2)}</TableCell>
                          <TableCell>{formatUsd(c.cogs, 2)}</TableCell>
                          <TableCell
                            className={
                              c.belowFloor ? 'font-semibold text-red-700' : 'text-emerald-700'
                            }
                          >
                            {formatPct(c.margin)}
                          </TableCell>
                        </TableRow>
                      ))}
                      <TableRow className="bg-slate-50 font-semibold">
                        <TableCell colSpan={3}>Rollup</TableCell>
                        <TableCell>{formatUsd(roll.revenue, 2)}</TableCell>
                        <TableCell>{formatUsd(roll.cogs, 2)}</TableCell>
                        <TableCell
                          className={
                            roll.belowFloor ? 'text-red-700' : 'text-emerald-700'
                          }
                        >
                          {formatPct(roll.margin)}
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </CardContent>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}

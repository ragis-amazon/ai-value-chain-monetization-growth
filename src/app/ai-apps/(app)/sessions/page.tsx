'use client';

import { useMemo, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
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
import { SAMPLE_SESSIONS } from '@/lib/ai-apps/data';
import { useAiAppsStore } from '@/lib/ai-apps/store';
import { formatPct, formatUsd, grossMargin } from '@/lib/ai-apps/pricing';
import { BRAND } from '@/lib/ai-apps/data';
import { ChevronDown, ChevronRight } from 'lucide-react';

export default function AiAppsSessionsPage() {
  const company = useAiAppsStore((s) => s.company);
  const events = SAMPLE_SESSIONS.filter((e) => e.company === company);
  const sessions = useMemo(() => {
    const map = new Map<string, typeof events>();
    for (const e of events) {
      const list = map.get(e.sessionId) ?? [];
      list.push(e);
      map.set(e.sessionId, list);
    }
    return [...map.entries()];
  }, [events]);

  const [expanded, setExpanded] = useState(sessions[0]?.[0] ?? '');

  return (
    <div className="w-full max-w-full overflow-x-hidden p-4 sm:p-6 lg:p-8">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">
            Sessions &amp; COGS Attribution
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Tokens, tools, sandbox blocks, ACUs —{' '}
            <AiAppsHeaderWithTip label="ZDR-safe metadata only" tipKey="zdr" /> ·{' '}
            {BRAND.companies[company].label}
          </p>
        </div>
        <CompanySwitcher />
      </div>

      <div className="space-y-4">
        {sessions.map(([sessionId, children]) => {
          const billable = children.filter((c) => !c.failed);
          const revenue = billable.reduce((s, c) => s + c.revenue, 0);
          const cogs = billable.reduce((s, c) => s + c.cogs, 0);
          const open = expanded === sessionId;
          const surface = children[0]?.surface ?? '';
          return (
            <Card key={sessionId}>
              <CardHeader className="pb-3">
                <button
                  type="button"
                  className="flex w-full items-start justify-between gap-3 text-left"
                  onClick={() => setExpanded(open ? '' : sessionId)}
                  aria-expanded={open}
                >
                  <div>
                    <CardTitle className="flex flex-wrap items-center gap-2 text-base">
                      {open ? (
                        <ChevronDown className="h-4 w-4" aria-hidden />
                      ) : (
                        <ChevronRight className="h-4 w-4" aria-hidden />
                      )}
                      {sessionId}
                      <Badge variant="outline">{surface}</Badge>
                      {children.some((c) => c.failed) && (
                        <Badge variant="secondary">Has zero-bill failures</Badge>
                      )}
                    </CardTitle>
                    <CardDescription className="mt-1">
                      {children.length} events · {children[0]?.ts}
                    </CardDescription>
                  </div>
                  <div className="shrink-0 text-right text-sm">
                    <p className="font-semibold">{formatUsd(revenue, 2)} rev</p>
                    <p className="text-gray-500">
                      COGS {formatUsd(cogs, 2)} · GM {formatPct(grossMargin(revenue, cogs))}
                    </p>
                  </div>
                </button>
              </CardHeader>
              {open && (
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Meter</TableHead>
                        <TableHead>Qty</TableHead>
                        <TableHead>Revenue</TableHead>
                        <TableHead>COGS</TableHead>
                        <TableHead>Meta (ZDR)</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {children.map((c) => (
                        <TableRow
                          key={c.id}
                          className={c.failed ? 'bg-gray-50 text-gray-400' : undefined}
                        >
                          <TableCell className="font-medium">
                            {c.meter}
                            {c.failed && (
                              <Badge variant="outline" className="ml-2">
                                failed · $0
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell>
                            {c.quantity} {c.unit}
                          </TableCell>
                          <TableCell>{formatUsd(c.revenue, 4)}</TableCell>
                          <TableCell>{formatUsd(c.cogs, 4)}</TableCell>
                          <TableCell className="max-w-xs font-mono text-[11px] text-gray-500">
                            {c.meta}
                          </TableCell>
                        </TableRow>
                      ))}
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

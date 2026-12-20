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
import { NebiusHeaderWithTip } from '@/components/nebius/info-tip';
import { SAMPLE_ACCOUNTS, SAMPLE_USAGE } from '@/lib/nebius/data';
import { formatPct, formatUsd, grossMargin } from '@/lib/nebius/pricing';
import type { UsageMeter } from '@/lib/nebius/types';

const METERS: { id: UsageMeter | 'all'; label: string }[] = [
  { id: 'all', label: 'All meters' },
  { id: 'gpu_hours', label: 'GPU-hours' },
  { id: 'spot_interval', label: 'Spot intervals' },
  { id: 'tokens', label: 'Tokens' },
  { id: 'storage_gib', label: 'Storage GiB' },
];

export function NebiusUsageScreen() {
  const [meter, setMeter] = useState<UsageMeter | 'all'>('all');
  const rows = useMemo(
    () => (meter === 'all' ? SAMPLE_USAGE : SAMPLE_USAGE.filter((e) => e.meter === meter)),
    [meter]
  );
  const nameFor = (id: string) => SAMPLE_ACCOUNTS.find((a) => a.id === id)?.name ?? id;

  const gpuByMode = useMemo(() => {
    const acc: Record<string, number> = {};
    for (const e of SAMPLE_USAGE) {
      if (e.meter !== 'gpu_hours' && e.meter !== 'spot_interval') continue;
      const key = e.mode ?? 'unknown';
      acc[key] = (acc[key] ?? 0) + e.quantity;
    }
    return acc;
  }, []);

  return (
    <div className="w-full max-w-full overflow-x-hidden p-4 sm:p-6 lg:p-8">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">Usage &amp; Metering</h1>
          <p className="mt-1 text-sm text-gray-500">
            GPU-hours by mode, 15-minute spot intervals, tokens, and storage —{' '}
            <NebiusHeaderWithTip
              label="ZDR-safe metadata only"
              text="Meter counts, reservation IDs, spot interval IDs, model IDs, and quantities only. Prompts, weights, and job contents are never stored on the invoice trail."
            />
          </p>
        </div>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        {(['reserved', 'on_demand', 'spot'] as const).map((mode) => (
          <Card key={mode}>
            <CardContent className="pt-6">
              <p className="text-sm capitalize text-gray-500">{mode.replace('_', ' ')} GPU-h</p>
              <p className="mt-1 text-2xl font-bold">
                {(gpuByMode[mode] ?? 0).toLocaleString()}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        {METERS.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setMeter(m.id)}
            className={
              meter === m.id
                ? 'rounded-full bg-lime-700 px-3 py-1.5 text-xs font-medium text-white'
                : 'rounded-full border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-lime-50'
            }
          >
            {m.label}
          </button>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            <NebiusHeaderWithTip label="Metering table" tipKey="billing_traceability" />
          </CardTitle>
          <CardDescription>
            Each row is a usage event. Spot rows carry the interval ID used for rating.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Event</TableHead>
                <TableHead>Account</TableHead>
                <TableHead>Meter</TableHead>
                <TableHead>Qty</TableHead>
                <TableHead>Mode / platform</TableHead>
                <TableHead>Revenue</TableHead>
                <TableHead>GM</TableHead>
                <TableHead>Meta (ZDR)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((e) => (
                <TableRow key={e.id}>
                  <TableCell className="font-mono text-[11px]">{e.id}</TableCell>
                  <TableCell className="font-medium">{nameFor(e.accountId)}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{e.meter.replace('_', ' ')}</Badge>
                  </TableCell>
                  <TableCell>
                    {e.quantity.toLocaleString()} {e.unit}
                  </TableCell>
                  <TableCell className="text-xs text-gray-600">
                    {[e.mode, e.platform, e.region, e.spotIntervalId, e.modelId]
                      .filter(Boolean)
                      .join(' · ') || '—'}
                  </TableCell>
                  <TableCell>{formatUsd(e.revenue, 0)}</TableCell>
                  <TableCell>{formatPct(grossMargin(e.revenue, e.cogs))}</TableCell>
                  <TableCell className="max-w-xs font-mono text-[11px] text-gray-500">
                    {e.meta}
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

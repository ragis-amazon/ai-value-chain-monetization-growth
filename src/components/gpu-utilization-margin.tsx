'use client';

import { useMemo, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { HeaderWithTip } from '@/components/info-tip';
import {
  DEFAULT_COST_SETTINGS,
  GPU_RATES,
  GPU_UTILIZATION_SWEEP,
  effectiveGpuCogsPerHour,
  formatCurrency,
  marginAtUtilization,
} from '@/lib/data';

type Props = {
  /** Optional override for GPU hourly cost (defaults to H100 from cost settings). */
  costPerHour?: number;
  /** Optional list $/hr (defaults to H100 list × 60). */
  listPerHour?: number;
  gpuLabel?: string;
  badge?: string;
};

export function GpuUtilizationMarginCard({
  costPerHour,
  listPerHour,
  gpuLabel = 'H100',
  badge = 'P2',
}: Props) {
  const h100Cost =
    costPerHour ??
    DEFAULT_COST_SETTINGS.gpuCosts.find((g) => g.gpuType === 'H100')?.costPerHour ??
    3.9;
  const h100List =
    listPerHour ??
    (GPU_RATES.find((p) => p.sku === 'H100')?.unitAmount ?? 0.10833) * 60;
  const defaultUtil =
    DEFAULT_COST_SETTINGS.gpuCosts.find((g) => g.gpuType === 'H100')?.utilization ?? 78;

  const [utilization, setUtilization] = useState(defaultUtil);

  const effectiveCogs = useMemo(
    () => effectiveGpuCogsPerHour(h100Cost, utilization),
    [h100Cost, utilization]
  );
  const marginPct = useMemo(
    () => marginAtUtilization(h100List, h100Cost, utilization),
    [h100List, h100Cost, utilization]
  );

  const sweep = useMemo(
    () =>
      GPU_UTILIZATION_SWEEP.map((u) => ({
        utilization: u,
        effectiveCogs: effectiveGpuCogsPerHour(h100Cost, u),
        marginPct: marginAtUtilization(h100List, h100Cost, u),
      })),
    [h100Cost, h100List]
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <HeaderWithTip label="GPU Cost vs Utilization" tipKey="gpu_utilization_slider" />
          <Badge variant="proposed" className="text-xs">
            {badge}
          </Badge>
        </CardTitle>
        <CardDescription>
          {gpuLabel} list {formatCurrency(h100List, 2)}/hr · raw cost{' '}
          {formatCurrency(h100Cost, 2)}/hr — slide utilization to recompute effective COGS and
          margin
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-medium text-gray-700">
              <HeaderWithTip label="Utilization" tipKey="gpu_utilization_slider" />
            </label>
            <span className="text-sm font-semibold tabular-nums">{utilization}%</span>
          </div>
          <input
            type="range"
            min={40}
            max={95}
            step={1}
            value={utilization}
            onChange={(e) => setUtilization(parseInt(e.target.value, 10))}
            className="w-full accent-indigo-600"
            aria-label="GPU utilization percent"
          />
          <div className="flex justify-between text-xs text-gray-400 mt-1">
            <span>40%</span>
            <span>95%</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-lg border bg-gray-50 p-3">
            <p className="text-xs text-gray-500">
              <HeaderWithTip label="Effective COGS / hr" tipKey="effective_gpu_cogs" />
            </p>
            <p className="text-lg font-bold tabular-nums">{formatCurrency(effectiveCogs, 2)}</p>
          </div>
          <div className="rounded-lg border bg-gray-50 p-3">
            <p className="text-xs text-gray-500">
              <HeaderWithTip label="Margin %" tipKey="margin_vs_utilization" />
            </p>
            <p
              className={`text-lg font-bold tabular-nums ${
                marginPct >= 50 ? 'text-green-600' : marginPct >= 35 ? 'text-yellow-600' : 'text-red-600'
              }`}
            >
              {marginPct.toFixed(1)}%
            </p>
          </div>
        </div>

        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-2">
            <HeaderWithTip label="Margin across utilization" tipKey="margin_vs_utilization" />
          </h4>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-gray-500 border-b">
                  <th className="py-1.5 pr-2">Util %</th>
                  <th className="py-1.5 pr-2 text-right">Eff. COGS</th>
                  <th className="py-1.5 text-right">Margin %</th>
                </tr>
              </thead>
              <tbody>
                {sweep.map((row) => (
                  <tr
                    key={row.utilization}
                    className={`border-b border-gray-50 ${
                      Math.abs(row.utilization - utilization) < 5 ? 'bg-indigo-50' : ''
                    }`}
                  >
                    <td className="py-1.5 pr-2 font-medium">{row.utilization}%</td>
                    <td className="py-1.5 pr-2 text-right tabular-nums text-gray-600">
                      {formatCurrency(row.effectiveCogs, 2)}
                    </td>
                    <td
                      className={`py-1.5 text-right tabular-nums font-medium ${
                        row.marginPct >= 50
                          ? 'text-green-600'
                          : row.marginPct >= 35
                            ? 'text-yellow-600'
                            : 'text-red-600'
                      }`}
                    >
                      {row.marginPct.toFixed(1)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

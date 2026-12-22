'use client';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { HybridHeaderWithTip } from '@/components/hybrid-transition/info-tip';
import { getCompany, PACKAGING_RESULTS } from '@/lib/hybrid-transition/data';
import { formatPct, PEPM_MARGIN_BREAKPOINT_PCT } from '@/lib/hybrid-transition/pricing';
import { useHybridTransitionStore } from '@/lib/hybrid-transition/store';
import type { PackagingModelId } from '@/lib/hybrid-transition/types';
import { cn } from '@/lib/utils';

export function HybridPackagingScreen() {
  const companyId = useHybridTransitionStore((s) => s.companyId);
  const modelId = useHybridTransitionStore((s) => s.packagingModelId);
  const setModelId = useHybridTransitionStore((s) => s.setPackagingModelId);
  const company = getCompany(companyId);
  const selected = PACKAGING_RESULTS.find((p) => p.modelId === modelId) ?? PACKAGING_RESULTS[0];

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mb-6">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-bold text-gray-900">Packaging & cannibalization</h1>
          <Badge variant="proposed">Demo data</Badge>
        </div>
        <p className="mt-1 text-sm text-gray-500">
          Replay illustrative {company.name} cohorts against candidate hybrid models
        </p>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
        {PACKAGING_RESULTS.map((model) => (
          <button
            key={model.modelId}
            type="button"
            onClick={() => setModelId(model.modelId as PackagingModelId)}
            className={cn(
              'rounded-lg border p-4 text-left transition-colors',
              modelId === model.modelId
                ? 'border-orange-500 bg-orange-50 ring-2 ring-orange-500'
                : 'border-gray-200 bg-white hover:border-orange-200'
            )}
          >
            <p className="text-sm font-semibold text-gray-900">{model.label}</p>
            <p className="mt-2 text-xs text-gray-500">{model.note}</p>
          </button>
        ))}
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>{selected.label}</CardTitle>
          <CardDescription>Simulated 90-day cohort replay (example)</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <div className="rounded-lg bg-orange-50 p-3">
              <p className="text-xs text-orange-800">ARR delta</p>
              <p className="text-xl font-bold text-orange-900">{formatPct(selected.arrDeltaPct)}</p>
            </div>
            <div className="rounded-lg bg-amber-50 p-3">
              <p className="text-xs text-amber-800">NRR delta</p>
              <p className="text-xl font-bold text-amber-950">{formatPct(selected.nrrDeltaPct)}</p>
            </div>
            <div className="rounded-lg bg-stone-100 p-3">
              <p className="text-xs text-stone-700">Margin delta (pts)</p>
              <p className="text-xl font-bold text-stone-900">{selected.marginDeltaPts.toFixed(1)}</p>
            </div>
            <div className="rounded-lg bg-red-50 p-3">
              <p className="text-xs text-red-800">
                <HybridHeaderWithTip label="Bill-shock >20%" tipKey="bill_shock" />
              </p>
              <p className="text-xl font-bold text-red-900">{selected.billShockOver20Pct}%</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {modelId === 'pepm_bundled' && (
        <Card className="border-amber-200 bg-amber-50/60">
          <CardHeader>
            <CardTitle className="text-base">
              <HybridHeaderWithTip label="PEPM bundling breakpoint" tipKey="pepm_breakpoint" />
            </CardTitle>
            <CardDescription>Gusto / Rippling-style contrast case</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-amber-950">
            <p>
              At current inference COGS, bundling AI into per-employee pricing stays margin-safe only
              while AI gross margin stays above ~{PEPM_MARGIN_BREAKPOINT_PCT}%. Below that floor,
              the simulator recommends exposing meters (or raising base PEPM) instead of absorbing
              usage in seats.
            </p>
            <p className="font-medium">
              Selected model margin delta: {selected.marginDeltaPts.toFixed(1)} pts — bundling fails
              the breakpoint in this seed.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

'use client';

import { useState } from 'react';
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
import { SEAT_SKUS } from '@/lib/ai-apps/data';
import { useAiAppsStore } from '@/lib/ai-apps/store';
import {
  applyServiceTier,
  formatPct,
  formatUsd,
  grossMargin,
  type ServiceTier,
} from '@/lib/ai-apps/pricing';
import { BRAND } from '@/lib/ai-apps/data';

export default function AiAppsPriceBookPage() {
  const {
    company,
    toolMeters,
    modelCogs,
    updateToolMeter,
    updateModelCogs,
  } = useAiAppsStore();
  const [tier, setTier] = useState<ServiceTier>('standard');
  const [base, setBase] = useState(2.5);

  const seats = SEAT_SKUS.filter((s) => s.company === company);
  const tools = toolMeters.filter((t) => t.company === company);
  const models = modelCogs.filter((m) => m.company === company);
  const sim = applyServiceTier(base, tier);

  return (
    <div className="w-full max-w-full overflow-x-hidden p-4 sm:p-6 lg:p-8">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">
            Price Book &amp; Margin Manager
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Published Dec 17, 2026 rates — editable list &amp; COGS for {BRAND.companies[company].label}
          </p>
        </div>
        <CompanySwitcher />
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-base">Seat catalog</CardTitle>
          <CardDescription>Verified published anchors from the PRD</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Plan</TableHead>
                <TableHead>Monthly</TableHead>
                <TableHead>Annual</TableHead>
                <TableHead>Included</TableHead>
                <TableHead>Notes</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {seats.map((s) => (
                <TableRow key={s.id}>
                  <TableCell className="font-medium">{s.name}</TableCell>
                  <TableCell>{formatUsd(s.monthlyPrice)}</TableCell>
                  <TableCell>{s.annualPrice ? formatUsd(s.annualPrice) : '—'}</TableCell>
                  <TableCell>
                    {s.includedCreditsOrAcus
                      ? `${s.includedCreditsOrAcus.toLocaleString()} ${s.unit}`
                      : s.unit}
                  </TableCell>
                  <TableCell className="max-w-xs text-xs text-gray-500">{s.notes}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              <AiAppsHeaderWithTip label="Tools & meters" tipKey="sandbox_block" />
            </CardTitle>
            <CardDescription>Edit list &amp; COGS — live GM</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Item</TableHead>
                  <TableHead>List</TableHead>
                  <TableHead>COGS</TableHead>
                  <TableHead>GM</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tools.map((t) => (
                  <TableRow key={t.id}>
                    <TableCell className="text-sm font-medium">
                      {t.name}
                      <p className="text-[10px] text-gray-400">{t.unit}</p>
                    </TableCell>
                    <TableCell>
                      <Input
                        type="number"
                        step="0.0001"
                        className="w-24"
                        value={t.listPrice}
                        onChange={(e) =>
                          updateToolMeter(t.id, Number(e.target.value), t.cogs)
                        }
                      />
                    </TableCell>
                    <TableCell>
                      <Input
                        type="number"
                        step="0.0001"
                        className="w-24"
                        value={t.cogs}
                        onChange={(e) =>
                          updateToolMeter(t.id, t.listPrice, Number(e.target.value))
                        }
                      />
                    </TableCell>
                    <TableCell className="text-emerald-700">
                      {formatPct(grossMargin(t.listPrice, t.cogs))}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Model COGS card ($ / 1M tokens)</CardTitle>
            <CardDescription>Upstream vendor costs for margin-aware routing</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {models.map((m) => (
              <div key={m.id} className="rounded-lg border border-gray-100 p-3">
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <p className="font-medium text-gray-900">{m.model}</p>
                  <Badge variant="outline">{m.vendor}</Badge>
                  <Badge variant="secondary">
                    GM out {formatPct(grossMargin(m.listPer1MOut, m.cogsPer1MOut))}
                  </Badge>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {(
                    [
                      ['listPer1MIn', 'List in', m.listPer1MIn],
                      ['listPer1MOut', 'List out', m.listPer1MOut],
                      ['cogsPer1MIn', 'COGS in', m.cogsPer1MIn],
                      ['cogsPer1MOut', 'COGS out', m.cogsPer1MOut],
                    ] as const
                  ).map(([key, label, val]) => (
                    <div key={key}>
                      <p className="text-[10px] text-gray-400">{label}</p>
                      <Input
                        type="number"
                        step="0.01"
                        value={val}
                        onChange={(e) =>
                          updateModelCogs(m.id, { [key]: Number(e.target.value) })
                        }
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}

            {company === 'perplexity' && (
              <div className="rounded-lg border border-teal-100 bg-teal-50/50 p-3">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-600">
                  <AiAppsHeaderWithTip label="Service-tier simulator" tipKey="service_tier" />
                </p>
                <div className="flex flex-wrap gap-2">
                  <Input
                    type="number"
                    step="0.01"
                    className="w-28"
                    value={base}
                    onChange={(e) => setBase(Number(e.target.value) || 0)}
                    label="Base $"
                  />
                  <select
                    className="rounded-lg border border-gray-300 px-2 py-2 text-sm"
                    value={tier}
                    onChange={(e) => setTier(e.target.value as ServiceTier)}
                    aria-label="Service tier"
                  >
                    <option value="flex">flex 0.5x</option>
                    <option value="standard">standard 1x</option>
                    <option value="priority">priority 2x</option>
                  </select>
                </div>
                <p className="mt-2 text-lg font-bold">
                  {formatUsd(sim.effective, 4)} ({sim.factor}x)
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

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
import { NebiusHeaderWithTip } from '@/components/nebius/info-tip';
import { STORAGE_SKUS } from '@/lib/nebius/data';
import { useNebiusStore } from '@/lib/nebius/store';
import { useNebiusHydrated } from '@/components/nebius/use-nebius-hydrated';
import {
  COMMIT_LADDER,
  formatPct,
  formatUsd,
  grossMargin,
} from '@/lib/nebius/pricing';

export function NebiusPriceBookScreen() {
  const hydrated = useNebiusHydrated();
  const { gpuSkus, tokenModels, updateGpuSku, updateTokenModel } = useNebiusStore();
  const [storage, setStorage] = useState(() => STORAGE_SKUS.map((s) => ({ ...s })));
  const reservedDiscount = COMMIT_LADDER[0].discount;

  if (!hydrated) {
    return <div className="p-8 text-sm text-gray-500">Loading price book…</div>;
  }

  return (
    <div className="w-full max-w-full overflow-x-hidden p-4 sm:p-6 lg:p-8">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">
            Price Book &amp; Margin Manager
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Published Dec 17, 2026 GPU, storage, and Token Factory rates — editable COGS and GM
          </p>
        </div>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-base">
            <NebiusHeaderWithTip label="GPU on-demand, spot, and reserved" tipKey="on_demand" />
          </CardTitle>
          <CardDescription>
            $/GPU-hr by platform. Reserved shown at the 12-month ladder (
            {formatPct(reservedDiscount, 0)} off on-demand). GB200 is contact-sales.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Platform</TableHead>
                <TableHead>Regions</TableHead>
                <TableHead>On-demand</TableHead>
                <TableHead>Spot floor</TableHead>
                <TableHead>Reserved (12 mo)</TableHead>
                <TableHead>COGS</TableHead>
                <TableHead>GM on-demand</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {gpuSkus.map((g) => {
                const reserved =
                  g.onDemand != null ? g.onDemand * (1 - reservedDiscount) : null;
                const gm =
                  g.onDemand != null ? grossMargin(g.onDemand, g.cogsPerGpuHour) : null;
                return (
                  <TableRow key={g.id}>
                    <TableCell className="font-medium">
                      {g.name}
                      {g.notes && (
                        <p className="text-[10px] font-normal text-gray-400">{g.notes}</p>
                      )}
                    </TableCell>
                    <TableCell className="text-xs text-gray-600">
                      {g.regions.join(', ')}
                    </TableCell>
                    <TableCell>
                      {g.onDemand != null ? (
                        <Input
                          type="number"
                          step="0.01"
                          className="w-24"
                          value={g.onDemand}
                          onChange={(e) =>
                            updateGpuSku(g.id, { onDemand: Number(e.target.value) })
                          }
                          aria-label={`${g.platform} on-demand`}
                        />
                      ) : (
                        'Contact us'
                      )}
                    </TableCell>
                    <TableCell>
                      {g.spotFloor != null ? (
                        <Input
                          type="number"
                          step="0.01"
                          className="w-24"
                          value={g.spotFloor}
                          onChange={(e) =>
                            updateGpuSku(g.id, { spotFloor: Number(e.target.value) })
                          }
                          aria-label={`${g.platform} spot floor`}
                        />
                      ) : (
                        '—'
                      )}
                    </TableCell>
                    <TableCell>
                      {reserved != null ? formatUsd(reserved, 2) : '—'}
                    </TableCell>
                    <TableCell>
                      <Input
                        type="number"
                        step="0.01"
                        className="w-24"
                        value={g.cogsPerGpuHour}
                        onChange={(e) =>
                          updateGpuSku(g.id, { cogsPerGpuHour: Number(e.target.value) })
                        }
                        aria-label={`${g.platform} COGS`}
                      />
                    </TableCell>
                    <TableCell
                      className={
                        gm != null && gm < 0.4 ? 'font-semibold text-red-700' : 'text-emerald-700'
                      }
                    >
                      {gm != null ? formatPct(gm) : '—'}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              <NebiusHeaderWithTip label="Storage" tipKey="shared_filesystem" />
            </CardTitle>
            <CardDescription>Edit list &amp; COGS — live GM</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Class</TableHead>
                  <TableHead>List</TableHead>
                  <TableHead>COGS</TableHead>
                  <TableHead>GM</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {storage.map((s) => (
                  <TableRow key={s.id}>
                    <TableCell className="text-sm font-medium">
                      {s.name}
                      <p className="text-[10px] text-gray-400">{s.unit}</p>
                    </TableCell>
                    <TableCell>
                      <Input
                        type="number"
                        step="0.0001"
                        className="w-24"
                        value={s.listPrice}
                        onChange={(e) =>
                          setStorage((prev) =>
                            prev.map((row) =>
                              row.id === s.id
                                ? { ...row, listPrice: Number(e.target.value) }
                                : row
                            )
                          )
                        }
                      />
                    </TableCell>
                    <TableCell>
                      <Input
                        type="number"
                        step="0.0001"
                        className="w-24"
                        value={s.cogs}
                        onChange={(e) =>
                          setStorage((prev) =>
                            prev.map((row) =>
                              row.id === s.id ? { ...row, cogs: Number(e.target.value) } : row
                            )
                          )
                        }
                      />
                    </TableCell>
                    <TableCell className="text-emerald-700">
                      {formatPct(grossMargin(s.listPrice, s.cogs))}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              <NebiusHeaderWithTip
                label="Token Factory models ($ / 1M tokens)"
                tipKey="token_factory"
              />
            </CardTitle>
            <CardDescription>List in / cached / out and COGS — live output GM</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {tokenModels.map((m) => (
              <div key={m.id} className="rounded-lg border border-gray-100 p-3">
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <p className="font-medium text-gray-900">{m.name}</p>
                  <Badge variant="secondary">
                    GM out {formatPct(grossMargin(m.listPer1MOut, m.cogsPer1MOut))}
                  </Badge>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {(
                    [
                      ['listPer1MIn', 'List in', m.listPer1MIn],
                      ['listPer1MCached', 'List cached', m.listPer1MCached],
                      ['listPer1MOut', 'List out', m.listPer1MOut],
                      ['cogsPer1MIn', 'COGS in', m.cogsPer1MIn],
                      ['cogsPer1MOut', 'COGS out', m.cogsPer1MOut],
                    ] as const
                  ).map(([key, label, val]) => (
                    <div key={key}>
                      <p className="text-[10px] text-gray-400">{label}</p>
                      <Input
                        type="number"
                        step="0.001"
                        value={val}
                        onChange={(e) =>
                          updateTokenModel(m.id, { [key]: Number(e.target.value) })
                        }
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            <NebiusHeaderWithTip label="Commit ladder (proposed)" tipKey="commit_ladder" />
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {COMMIT_LADDER.map((r) => (
            <Badge key={r.termMonths} variant="outline">
              {r.label} · {formatPct(r.discount, 0)} off · prepay ≥
              {formatPct(r.prepaymentMin, 0)}
            </Badge>
          ))}
          <Badge variant="outline">3–6 month short-term · premium to reserved</Badge>
        </CardContent>
      </Card>
    </div>
  );
}

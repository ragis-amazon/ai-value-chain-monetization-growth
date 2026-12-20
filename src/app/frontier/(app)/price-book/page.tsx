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
import { PRICE_BOOK_VERSIONS, PRICE_MODIFIERS } from '@/lib/frontier/data';
import {
  applyModifierStack,
  formatPct,
  formatUsd,
  grossMargin,
  type ModifierFlags,
} from '@/lib/frontier/pricing';
import type { ModelId, TokenType } from '@/lib/frontier/types';

export default function FrontierPriceBookPage() {
  const {
    modelRates,
    toolPrices,
    activePriceBookId,
    draftEffectiveDate,
    updateModelRate,
    updateModelCogs,
    updateToolPrice,
    setActivePriceBookId,
    setDraftEffectiveDate,
  } = useFrontierStore();

  const [simModel, setSimModel] = useState<ModelId>('grok-4.7');
  const [simToken, setSimToken] = useState<TokenType>('output');
  const [flags, setFlags] = useState<ModifierFlags>({});

  const activeBook = PRICE_BOOK_VERSIONS.find((v) => v.id === activePriceBookId);

  const simCard = modelRates.find((m) => m.id === simModel)!;
  const base = simToken === 'input'
    ? simCard.rates.input
    : simToken === 'cached'
      ? simCard.rates.cached
      : simCard.rates.output;
  const long = simToken === 'input'
    ? simCard.rates.longInput
    : simToken === 'cached'
      ? simCard.rates.longCached
      : simCard.rates.longOutput;

  const stack = useMemo(
    () => applyModifierStack(base, long, flags),
    [base, long, flags]
  );

  return (
    <div className="w-full max-w-full overflow-x-hidden p-4 sm:p-6 lg:p-8">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4 sm:mb-8">
        <div>
          <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">
            Frontier Price Book &amp; Margin Manager
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Published Dec 17, 2026 Grok 4.x rates — editable list &amp; COGS as single source of
            truth
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {PRICE_BOOK_VERSIONS.map((v) => (
            <Button
              key={v.id}
              size="sm"
              variant={activePriceBookId === v.id ? 'default' : 'outline'}
              onClick={() => setActivePriceBookId(v.id)}
            >
              {v.status === 'published' ? 'Published' : 'Draft'} · {v.effectiveDate}
            </Button>
          ))}
        </div>
      </div>

      <Card className="mb-6">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">
            Active version:{' '}
            <span className="font-semibold">{activeBook?.label}</span>
          </CardTitle>
          <CardDescription>
            {activeBook?.status === 'draft' ? (
              <span className="inline-flex flex-wrap items-center gap-2">
                Draft effective date
                <Input
                  type="date"
                  className="w-auto"
                  value={draftEffectiveDate}
                  onChange={(e) => setDraftEffectiveDate(e.target.value)}
                />
              </span>
            ) : (
              'Rates grounded in docs.grok.com · Dec 17, 2026'
            )}
          </CardDescription>
        </CardHeader>
      </Card>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-base">
            <FrontierHeaderWithTip label="Grok 4.x rate cards ($ / 1M tokens)" tipKey="credit_unit" />
          </CardTitle>
          <CardDescription>
            Long-context rates apply once prompt ≥200k tokens (all tokens at 2x card)
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {modelRates.map((m) => {
            const gmIn = grossMargin(m.rates.input, m.cogs.input);
            const gmOut = grossMargin(m.rates.output, m.cogs.output);
            return (
              <div key={m.id} className="rounded-lg border border-gray-200 p-4">
                <div className="mb-3 flex flex-wrap items-center gap-2">
                  <p className="font-semibold text-gray-900">{m.name}</p>
                  <Badge variant="baseten">{(m.contextWindow / 1000).toFixed(0)}k ctx</Badge>
                  <Badge variant="outline">
                    GM in {formatPct(gmIn)} · out {formatPct(gmOut)}
                  </Badge>
                </div>
                <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
                  {(
                    [
                      ['input', 'Input', m.rates.input, m.cogs.input],
                      ['cached', 'Cached', m.rates.cached, m.cogs.cached],
                      ['output', 'Output', m.rates.output, m.cogs.output],
                      ['longInput', 'LC Input', m.rates.longInput, m.cogs.longInput],
                      ['longCached', 'LC Cached', m.rates.longCached, m.cogs.longCached],
                      ['longOutput', 'LC Output', m.rates.longOutput, m.cogs.longOutput],
                    ] as const
                  ).map(([key, label, list, cogs]) => (
                    <div key={key} className="space-y-1">
                      <p className="text-xs font-medium text-gray-500">{label}</p>
                      <label className="block text-[10px] text-gray-400">List</label>
                      <Input
                        type="number"
                        step="0.01"
                        value={list}
                        onChange={(e) =>
                          updateModelRate(m.id, {
                            [key]: Number(e.target.value),
                          } as Partial<typeof m.rates>)
                        }
                      />
                      <label className="block text-[10px] text-gray-400">
                        <FrontierHeaderWithTip label="COGS" tipKey="cogs" />
                      </label>
                      <Input
                        type="number"
                        step="0.01"
                        value={cogs}
                        onChange={(e) =>
                          updateModelCogs(m.id, {
                            [key]: Number(e.target.value),
                          } as Partial<typeof m.cogs>)
                        }
                      />
                      <p className="text-[11px] text-emerald-700">
                        GM {formatPct(grossMargin(list, cogs))}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              <FrontierHeaderWithTip label="Price modifiers" tipKey="modifier_stack" />
            </CardTitle>
            <CardDescription>Published stack — simulate effective $/1M</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <ul className="space-y-2 text-sm">
              {PRICE_MODIFIERS.map((mod) => (
                <li
                  key={mod.id}
                  className="flex flex-wrap items-start justify-between gap-2 rounded-lg border border-gray-100 px-3 py-2"
                >
                  <div>
                    <p className="font-medium text-gray-900">{mod.name}</p>
                    <p className="text-xs text-gray-500">{mod.description}</p>
                  </div>
                  <Badge variant="outline">
                    {mod.id === 'guideline' ? '$0.05' : `${mod.factor}x`}
                  </Badge>
                </li>
              ))}
            </ul>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
                Modifier simulator
              </p>
              <div className="mb-3 flex flex-wrap gap-2">
                <select
                  className="rounded-lg border border-gray-300 px-2 py-1.5 text-sm"
                  value={simModel}
                  onChange={(e) => setSimModel(e.target.value as ModelId)}
                  aria-label="Model"
                >
                  {modelRates.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.id}
                    </option>
                  ))}
                </select>
                <select
                  className="rounded-lg border border-gray-300 px-2 py-1.5 text-sm"
                  value={simToken}
                  onChange={(e) => setSimToken(e.target.value as TokenType)}
                  aria-label="Token type"
                >
                  <option value="input">Input</option>
                  <option value="cached">Cached</option>
                  <option value="output">Output</option>
                </select>
              </div>
              <div className="mb-3 flex flex-wrap gap-3 text-sm">
                {(
                  [
                    ['batch', 'Batch −20%'],
                    ['priority', 'Priority 2x'],
                    ['usRegional', 'US 1.1x'],
                    ['fast', 'Fast'],
                    ['longContext', 'Long ≥200k'],
                  ] as const
                ).map(([key, label]) => (
                  <label key={key} className="inline-flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={!!flags[key]}
                      onChange={(e) =>
                        setFlags((f) => ({ ...f, [key]: e.target.checked }))
                      }
                    />
                    {label}
                  </label>
                ))}
              </div>
              <p className="text-lg font-bold text-gray-900">
                {formatUsd(stack.effective, 2)} / 1M
              </p>
              <ol className="mt-2 list-decimal space-y-1 pl-4 text-xs text-gray-600">
                {stack.steps.map((s) => (
                  <li key={s.name}>
                    {s.name} → {formatUsd(s.after, 4)}
                  </li>
                ))}
              </ol>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Tools, multimodal, voice &amp; storage</CardTitle>
            <CardDescription>Published Dec 17, 2026 — edit list &amp; COGS</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Item</TableHead>
                  <TableHead>Unit</TableHead>
                  <TableHead>List</TableHead>
                  <TableHead>COGS</TableHead>
                  <TableHead>GM</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {toolPrices.map((t) => (
                  <TableRow key={t.id}>
                    <TableCell className="max-w-[10rem] font-medium">{t.name}</TableCell>
                    <TableCell className="text-xs text-gray-500">{t.unit}</TableCell>
                    <TableCell>
                      <Input
                        type="number"
                        step="0.01"
                        className="w-24"
                        value={t.listPrice}
                        onChange={(e) =>
                          updateToolPrice(t.id, Number(e.target.value), t.cogs)
                        }
                      />
                    </TableCell>
                    <TableCell>
                      <Input
                        type="number"
                        step="0.01"
                        className="w-24"
                        value={t.cogs}
                        onChange={(e) =>
                          updateToolPrice(t.id, t.listPrice, Number(e.target.value))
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
      </div>
    </div>
  );
}

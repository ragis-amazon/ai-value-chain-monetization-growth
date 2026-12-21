'use client';

import { useMemo, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { FrontierHeaderWithTip } from '@/components/frontier/info-tip';
import { useFrontierStore } from '@/lib/frontier/store';
import { surfaceBurnDown } from '@/lib/frontier/data';
import {
  DRAWDOWN_ORDER,
  creditsToUsd,
  drawdownCredits,
  formatUsd,
  usdToCredits,
} from '@/lib/frontier/pricing';

export default function FrontierWalletPage() {
  const {
    accounts,
    selectedAccountId,
    selectAccount,
    updateAutoTopUp,
    updateRoutineCap,
  } = useFrontierStore();

  const account = accounts.find((a) => a.id === selectedAccountId) ?? accounts[0]!;
  const [drawRequest, setDrawRequest] = useState(5000);

  const burn = surfaceBurnDown(account.id);
  const maxBurn = Math.max(...burn.map((b) => b.credits), 1);

  const unifiedBalance = account.wallets
    .filter((w) => w.kind !== 'overage')
    .reduce((s, w) => s + w.balanceCredits, 0);

  const drawResult = useMemo(
    () =>
      drawdownCredits(
        account.wallets.map((w) => ({ kind: w.kind, balanceCredits: w.balanceCredits })),
        drawRequest
      ),
    [account.wallets, drawRequest]
  );

  return (
    <div className="w-full max-w-full overflow-x-hidden p-4 sm:p-6 lg:p-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 sm:mb-8">
        <div>
          <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">Unified Credit Wallet</h1>
          <p className="mt-1 text-sm text-gray-500">
            One balance across API + Grok Build + Grok Bot + X Subscription
          </p>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-gray-500" htmlFor="acct">
            Account
          </label>
          <select
            id="acct"
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm"
            value={account.id}
            onChange={(e) => selectAccount(e.target.value)}
          >
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-gray-500">
              <FrontierHeaderWithTip label="Unified balance" tipKey="credit_unit" />
            </p>
            <p className="mt-1 text-2xl font-bold text-gray-900">
              {unifiedBalance.toLocaleString()} credits
            </p>
            <p className="text-sm text-gray-600">{formatUsd(creditsToUsd(unifiedBalance))}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-gray-500">Segment</p>
            <p className="mt-1 text-2xl font-bold capitalize text-gray-900">{account.segment}</p>
            <p className="text-sm text-gray-600">
              Surfaces: {account.surfaces.join(', ')}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-gray-500">
              <FrontierHeaderWithTip label="Pool utilization" tipKey="pool_utilization" />
            </p>
            <p className="mt-1 text-2xl font-bold text-gray-900">
              {Math.round(account.poolUtilization * 100)}%
            </p>
            <p className="text-sm text-gray-600">{formatUsd(account.mrr)} MRR</p>
          </CardContent>
        </Card>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Sub-wallets</CardTitle>
            <CardDescription>
              <FrontierHeaderWithTip label="Drawdown order" tipKey="drawdown_order" />:{' '}
              {DRAWDOWN_ORDER.join(' → ')}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {account.wallets.map((w) => (
              <div key={w.kind} className="rounded-lg border border-gray-100 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-medium text-gray-900">{w.label}</p>
                  <Badge variant="secondary">{w.kind}</Badge>
                </div>
                <p className="mt-1 text-sm text-gray-700">
                  {w.balanceCredits.toLocaleString()} /{' '}
                  {w.capacityCredits > 0 ? w.capacityCredits.toLocaleString() : '∞'} credits
                </p>
                {w.capacityCredits > 0 && (
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-gray-100">
                    <div
                      className="h-full rounded-full bg-indigo-600"
                      style={{
                        width: `${Math.min(100, (w.balanceCredits / w.capacityCredits) * 100)}%`,
                      }}
                    />
                  </div>
                )}
              </div>
            ))}

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
                Simulate drawdown
              </p>
              <div className="flex flex-wrap items-end gap-2">
                <Input
                  type="number"
                  label="Credits to draw"
                  value={drawRequest}
                  onChange={(e) => setDrawRequest(Math.max(0, Number(e.target.value) || 0))}
                />
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setDrawRequest(usdToCredits(100))}
                >
                  $100
                </Button>
              </div>
              <ol className="mt-3 space-y-1 text-sm">
                {drawResult.steps.map((s) => (
                  <li key={s.kind} className="flex justify-between gap-2">
                    <span className="capitalize text-gray-700">{s.kind.replace('_', ' ')}</span>
                    <span className="font-medium">
                      −{s.drawnCredits.toLocaleString()}
                      {s.kind !== 'overage' && s.remainingRequestCredits > 0
                        ? ` → ${s.remainingRequestCredits.toLocaleString()} left`
                        : ''}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Burn-down by surface</CardTitle>
            <CardDescription>Credits consumed MTD (illustrative)</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {burn.map((b) => (
              <div key={b.surface}>
                <div className="mb-1 flex justify-between text-sm">
                  <span className="font-medium text-gray-800">{b.surface}</span>
                  <span className="text-gray-600">{b.credits.toLocaleString()}</span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-gray-100">
                  <div
                    className="h-full rounded-full bg-amber-500/80"
                    style={{ width: `${(b.credits / maxBurn) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              <FrontierHeaderWithTip label="Auto Top-up" tipKey="auto_top_up" />
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={account.autoTopUp.enabled}
                onChange={(e) =>
                  updateAutoTopUp(account.id, { enabled: e.target.checked })
                }
              />
              Enabled
            </label>
            <Input
              type="number"
              label="Threshold (credits)"
              value={account.autoTopUp.thresholdCredits}
              onChange={(e) =>
                updateAutoTopUp(account.id, {
                  thresholdCredits: Number(e.target.value) || 0,
                })
              }
            />
            <Input
              type="number"
              label="Top-up amount (credits)"
              value={account.autoTopUp.topUpCredits}
              onChange={(e) =>
                updateAutoTopUp(account.id, {
                  topUpCredits: Number(e.target.value) || 0,
                })
              }
            />
            <Input
              type="number"
              label="Monthly limit (USD)"
              value={account.autoTopUp.monthlyLimitUsd}
              onChange={(e) =>
                updateAutoTopUp(account.id, {
                  monthlyLimitUsd: Number(e.target.value) || 0,
                })
              }
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              <FrontierHeaderWithTip label="Per-routine spend caps" tipKey="routine_cap" />
            </CardTitle>
            <CardDescription>Soft caps — bots are not stopped mid-run</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {account.routineCaps.length === 0 ? (
              <p className="text-sm text-gray-500">No routines with caps on this account.</p>
            ) : (
              account.routineCaps.map((r) => (
                <div key={r.routineId} className="rounded-lg border border-gray-100 p-3">
                  <p className="font-medium text-gray-900">{r.routineName}</p>
                  <p className="text-xs text-gray-500">
                    Spent {r.spentCredits.toLocaleString()} credits
                  </p>
                  <Input
                    type="number"
                    className="mt-2"
                    label="Cap (credits)"
                    value={r.capCredits}
                    onChange={(e) =>
                      updateRoutineCap(
                        account.id,
                        r.routineId,
                        Number(e.target.value) || 0
                      )
                    }
                  />
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

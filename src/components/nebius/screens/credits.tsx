'use client';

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
import { CAPACITY_BLOCKS, SAMPLE_ACCOUNTS } from '@/lib/nebius/data';
import { useNebiusStore } from '@/lib/nebius/store';
import { useNebiusHydrated } from '@/components/nebius/use-nebius-hydrated';
import {
  formatPct,
  formatUsd,
  HOURS_PER_MONTH,
  unifiedCommitWorkedExample,
} from '@/lib/nebius/pricing';

const WALLET = [
  {
    id: 'w-apex',
    account: 'Apex Training',
    kind: 'Prepaid unified commit',
    balance: unifiedCommitWorkedExample().prepaid,
    note: '50% of annual commit held as deferred revenue',
  },
  {
    id: 'w-cascade',
    account: 'Cascade Vision',
    kind: 'Startup credits',
    balance: 50_000,
    note: 'Illustrative remaining startup program balance',
  },
  {
    id: 'w-polar',
    account: 'Polar Inference',
    kind: 'Token Factory prepaid',
    balance: 22_000,
    note: 'Shared wallet with AI Cloud (proposed)',
  },
  {
    id: 'w-meridian',
    account: 'Meridian Labs',
    kind: 'Prepaid commit remainder',
    balance: 86_400,
    note: 'Drawn down at committed H100 rate including idle hours',
  },
] as const;

export function NebiusCreditsScreen() {
  const hydrated = useNebiusHydrated();
  const {
    burstSimHours,
    burstSimSpotShare,
    setBurstSimHours,
    setBurstSimSpotShare,
    getBurstSim,
  } = useNebiusStore();
  const sim = getBurstSim();

  if (!hydrated) {
    return <div className="p-8 text-sm text-gray-500">Loading capacity…</div>;
  }
  const idleHours = CAPACITY_BLOCKS.reduce(
    (s, b) => s + b.idleReservedGpus * HOURS_PER_MONTH,
    0
  );
  const stranded = CAPACITY_BLOCKS.reduce((s, b) => s + b.strandedGpus, 0);
  const usedSpotHours = SAMPLE_ACCOUNTS.filter((a) => a.entryMotion === 'spot').length;

  return (
    <div className="w-full max-w-full overflow-x-hidden p-4 sm:p-6 lg:p-8">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">Capacity &amp; Credits</h1>
          <p className="mt-1 text-sm text-gray-500">
            Capacity block groups, idle reserved GPU-hours, prepaid wallet, and spot absorption
          </p>
        </div>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-gray-500">
              <NebiusHeaderWithTip label="Idle reserved GPU-hours" tipKey="idle_reserved" />
            </p>
            <p className="mt-1 text-2xl font-bold">{Math.round(idleHours).toLocaleString()}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-gray-500">
              <NebiusHeaderWithTip label="Stranded GPUs" tipKey="stranded_capacity" />
            </p>
            <p className="mt-1 text-2xl font-bold">{stranded}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-gray-500">Wallet balances</p>
            <p className="mt-1 text-2xl font-bold">
              {formatUsd(WALLET.reduce((s, w) => s + w.balance, 0))}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-base">
            <NebiusHeaderWithTip
              label="Capacity block groups"
              tipKey="capacity_reservation"
            />
          </CardTitle>
          <CardDescription>Utilization, idle reserved, and unsold capacity by block</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Block</TableHead>
                <TableHead>Platform</TableHead>
                <TableHead>Region</TableHead>
                <TableHead>GPUs</TableHead>
                <TableHead>Reserved</TableHead>
                <TableHead>Utilization</TableHead>
                <TableHead>Idle reserved</TableHead>
                <TableHead>Stranded</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {CAPACITY_BLOCKS.map((b) => (
                <TableRow key={b.id}>
                  <TableCell className="font-mono text-xs">{b.id}</TableCell>
                  <TableCell>{b.platform}</TableCell>
                  <TableCell>{b.region}</TableCell>
                  <TableCell>{b.gpuCount}</TableCell>
                  <TableCell>{b.reservedGpus}</TableCell>
                  <TableCell>
                    <span
                      className={
                        b.utilization < 0.6 && b.reservedGpus > 0
                          ? 'font-semibold text-red-700'
                          : 'text-emerald-700'
                      }
                    >
                      {formatPct(b.utilization, 0)}
                    </span>
                  </TableCell>
                  <TableCell>{b.idleReservedGpus}</TableCell>
                  <TableCell>{b.strandedGpus}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <div className="mt-4 space-y-3">
            {CAPACITY_BLOCKS.map((b) => (
              <div key={`${b.id}-bar`}>
                <div className="mb-1 flex justify-between text-xs text-gray-600">
                  <span>
                    {b.platform} · {b.region}
                  </span>
                  <span>{formatPct(b.utilization, 0)}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                  <div
                    className={`h-full rounded-full ${
                      b.utilization < 0.6 ? 'bg-amber-500' : 'bg-lime-600'
                    }`}
                    style={{ width: `${Math.min(100, b.utilization * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              <NebiusHeaderWithTip label="Prepaid credit wallet" tipKey="prepayment_coverage" />
            </CardTitle>
            <CardDescription>
              Shared AI Cloud + Token Factory ledger (illustrative balances)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Account</TableHead>
                  <TableHead>Kind</TableHead>
                  <TableHead>Balance</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {WALLET.map((w) => (
                  <TableRow key={w.id}>
                    <TableCell className="font-medium">
                      {w.account}
                      <p className="text-[10px] font-normal text-gray-400">{w.note}</p>
                    </TableCell>
                    <TableCell>{w.kind}</TableCell>
                    <TableCell>{formatUsd(w.balance)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              <NebiusHeaderWithTip label="Spot absorption" tipKey="burst" />
            </CardTitle>
            <CardDescription>
              Leftover reserved hours absorb burst first; overflow splits spot vs on-demand.
              Spot-entry accounts in sample: {usedSpotHours}.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Input
              type="number"
              min={0}
              label="Burst hours this period"
              value={burstSimHours}
              onChange={(e) => setBurstSimHours(Math.max(0, Number(e.target.value) || 0))}
            />
            <Input
              type="number"
              min={0}
              max={1}
              step={0.05}
              label="Spot share of overflow (0–1)"
              value={burstSimSpotShare}
              onChange={(e) =>
                setBurstSimSpotShare(Math.min(1, Math.max(0, Number(e.target.value) || 0)))
              }
            />
            <ul className="space-y-2 text-sm">
              <li className="flex justify-between">
                <span className="text-gray-500">Leftover reserved hours</span>
                <span className="font-medium">{sim.leftoverReservedHours.toLocaleString()}</span>
              </li>
              <li className="flex justify-between">
                <span className="text-gray-500">Absorbed by reservation</span>
                <span className="font-medium">{sim.absorbedByReservation.toLocaleString()}</span>
              </li>
              <li className="flex justify-between">
                <span className="text-gray-500">Spot hours / $</span>
                <span className="font-medium">
                  {sim.spotHours.toLocaleString()} · {formatUsd(sim.spotUsd, 2)}
                </span>
              </li>
              <li className="flex justify-between">
                <span className="text-gray-500">On-demand hours / $</span>
                <span className="font-medium">
                  {sim.onDemandHours.toLocaleString()} · {formatUsd(sim.onDemandUsd, 2)}
                </span>
              </li>
              <li className="flex justify-between">
                <span className="text-gray-500">Burst total</span>
                <span className="font-bold">{formatUsd(sim.burstUsd, 2)}</span>
              </li>
            </ul>
            <div className="flex flex-wrap gap-2">
              {SAMPLE_ACCOUNTS.filter((a) => a.reservedGpus > 0).map((a) => (
                <Badge
                  key={a.id}
                  variant={a.reservationUtilization < 0.6 ? 'warning' : 'success'}
                >
                  {a.name} · {formatPct(a.reservationUtilization, 0)} util
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

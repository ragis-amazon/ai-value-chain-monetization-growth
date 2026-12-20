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
import { FrontierHeaderWithTip } from '@/components/frontier/info-tip';
import { useFrontierStore } from '@/lib/frontier/store';
import { formatUsd } from '@/lib/frontier/pricing';

export default function FrontierBillingPage() {
  const { invoices } = useFrontierStore();
  const [invoiceId, setInvoiceId] = useState(invoices[0]?.id ?? '');
  const [groupFilter, setGroupFilter] = useState<string>('all');

  const invoice = invoices.find((i) => i.id === invoiceId) ?? invoices[0]!;

  const groups = useMemo(() => {
    const set = new Set(invoice.lines.map((l) => l.billingGroup));
    return ['all', ...Array.from(set)];
  }, [invoice]);

  const lines =
    groupFilter === 'all'
      ? invoice.lines
      : invoice.lines.filter((l) => l.billingGroup === groupFilter);

  const listTotal = lines.reduce((s, l) => s + l.listAmount, 0);
  const billedTotal = lines.reduce((s, l) => s + l.billedAmount, 0);

  const appStoreInvoices = invoices.filter(
    (i) => i.channel === 'apple' || i.channel === 'google'
  );

  return (
    <div className="w-full max-w-full overflow-x-hidden p-4 sm:p-6 lg:p-8">
      <div className="mb-6 sm:mb-8">
        <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">
          Invoices &amp; Chargebacks
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Seat lines, rated usage, pool drawdowns with list-price transparency, billing groups
        </p>
      </div>

      <div className="mb-6 flex flex-wrap gap-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-gray-500" htmlFor="inv">
            Invoice
          </label>
          <select
            id="inv"
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm"
            value={invoice.id}
            onChange={(e) => {
              setInvoiceId(e.target.value);
              setGroupFilter('all');
            }}
          >
            {invoices.map((i) => (
              <option key={i.id} value={i.id}>
                {i.accountName} · {i.period} · {i.channel}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-gray-500" htmlFor="bg">
            Billing group
          </label>
          <select
            id="bg"
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm"
            value={groupFilter}
            onChange={(e) => setGroupFilter(e.target.value)}
          >
            {groups.map((g) => (
              <option key={g} value={g}>
                {g === 'all' ? 'All groups' : g}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-end gap-2">
          <Badge
            variant={
              invoice.status === 'paid'
                ? 'success'
                : invoice.status === 'open'
                  ? 'warning'
                  : 'outline'
            }
          >
            {invoice.status}
          </Badge>
          <Badge variant="secondary">{invoice.channel}</Badge>
        </div>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-gray-500">
              <FrontierHeaderWithTip label="List total" tipKey="list_transparency" />
            </p>
            <p className="mt-1 text-2xl font-bold">{formatUsd(listTotal, 2)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-gray-500">Billed total</p>
            <p className="mt-1 text-2xl font-bold">{formatUsd(billedTotal, 2)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-gray-500">Chargeback groups</p>
            <p className="mt-1 text-2xl font-bold">{groups.length - 1}</p>
          </CardContent>
        </Card>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-base">Invoice lines</CardTitle>
          <CardDescription>
            Pool drawdowns show list amounts even when billed via commit discount
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Description</TableHead>
                <TableHead>Billing group</TableHead>
                <TableHead>Source</TableHead>
                <TableHead>Qty</TableHead>
                <TableHead>List</TableHead>
                <TableHead>Billed</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {lines.map((l) => (
                <TableRow key={l.id}>
                  <TableCell className="max-w-xs font-medium">{l.description}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{l.billingGroup}</Badge>
                  </TableCell>
                  <TableCell className="text-xs capitalize text-gray-600">
                    {l.source.replace('_', ' ')}
                  </TableCell>
                  <TableCell>
                    {l.quantity} {l.unit}
                  </TableCell>
                  <TableCell>{formatUsd(l.listAmount, 2)}</TableCell>
                  <TableCell className="font-medium">
                    {formatUsd(l.billedAmount, 2)}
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
            <FrontierHeaderWithTip
              label="App-store reconciliation"
              tipKey="app_store_recon"
            />
          </CardTitle>
          <CardDescription>
            Apple / Google seat receipts vs internal ledger and store fees
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {appStoreInvoices.length === 0 ? (
            <p className="text-sm text-gray-500">No app-store invoices in sample.</p>
          ) : (
            appStoreInvoices.map((inv) => {
              const seats = inv.lines.filter((l) => l.source === 'app_store' && l.billedAmount > 0);
              const fees = inv.lines.filter((l) => l.billedAmount < 0);
              const seatSum = seats.reduce((s, l) => s + l.billedAmount, 0);
              const feeSum = fees.reduce((s, l) => s + l.billedAmount, 0);
              return (
                <div
                  key={inv.id}
                  className="rounded-lg border border-gray-100 p-4 text-sm"
                >
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-gray-900">{inv.accountName}</span>
                    <Badge variant="secondary">{inv.channel}</Badge>
                    <span className="text-gray-500">{inv.period}</span>
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    <p>
                      Gross seats:{' '}
                      <span className="font-medium">{formatUsd(seatSum, 2)}</span>
                    </p>
                    <p>
                      Store fees:{' '}
                      <span className="font-medium text-red-700">{formatUsd(feeSum, 2)}</span>
                    </p>
                    <p>
                      Net recognized:{' '}
                      <span className="font-medium">{formatUsd(seatSum + feeSum, 2)}</span>
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>
    </div>
  );
}

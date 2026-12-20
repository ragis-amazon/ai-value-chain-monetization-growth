'use client';

import { useState } from 'react';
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
import { SAMPLE_INVOICES } from '@/lib/nebius/data';
import { formatUsd } from '@/lib/nebius/pricing';
import type { InvoiceSection } from '@/lib/nebius/types';

function sectionLabel(section: InvoiceSection): string {
  return section === 'token_factory' ? 'Token Factory' : 'AI Cloud';
}

export function NebiusBillingScreen() {
  const invoices = SAMPLE_INVOICES;
  const [invoiceId, setInvoiceId] = useState(invoices[0]?.id ?? '');
  const invoice = invoices.find((i) => i.id === invoiceId) ?? invoices[0];

  if (!invoice) {
    return <div className="p-8 text-sm text-gray-500">No invoices for Nebius.</div>;
  }

  const total = invoice.lines.reduce((s, l) => s + l.amount, 0);
  const cogsTotal = invoice.lines.reduce((s, l) => s + l.cogsSnapshot, 0);
  const cloud = invoice.lines.filter((l) => l.section === 'ai_cloud');
  const tf = invoice.lines.filter((l) => l.section === 'token_factory');

  return (
    <div className="w-full max-w-full overflow-x-hidden p-4 sm:p-6 lg:p-8">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">
            Invoices, Payments &amp; Revenue
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Unified invoice across AI Cloud and Token Factory — line-level event IDs
          </p>
        </div>
      </div>

      <div className="mb-6 flex flex-wrap gap-3">
        <select
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm"
          value={invoice.id}
          onChange={(e) => setInvoiceId(e.target.value)}
          aria-label="Invoice"
        >
          {invoices.map((i) => (
            <option key={i.id} value={i.id}>
              {i.accountName} · {i.period}
            </option>
          ))}
        </select>
        <Badge
          variant={
            invoice.status === 'paid' ? 'success' : invoice.status === 'open' ? 'warning' : 'outline'
          }
        >
          {invoice.status}
        </Badge>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-gray-500">Invoice total</p>
            <p className="mt-1 text-2xl font-bold">{formatUsd(total, 2)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-gray-500">COGS snapshot</p>
            <p className="mt-1 text-2xl font-bold">{formatUsd(cogsTotal, 2)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-gray-500">
              <NebiusHeaderWithTip label="Contract version" tipKey="billing_traceability" />
            </p>
            <p className="mt-1 text-lg font-bold">{invoice.lines[0]?.contractVersion ?? '—'}</p>
          </CardContent>
        </Card>
      </div>

      {(
        [
          ['ai_cloud', cloud, 'AI Cloud lines'] as const,
          ['token_factory', tf, 'Token Factory lines'] as const,
        ] as const
      ).map(([section, lines, title]) =>
        lines.length === 0 ? null : (
          <Card key={section} className="mb-6">
            <CardHeader>
              <CardTitle className="text-base">{title}</CardTitle>
              <CardDescription>
                {invoice.accountName} · {sectionLabel(section)} · event IDs on each line
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Description</TableHead>
                    <TableHead>Source</TableHead>
                    <TableHead>Qty</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>COGS</TableHead>
                    <TableHead>Events</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {lines.map((l) => (
                    <TableRow key={l.id}>
                      <TableCell className="font-medium">{l.description}</TableCell>
                      <TableCell className="capitalize">{l.source.replace('_', ' ')}</TableCell>
                      <TableCell>
                        {l.quantity.toLocaleString()} {l.unit}
                      </TableCell>
                      <TableCell>{formatUsd(l.amount, 2)}</TableCell>
                      <TableCell>{formatUsd(l.cogsSnapshot, 2)}</TableCell>
                      <TableCell className="font-mono text-[11px] text-gray-500">
                        {l.eventIds.length ? l.eventIds.join(', ') : '—'}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )
      )}
    </div>
  );
}

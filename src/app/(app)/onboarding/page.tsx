'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useStore } from '@/lib/store';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { HeaderWithTip } from '@/components/info-tip';
import { formatCurrency } from '@/lib/data';
import {
  ONBOARDING_TRACKS,
  INFERENCE_PRICING_TEMPLATES,
  parsePriceListCsv,
  suggestPriceListMapping,
  priceRowsToCatalog,
  parseCustomerCsv,
  SAMPLE_CUSTOMER_IMPORT_CSV,
  sampleInferencePriceListCsv,
  compareShadowInvoices,
  computeTrackProgress,
  computeOnboardingReadiness,
  formatTimeToFirstInvoice,
  validateMeterEvent,
  SAMPLE_SHADOW_LEGACY,
  SAMPLE_SHADOW_PLATFORM,
  SAMPLE_SHADOW_PLATFORM_DRIFT,
  type PriceListCsvField,
  type ParsedPriceRow,
  type ParsedCustomerRow,
} from '@/lib/onboarding';
import type { Contract, Customer, OnboardingTrackId } from '@/lib/types';
import {
  CheckCircle2,
  Circle,
  Upload,
  FileSpreadsheet,
  Users,
  ShoppingCart,
  Radio,
  ListTodo,
  Clock,
  Target,
  ExternalLink,
} from 'lucide-react';

const TRACK_ICONS: Record<OnboardingTrackId, typeof Target> = {
  pricing: FileSpreadsheet,
  customers: Users,
  sales: ShoppingCart,
  new_customers: Target,
  metering: Radio,
};

const CONNECTORS = [
  { id: 'csv', name: 'CSV upload', status: 'ready' as const },
  { id: 'stripe', name: 'Stripe', status: 'mock' as const },
  { id: 'salesforce', name: 'Salesforce', status: 'mock' as const },
  { id: 'hubspot', name: 'HubSpot', status: 'mock' as const },
];

const METER_SOURCES = [
  { id: 'sdk', name: 'SDK snippet', detail: 'npm install @monetize/meter — emit with transaction_id' },
  { id: 'api', name: 'API / webhook', detail: 'POST /v1/events — 200 means accepted for ingest' },
  { id: 's3', name: 'S3 / warehouse', detail: 'Batch files mapped nightly; backfill ≤ 34 days' },
  { id: 'otel', name: 'OpenTelemetry', detail: 'Span attributes → meter dimensions' },
];

export default function OnboardingPage() {
  const {
    onboardingProgress,
    toggleOnboardingItem,
    resetOnboardingProgress,
    applyImportedPrices,
    applyImportedCustomers,
    approvalThresholds,
    prices,
  } = useStore();

  const [activeTrack, setActiveTrack] = useState<OnboardingTrackId>('pricing');
  const [selectedTemplateId, setSelectedTemplateId] = useState(INFERENCE_PRICING_TEMPLATES[0].id);
  const [priceCsv, setPriceCsv] = useState(sampleInferencePriceListCsv('tpl-gpu-dedicated'));
  const [priceMapping, setPriceMapping] = useState(() =>
    suggestPriceListMapping(priceCsv.split('\n')[0]?.split(',') ?? [])
  );
  const [customerCsv, setCustomerCsv] = useState(SAMPLE_CUSTOMER_IMPORT_CSV);
  const [shadowMode, setShadowMode] = useState<'match' | 'drift'>('match');
  const [testEventJson, setTestEventJson] = useState(
    JSON.stringify(
      {
        transaction_id: 'txn_demo_001',
        event_type: 'gpu_usage',
        customer_id: 'cust-3',
        timestamp: '2026-12-13T12:00:00Z',
        properties: { gpu: 'H100', minutes: 15 },
      },
      null,
      2
    )
  );
  const [liveEvents, setLiveEvents] = useState<
    { id: string; at: string; event_type: string; note: string }[]
  >([
    {
      id: 'txn_live_1',
      at: '2026-12-13T11:58:00Z',
      event_type: 'gpu_usage',
      note: 'Accepted — rated',
    },
    {
      id: 'txn_live_1',
      at: '2026-12-13T11:58:01Z',
      event_type: 'gpu_usage',
      note: 'Dedupe hit (same transaction_id)',
    },
  ]);
  const [sandboxDiscount, setSandboxDiscount] = useState(12);
  const [invitedReps, setInvitedReps] = useState<string[]>(['alex@yourco.com']);
  const [repEmail, setRepEmail] = useState('');

  const readiness = useMemo(
    () => computeOnboardingReadiness(onboardingProgress),
    [onboardingProgress]
  );

  const priceParse = useMemo(() => {
    try {
      return parsePriceListCsv(priceCsv, priceMapping);
    } catch {
      return { headers: [] as string[], rows: [] as ParsedPriceRow[], errors: [{ row: 0, message: 'Parse failed' }] };
    }
  }, [priceCsv, priceMapping]);

  const customerParse = useMemo(() => {
    try {
      return parseCustomerCsv(customerCsv);
    } catch {
      return {
        headers: [] as string[],
        rows: [] as ParsedCustomerRow[],
        errors: [{ row: 0, message: 'Parse failed' }],
      };
    }
  }, [customerCsv]);

  const shadow = useMemo(
    () =>
      compareShadowInvoices(
        SAMPLE_SHADOW_LEGACY,
        shadowMode === 'match' ? SAMPLE_SHADOW_PLATFORM : SAMPLE_SHADOW_PLATFORM_DRIFT
      ),
    [shadowMode]
  );

  const meterValidation = useMemo(() => {
    try {
      const parsed = JSON.parse(testEventJson) as Parameters<typeof validateMeterEvent>[0];
      return validateMeterEvent(parsed, ['gpu', 'minutes']);
    } catch {
      return { ok: false, errors: ['Invalid JSON'] };
    }
  }, [testEventJson]);

  const managerMax =
    approvalThresholds.find((t) => t.tier === 'manager')?.maxDiscount ?? 20;

  const loadTemplate = (id: string) => {
    setSelectedTemplateId(id);
    const csv = sampleInferencePriceListCsv(id);
    setPriceCsv(csv);
    const headers = csv.split('\n')[0]?.split(',') ?? [];
    setPriceMapping(suggestPriceListMapping(headers));
  };

  const onPriceFile = async (file: File | null) => {
    if (!file) return;
    const text = await file.text();
    setPriceCsv(text);
    const headers = text.split(/\r?\n/)[0]?.split(',') ?? [];
    setPriceMapping(suggestPriceListMapping(headers));
  };

  const onCustomerFile = async (file: File | null) => {
    if (!file) return;
    setCustomerCsv(await file.text());
  };

  const applyPriceImport = () => {
    if (priceParse.errors.length > 0 || priceParse.rows.length === 0) return;
    applyImportedPrices(priceRowsToCatalog(priceParse.rows));
    toggleOnboardingItem('pricing', 'pricing-preview');
    if (!onboardingProgress.pricing.completedItemIds.includes('pricing-validate')) {
      toggleOnboardingItem('pricing', 'pricing-validate');
    }
  };

  const applyCustomerImport = () => {
    // Only rows without duplicate errors in their row number for successful rows
    const customers: Customer[] = customerParse.rows.map((r) => ({
      id: r.customerId,
      name: r.name,
      email: r.email,
      segment: r.segment,
      planId: r.planId,
      addOnIds: [],
      contractId: r.commitAmount > 0 ? `contract-${r.customerId}` : undefined,
      creditBalance: r.segment === 'self_serve' ? 100 : 0,
      createdAt: r.contractStart,
      currency: 'USD',
    }));
    const contracts: Contract[] = customerParse.rows
      .filter((r) => r.commitAmount > 0)
      .map((r) => ({
        id: `contract-${r.customerId}`,
        customerId: r.customerId,
        quoteId: `import-quote-${r.customerId}`,
        status: 'active' as const,
        commitAmount: r.commitAmount,
        commitUsed: 0,
        commitTermMonths: 12,
        startDate: r.contractStart,
        endDate: r.contractEnd,
        discountPercent: r.discountPercent,
        priceOverrides: [],
        entitlements: [],
      }));
    applyImportedCustomers(customers, contracts);
    if (!onboardingProgress.customers.completedItemIds.includes('cust-import')) {
      toggleOnboardingItem('customers', 'cust-import');
    }
    if (!onboardingProgress.customers.completedItemIds.includes('cust-map')) {
      toggleOnboardingItem('customers', 'cust-map');
    }
  };

  const pushLiveEvent = () => {
    if (!meterValidation.ok) return;
    try {
      const parsed = JSON.parse(testEventJson) as {
        transaction_id: string;
        event_type: string;
      };
      const dup = liveEvents.some((e) => e.id === parsed.transaction_id);
      setLiveEvents((prev) => [
        {
          id: parsed.transaction_id,
          at: '2026-12-13T12:05:00Z',
          event_type: parsed.event_type,
          note: dup ? 'Dedupe hit (same transaction_id)' : 'Accepted — rated',
        },
        ...prev,
      ]);
      if (!onboardingProgress.metering.completedItemIds.includes('meter-test')) {
        toggleOnboardingItem('metering', 'meter-test');
      }
    } catch {
      /* ignore */
    }
  };

  const downloadSelectedTemplate = () => {
    const csv = sampleInferencePriceListCsv(selectedTemplateId);
    const tpl =
      INFERENCE_PRICING_TEMPLATES.find((t) => t.id === selectedTemplateId) ??
      INFERENCE_PRICING_TEMPLATES[0];
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${tpl.id.replace(/^tpl-/, 'price-list-')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const timeToFirstLabel = formatTimeToFirstInvoice(readiness);

  return (
    <div className="p-8 max-w-6xl pb-36">
      <div className="mb-8">
        <div className="flex flex-wrap items-center gap-3 mb-2">
          <h1 className="text-2xl font-bold text-gray-900">Client onboarding</h1>
        </div>
        <p className="text-gray-500 max-w-3xl">
          Guided setup for an inference provider adopting this platform — progressive tracks,
          templates, CSV import with mapping/validation, shadow billing before cutover, and
          time-to-first-invoice as the north-star metric.
        </p>
      </div>

      {/* Readiness dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">
              <HeaderWithTip label="Readiness score" tipKey="onboarding_readiness" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-indigo-600">{readiness.score}%</p>
            <p className="text-xs text-gray-500 mt-1">
              {readiness.tracksComplete}/{ONBOARDING_TRACKS.length} tracks complete
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">
              <HeaderWithTip label="Time to first invoice" tipKey="time_to_first_invoice" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm font-semibold text-gray-900 flex items-start gap-2 leading-snug">
              <Clock className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
              <span>{timeToFirstLabel}</span>
            </p>
            <p className="text-xs text-gray-500 mt-2">Assumes ~4 focused hours per working day</p>
          </CardContent>
        </Card>
        <Card className="md:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">
              <HeaderWithTip label="Remaining steps" tipKey="onboarding_blockers" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            {readiness.blockers.length === 0 ? (
              <p className="text-sm text-green-700 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" /> No critical-path steps remaining
              </p>
            ) : (
              <ul className="space-y-1">
                {readiness.blockers.slice(0, 4).map((b) => (
                  <li key={b.itemId} className="text-sm text-gray-700 flex items-start gap-2">
                    <ListTodo className="w-4 h-4 mt-0.5 shrink-0 text-gray-400" />
                    <button
                      type="button"
                      className="text-left underline-offset-2 hover:underline"
                      onClick={() => setActiveTrack(b.trackId)}
                    >
                      {b.label}
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <Button
              variant="outline"
              size="sm"
              className="mt-3"
              onClick={() => resetOnboardingProgress()}
            >
              Reset checklist
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Track selector */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
        {ONBOARDING_TRACKS.map((track) => {
          const Icon = TRACK_ICONS[track.id];
          const progress = computeTrackProgress(
            track,
            onboardingProgress[track.id]?.completedItemIds ?? []
          );
          const active = activeTrack === track.id;
          return (
            <button
              key={track.id}
              type="button"
              onClick={() => setActiveTrack(track.id)}
              className={`flex min-w-[140px] flex-col rounded-lg border px-3 py-2 text-left transition-colors ${
                active
                  ? 'border-indigo-600 bg-indigo-50'
                  : 'border-gray-200 bg-white hover:border-gray-300'
              }`}
            >
              <span className="flex items-center gap-2 text-sm font-semibold text-gray-900">
                <Icon className="w-4 h-4 text-indigo-600" />
                {track.name}
              </span>
              <span className="text-xs text-gray-500 mt-1">
                {progress.percent}% · ~{track.estimatedMinutes}m
              </span>
            </button>
          );
        })}
      </div>

      {ONBOARDING_TRACKS.map((track) => {
        if (track.id !== activeTrack) return null;
        const completed = new Set(onboardingProgress[track.id]?.completedItemIds ?? []);
        const progress = computeTrackProgress(track, [...completed]);

        return (
          <div key={track.id} className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>
                  <HeaderWithTip
                    label={track.name}
                    tipKey={
                      track.id === 'pricing'
                        ? 'onboarding_track_pricing'
                        : track.id === 'customers'
                          ? 'onboarding_track_customers'
                          : track.id === 'sales'
                            ? 'onboarding_track_sales'
                            : track.id === 'new_customers'
                              ? 'onboarding_track_new_customers'
                              : 'onboarding_track_metering'
                    }
                  />
                </CardTitle>
                <CardDescription>{track.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="mb-4 h-2 rounded-full bg-gray-100 overflow-hidden">
                  <div
                    className="h-full bg-indigo-600 transition-all"
                    style={{ width: `${progress.percent}%` }}
                  />
                </div>
                <ul className="space-y-2">
                  {track.items.map((item) => {
                    const done = completed.has(item.id);
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => toggleOnboardingItem(track.id, item.id)}
                          className="flex w-full items-start gap-3 rounded-md px-2 py-2 text-left hover:bg-gray-50"
                        >
                          {done ? (
                            <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
                          ) : (
                            <Circle className="w-5 h-5 text-gray-300 shrink-0 mt-0.5" />
                          )}
                          <span className="flex-1">
                            <span
                              className={`text-sm font-medium ${done ? 'text-gray-500 line-through' : 'text-gray-900'}`}
                            >
                              {item.label}
                            </span>
                            <span className="block text-xs text-gray-500">
                              ~{item.estimatedMinutes} min
                            </span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </CardContent>
            </Card>

            {track.id === 'pricing' && (
              <>
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">
                      <HeaderWithTip
                        label="Inference pricing templates"
                        tipKey="inference_pricing_template"
                      />
                    </CardTitle>
                    <CardDescription>
                      Starter catalogs for common inference business models — not cross-industry
                      verticals.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="grid gap-3 sm:grid-cols-3">
                    {INFERENCE_PRICING_TEMPLATES.map((tpl) => (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => {
                          loadTemplate(tpl.id);
                          if (!completed.has('pricing-template')) {
                            toggleOnboardingItem('pricing', 'pricing-template');
                          }
                        }}
                        className={`rounded-lg border p-3 text-left ${
                          selectedTemplateId === tpl.id
                            ? 'border-indigo-600 bg-indigo-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <p className="font-semibold text-sm text-gray-900">{tpl.name}</p>
                        <p className="text-xs text-gray-500 mt-1">{tpl.description}</p>
                        <p className="text-xs text-indigo-700 mt-2">{tpl.businessModel}</p>
                      </button>
                    ))}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">
                      <HeaderWithTip label="Price list CSV" tipKey="price_list_csv_import" />
                    </CardTitle>
                    <CardDescription>
                      Load the bundled sample, pick a template, or upload your own file. Column
                      mapping and validation run inline.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex flex-wrap gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          loadTemplate(selectedTemplateId);
                          if (!completed.has('pricing-import')) {
                            toggleOnboardingItem('pricing', 'pricing-import');
                          }
                        }}
                      >
                        Load template CSV
                      </Button>
                      <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                        <Upload className="w-4 h-4" />
                        <span>Upload CSV</span>
                        <input
                          type="file"
                          accept=".csv,text/csv"
                          className="hidden"
                          onChange={(e) => {
                            void onPriceFile(e.target.files?.[0] ?? null);
                            if (!completed.has('pricing-import')) {
                              toggleOnboardingItem('pricing', 'pricing-import');
                            }
                          }}
                        />
                      </label>
                      <button
                        type="button"
                        className="text-sm text-indigo-600 underline underline-offset-2"
                        onClick={downloadSelectedTemplate}
                      >
                        Download sample
                      </button>
                    </div>
                    <textarea
                      className="w-full h-36 font-mono text-xs border rounded-md p-3"
                      value={priceCsv}
                      onChange={(e) => {
                        setPriceCsv(e.target.value);
                        const headers = e.target.value.split(/\r?\n/)[0]?.split(',') ?? [];
                        setPriceMapping(suggestPriceListMapping(headers));
                      }}
                    />
                    <div>
                      <p className="text-sm font-medium text-gray-900 mb-2">
                        <HeaderWithTip label="Column mapping" tipKey="csv_column_mapping" />
                      </p>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                        {(Object.keys(priceMapping) as PriceListCsvField[]).map((field) => (
                          <label key={field} className="text-xs text-gray-600">
                            {field}
                            <Input
                              className="mt-1 h-8 text-xs"
                              value={priceMapping[field] ?? ''}
                              onChange={(e) => {
                                setPriceMapping((m) => ({
                                  ...m,
                                  [field]: e.target.value || null,
                                }));
                                if (!completed.has('pricing-map')) {
                                  toggleOnboardingItem('pricing', 'pricing-map');
                                }
                              }}
                            />
                          </label>
                        ))}
                      </div>
                    </div>
                    {priceParse.errors.length > 0 && (
                      <div className="rounded-md border border-amber-200 bg-amber-50 p-3">
                        <p className="text-sm font-medium text-amber-900 mb-1">
                          <HeaderWithTip label="Validation errors" tipKey="csv_validation_errors" />
                        </p>
                        <ul className="text-xs text-amber-800 space-y-0.5 max-h-32 overflow-auto">
                          {priceParse.errors.map((err, i) => (
                            <li key={i}>
                              Row {err.row}
                              {err.field ? ` · ${err.field}` : ''}: {err.message}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    <div>
                      <p className="text-sm font-medium text-gray-900 mb-2">
                        <HeaderWithTip label="Price book preview" tipKey="price_book_preview" />
                      </p>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>
                              <HeaderWithTip label="SKU" tipKey="import_sku" />
                            </TableHead>
                            <TableHead>Name</TableHead>
                            <TableHead>
                              <HeaderWithTip label="Meter" tipKey="import_meter" />
                            </TableHead>
                            <TableHead>
                              <HeaderWithTip label="Unit amount" tipKey="import_unit_amount" />
                            </TableHead>
                            <TableHead>
                              <HeaderWithTip label="COGS" tipKey="import_cogs" />
                            </TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {priceParse.rows.slice(0, 8).map((r) => (
                            <TableRow key={r.sku}>
                              <TableCell className="font-mono text-xs">{r.sku}</TableCell>
                              <TableCell>{r.name}</TableCell>
                              <TableCell className="font-mono text-xs">{r.meterId}</TableCell>
                              <TableCell>{r.unitAmount}</TableCell>
                              <TableCell>{r.cogsPerUnit ?? '—'}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                      <Button
                        className="mt-3"
                        disabled={priceParse.errors.length > 0 || priceParse.rows.length === 0}
                        onClick={applyPriceImport}
                      >
                        Apply to live price book ({priceParse.rows.length} SKUs)
                      </Button>
                      <p className="text-xs text-gray-500 mt-2">
                        Catalog currently has {prices.length} prices after prior imports.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </>
            )}

            {track.id === 'customers' && (
              <>
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">
                      <HeaderWithTip label="Import source" tipKey="customer_import_source" />
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-wrap gap-2">
                    {CONNECTORS.map((c) => (
                      <Badge key={c.id} variant={c.status === 'ready' ? 'default' : 'outline'}>
                        {c.name}
                        {c.status === 'mock' ? ' (mock)' : ''}
                      </Badge>
                    ))}
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">
                      <HeaderWithTip label="Customers & contracts CSV" tipKey="customer_contract_csv" />
                    </CardTitle>
                    <CardDescription>
                      Field mapping, dedupe on customer_id/email, and commit/discount term mapping.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex flex-wrap gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCustomerCsv(SAMPLE_CUSTOMER_IMPORT_CSV)}
                      >
                        Load sample (includes intentional duplicate)
                      </Button>
                      <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                        <Upload className="w-4 h-4" />
                        Upload CSV
                        <input
                          type="file"
                          accept=".csv,text/csv"
                          className="hidden"
                          onChange={(e) => void onCustomerFile(e.target.files?.[0] ?? null)}
                        />
                      </label>
                      <a
                        href="/samples/customers-import.csv"
                        className="text-sm text-indigo-600 underline underline-offset-2"
                        download
                      >
                        Download clean sample
                      </a>
                    </div>
                    <textarea
                      className="w-full h-32 font-mono text-xs border rounded-md p-3"
                      value={customerCsv}
                      onChange={(e) => setCustomerCsv(e.target.value)}
                    />
                    {customerParse.errors.length > 0 && (
                      <div className="rounded-md border border-amber-200 bg-amber-50 p-3">
                        <p className="text-sm font-medium text-amber-900 mb-1">
                          <HeaderWithTip label="Dedupe & validation" tipKey="customer_dedupe" />
                        </p>
                        <ul className="text-xs text-amber-800 space-y-0.5">
                          {customerParse.errors.map((err, i) => (
                            <li key={i}>
                              Row {err.row}
                              {err.field ? ` · ${err.field}` : ''}: {err.message}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Customer</TableHead>
                          <TableHead>
                            <HeaderWithTip label="Commit" tipKey="import_commit_amount" />
                          </TableHead>
                          <TableHead>
                            <HeaderWithTip label="Discount %" tipKey="import_discount_percent" />
                          </TableHead>
                          <TableHead>Term</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {customerParse.rows.map((r) => (
                          <TableRow key={r.customerId}>
                            <TableCell>
                              <div className="font-medium">{r.name}</div>
                              <div className="text-xs text-gray-500">{r.email}</div>
                            </TableCell>
                            <TableCell>{formatCurrency(r.commitAmount)}</TableCell>
                            <TableCell>{r.discountPercent}%</TableCell>
                            <TableCell className="text-xs">
                              {r.contractStart} → {r.contractEnd}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                    <Button
                      disabled={customerParse.rows.length === 0}
                      onClick={() => {
                        applyCustomerImport();
                        if (!completed.has('cust-contracts')) {
                          toggleOnboardingItem('customers', 'cust-contracts');
                        }
                      }}
                    >
                      Import {customerParse.rows.length} customers
                    </Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">
                      <HeaderWithTip label="Shadow billing" tipKey="shadow_billing" />
                    </CardTitle>
                    <CardDescription>
                      Parallel-run legacy vs platform invoice. Cutover when absolute variance &lt;
                      1% (Stripe / Metronome guidance).
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant={shadowMode === 'match' ? 'default' : 'outline'}
                        onClick={() => setShadowMode('match')}
                      >
                        Matched period
                      </Button>
                      <Button
                        size="sm"
                        variant={shadowMode === 'drift' ? 'default' : 'outline'}
                        onClick={() => setShadowMode('drift')}
                      >
                        Inject token drift
                      </Button>
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="rounded-lg border p-3">
                        <p className="text-sm font-semibold mb-2">Legacy invoice</p>
                        {SAMPLE_SHADOW_LEGACY.lines.map((l) => (
                          <div key={l.description} className="flex justify-between text-xs py-1">
                            <span>{l.description}</span>
                            <span>{formatCurrency(l.total)}</span>
                          </div>
                        ))}
                        <div className="flex justify-between text-sm font-bold border-t mt-2 pt-2">
                          <span>Total</span>
                          <span>{formatCurrency(SAMPLE_SHADOW_LEGACY.total)}</span>
                        </div>
                      </div>
                      <div className="rounded-lg border p-3">
                        <p className="text-sm font-semibold mb-2">Platform invoice</p>
                        {(shadowMode === 'match'
                          ? SAMPLE_SHADOW_PLATFORM
                          : SAMPLE_SHADOW_PLATFORM_DRIFT
                        ).lines.map((l) => (
                          <div key={l.description} className="flex justify-between text-xs py-1">
                            <span>{l.description}</span>
                            <span>{formatCurrency(l.total)}</span>
                          </div>
                        ))}
                        <div className="flex justify-between text-sm font-bold border-t mt-2 pt-2">
                          <span>Total</span>
                          <span>
                            {formatCurrency(
                              shadowMode === 'match'
                                ? SAMPLE_SHADOW_PLATFORM.total
                                : SAMPLE_SHADOW_PLATFORM_DRIFT.total
                            )}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div
                      className={`rounded-md p-3 text-sm ${
                        shadow.withinThreshold
                          ? 'bg-green-50 text-green-800 border border-green-200'
                          : 'bg-amber-50 text-amber-900 border border-amber-200'
                      }`}
                    >
                      Variance {shadow.variancePct.toFixed(2)}% (
                      {formatCurrency(shadow.varianceAbs)}) —{' '}
                      {shadow.withinThreshold
                        ? 'within 1% threshold; cutover ready'
                        : 'above threshold; investigate line flags'}
                      {shadow.lineFlags.length > 0 && (
                        <ul className="mt-2 text-xs space-y-1">
                          {shadow.lineFlags.map((f) => (
                            <li key={f.description}>
                              {f.description}: {f.deltaPct.toFixed(2)}%
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                    <Button
                      disabled={!shadow.withinThreshold}
                      onClick={() => {
                        if (!completed.has('cust-shadow')) {
                          toggleOnboardingItem('customers', 'cust-shadow');
                        }
                        if (!completed.has('cust-cutover')) {
                          toggleOnboardingItem('customers', 'cust-cutover');
                        }
                      }}
                    >
                      Approve cutover
                    </Button>
                  </CardContent>
                </Card>
              </>
            )}

            {track.id === 'sales' && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">
                    <HeaderWithTip label="Sales readiness" tipKey="sales_onboarding" />
                  </CardTitle>
                  <CardDescription>
                    Roles and discount limits tie to Pricing &amp; Margin Manager approval
                    thresholds (manager max {managerMax}%).
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex gap-2">
                    <Input
                      placeholder="rep@yourco.com"
                      value={repEmail}
                      onChange={(e) => setRepEmail(e.target.value)}
                    />
                    <Button
                      onClick={() => {
                        if (!repEmail.includes('@')) return;
                        setInvitedReps((r) => [...r, repEmail]);
                        setRepEmail('');
                        if (!completed.has('sales-invite')) {
                          toggleOnboardingItem('sales', 'sales-invite');
                        }
                      }}
                    >
                      Invite
                    </Button>
                  </div>
                  <ul className="text-sm space-y-1">
                    {invitedReps.map((email) => (
                      <li key={email} className="flex justify-between border-b py-2">
                        <span>{email}</span>
                        <span className="text-xs text-gray-500">
                          Rep · up to{' '}
                          {approvalThresholds.find((t) => t.tier === 'rep')?.maxDiscount ?? 10}%
                          discount
                        </span>
                      </li>
                    ))}
                  </ul>
                  <div className="rounded-lg border p-3 bg-gray-50">
                    <p className="text-sm font-semibold mb-1">
                      <HeaderWithTip label="Quote playbook" tipKey="quote_playbook" />
                    </p>
                    <p className="text-xs text-gray-600">
                      Stack order: List → Plan → Promo → Bundle → Add-on → Contract/Commit → Batch.
                      Escalate when blended discount exceeds role max or margin floor is breached.
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      className="mt-2"
                      onClick={() => {
                        if (!completed.has('sales-playbook')) {
                          toggleOnboardingItem('sales', 'sales-playbook');
                        }
                        if (!completed.has('sales-roles')) {
                          toggleOnboardingItem('sales', 'sales-roles');
                        }
                      }}
                    >
                      Mark playbook reviewed
                    </Button>
                  </div>
                  <div className="rounded-lg border p-3">
                    <p className="text-sm font-semibold mb-2">
                      <HeaderWithTip label="Sandbox quote exercise" tipKey="sandbox_quote_exercise" />
                    </p>
                    <label className="text-xs text-gray-600">
                      Proposed discount %
                      <Input
                        type="number"
                        className="mt-1 w-32"
                        value={sandboxDiscount}
                        onChange={(e) => setSandboxDiscount(Number(e.target.value))}
                      />
                    </label>
                    <p className="text-sm mt-2">
                      {sandboxDiscount > managerMax ? (
                        <span className="text-amber-700">
                          Requires deal-desk — exceeds manager max ({managerMax}%)
                        </span>
                      ) : (
                        <span className="text-green-700">Within manager authority</span>
                      )}
                    </p>
                    <Button
                      className="mt-2"
                      size="sm"
                      onClick={() => {
                        if (!completed.has('sales-sandbox')) {
                          toggleOnboardingItem('sales', 'sales-sandbox');
                        }
                      }}
                    >
                      Complete sandbox exercise
                    </Button>
                    <Link
                      href="/quotes"
                      className="ml-3 text-sm text-indigo-600 underline underline-offset-2"
                    >
                      Open Quotes <ExternalLink className="inline w-3 h-3" />
                    </Link>
                  </div>
                </CardContent>
              </Card>
            )}

            {track.id === 'new_customers' && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">
                    <HeaderWithTip label="Self-serve → first invoice" tipKey="self_serve_first_invoice" />
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="rounded-lg border border-dashed p-4 bg-gradient-to-br from-indigo-50 to-white">
                    <p className="text-xs uppercase tracking-wide text-indigo-600 font-semibold mb-2">
                      Hosted pricing page preview
                    </p>
                    <h3 className="text-lg font-bold text-gray-900">Inference pricing</h3>
                    <div className="grid sm:grid-cols-3 gap-3 mt-3">
                      {['PAYG', 'Pro', 'Enterprise'].map((plan) => (
                        <div key={plan} className="rounded-md bg-white border p-3">
                          <p className="font-semibold">{plan}</p>
                          <p className="text-xs text-gray-500 mt-1">
                            {plan === 'PAYG' && 'Usage only · free $5 credits'}
                            {plan === 'Pro' && '$99/mo · priority support'}
                            {plan === 'Enterprise' && 'Custom commit · reserved GPUs'}
                          </p>
                        </div>
                      ))}
                    </div>
                    <Button
                      size="sm"
                      className="mt-3"
                      variant="outline"
                      onClick={() => {
                        if (!completed.has('new-pricing-page')) {
                          toggleOnboardingItem('new_customers', 'new-pricing-page');
                        }
                      }}
                    >
                      Mark pricing page ready
                    </Button>
                  </div>
                  <ol className="list-decimal list-inside text-sm text-gray-700 space-y-2">
                    <li>Plan picker (PAYG / Pro / Enterprise)</li>
                    <li>Payment method placeholder (Stripe Elements mock)</li>
                    <li>
                      <HeaderWithTip label="Free credits grant" tipKey="free_credit_grant" /> — $5–$25
                    </li>
                    <li>
                      <HeaderWithTip label="Usage alerts" tipKey="usage_alert_thresholds" /> at 50 /
                      80 / 100%
                    </li>
                    <li>First invoice after billing period close (+ grace)</li>
                  </ol>
                  <Button
                    onClick={() => {
                      ['new-signup', 'new-credits', 'new-first-invoice'].forEach((id) => {
                        if (!completed.has(id)) toggleOnboardingItem('new_customers', id);
                      });
                    }}
                  >
                    Dry-run signup → first invoice
                  </Button>
                </CardContent>
              </Card>
            )}

            {track.id === 'metering' && (
              <>
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">
                      <HeaderWithTip label="Usage sources" tipKey="metering_sources" />
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="grid sm:grid-cols-2 gap-3">
                    {METER_SOURCES.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        className="rounded-lg border p-3 text-left hover:border-indigo-400"
                        onClick={() => {
                          if (!completed.has('meter-connect')) {
                            toggleOnboardingItem('metering', 'meter-connect');
                          }
                          if (!completed.has('meter-schema')) {
                            toggleOnboardingItem('metering', 'meter-schema');
                          }
                        }}
                      >
                        <p className="font-semibold text-sm">{s.name}</p>
                        <p className="text-xs text-gray-500 mt-1">{s.detail}</p>
                      </button>
                    ))}
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">
                      <HeaderWithTip label="Test event validator" tipKey="meter_event_validator" />
                    </CardTitle>
                    <CardDescription>
                      Requires transaction_id for idempotent dedupe; properties must match meter
                      dimensions.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <textarea
                      className="w-full h-40 font-mono text-xs border rounded-md p-3"
                      value={testEventJson}
                      onChange={(e) => setTestEventJson(e.target.value)}
                    />
                    {meterValidation.ok ? (
                      <p className="text-sm text-green-700 flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4" /> Event valid
                      </p>
                    ) : (
                      <ul className="text-sm text-amber-800 space-y-1">
                        {meterValidation.errors.map((e) => (
                          <li key={e}>• {e}</li>
                        ))}
                      </ul>
                    )}
                    <Button disabled={!meterValidation.ok} onClick={pushLiveEvent}>
                      Send to live stream
                    </Button>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">
                      <HeaderWithTip label="Live event stream" tipKey="live_event_stream" />
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>transaction_id</TableHead>
                          <TableHead>Type</TableHead>
                          <TableHead>At</TableHead>
                          <TableHead>Note</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {liveEvents.map((e, i) => (
                          <TableRow key={`${e.id}-${i}`}>
                            <TableCell className="font-mono text-xs">{e.id}</TableCell>
                            <TableCell>{e.event_type}</TableCell>
                            <TableCell className="text-xs">{e.at}</TableCell>
                            <TableCell className="text-xs">{e.note}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                    <Button
                      variant="outline"
                      size="sm"
                      className="mt-3"
                      onClick={() => {
                        if (!completed.has('meter-live')) {
                          toggleOnboardingItem('metering', 'meter-live');
                        }
                      }}
                    >
                      Enable live ingestion
                    </Button>
                  </CardContent>
                </Card>
              </>
            )}
          </div>
        );
      })}

      <p className="mt-8 text-sm text-gray-500">
        Best-practice rationale is documented in{' '}
        <Link href="/docs#onboarding" className="text-indigo-600 underline underline-offset-2">
          Docs → Client onboarding
        </Link>
        .
      </p>
    </div>
  );
}

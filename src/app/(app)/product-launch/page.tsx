'use client';

import { useMemo, useState } from 'react';
import { useStore } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { HeaderWithTip } from '@/components/info-tip';
import { calculateLaunchMargin } from '@/lib/product-launches';
import { formatCurrency } from '@/lib/data';
import type {
  LaunchStatus,
  PricingModelType,
  ProductLaunch,
  ProductLine,
} from '@/lib/types';
import {
  Rocket,
  CheckCircle2,
  Circle,
  Plus,
  BookOpen,
  Package,
  DollarSign,
  Megaphone,
  BarChart3,
  Layers,
  Calendar,
  ArrowRight,
} from 'lucide-react';
import Link from 'next/link';

const STAGES = [
  { id: 'definition', label: '1. Product definition', icon: Layers },
  { id: 'pricing', label: '2. Pricing model', icon: DollarSign },
  { id: 'packaging', label: '3. Packaging', icon: Package },
  { id: 'rollout', label: '4. Rollout', icon: Calendar },
  { id: 'gtm', label: '5. GTM', icon: Megaphone },
  { id: 'metrics', label: '6. Success metrics', icon: BarChart3 },
] as const;

type StageId = (typeof STAGES)[number]['id'];

const STATUS_OPTIONS: LaunchStatus[] = ['draft', 'alpha', 'beta', 'ga'];
const MODEL_OPTIONS: PricingModelType[] = ['usage', 'tiered', 'commit', 'seat', 'hybrid'];
const FAMILY_OPTIONS: ProductLine[] = [
  'model_apis',
  'dedicated_inference',
  'training',
  'sandboxes',
  'serverless_loops',
  'dedicated_deployments',
];

export default function ProductLaunchPage() {
  const {
    productLaunches,
    activeLaunchId,
    setActiveLaunch,
    createProductLaunch,
    updateProductLaunch,
    toggleLaunchChecklistItem,
    publishLaunchToPriceBook,
    batchEnabled,
  } = useStore();

  const [stage, setStage] = useState<StageId>('definition');

  const launch = useMemo(
    () => productLaunches.find((l) => l.id === activeLaunchId) ?? productLaunches[0],
    [productLaunches, activeLaunchId]
  );

  const margin = useMemo(() => {
    if (!launch) return null;
    return calculateLaunchMargin(
      launch.pricing.listPrice,
      launch.pricing.priceModifierPercent,
      launch.pricing.cogsPerUnit
    );
  }, [launch]);

  if (!launch) {
    return (
      <div className="p-8">
        <p className="text-gray-500">No launches yet.</p>
        <Button className="mt-4" onClick={() => createProductLaunch()}>
          New launch
        </Button>
      </div>
    );
  }

  const patch = (updates: Partial<ProductLaunch>) => updateProductLaunch(launch.id, updates);
  const patchDef = (updates: Partial<ProductLaunch['definition']>) =>
    updateProductLaunch(launch.id, { definition: { ...launch.definition, ...updates } });
  const patchPricing = (updates: Partial<ProductLaunch['pricing']>) =>
    updateProductLaunch(launch.id, { pricing: { ...launch.pricing, ...updates } });
  const patchGtm = (updates: Partial<ProductLaunch['gtm']>) =>
    updateProductLaunch(launch.id, { gtm: { ...launch.gtm, ...updates } });
  const patchMetrics = (updates: Partial<ProductLaunch['metrics']>) =>
    updateProductLaunch(launch.id, { metrics: { ...launch.metrics, ...updates } });

  const checklistDone = launch.checklist.filter((c) => c.done).length;

  return (
    <div className="p-8">
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Rocket className="w-6 h-6 text-indigo-600" />
            New Product Launch (GTM)
          </h1>
          <p className="text-gray-500 mt-1 max-w-2xl">
            Reusable workspace to monetize a new product — define the value metric, design pricing,
            package into plans, plan rollout & GTM, and publish SKUs into the Price Book and Quotes.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="min-w-[220px]">
            <label className="text-xs font-medium text-gray-500 mb-1 block">
              <HeaderWithTip label="Active launch" tipKey="active_launch" />
            </label>
            <Select
              value={launch.id}
              onChange={(e) => setActiveLaunch(e.target.value)}
              options={productLaunches.map((l) => ({
                value: l.id,
                label: `${l.name}${l.publishedToPriceBook ? ' ✓' : ''}`,
              }))}
            />
          </div>
          <Button
            variant="outline"
            className="mt-5"
            onClick={() => {
              createProductLaunch();
              setStage('definition');
            }}
          >
            <Plus className="w-4 h-4 mr-1" />
            New launch
          </Button>
        </div>
      </div>

      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <label className="text-xs font-medium text-gray-500 mb-1 block">
                <HeaderWithTip label="Launch name" tipKey="launch_name" />
              </label>
              <Input
                value={launch.name}
                onChange={(e) => patch({ name: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500 mb-1 block">
                <HeaderWithTip label="Launch status" tipKey="launch_status" />
              </label>
              <Select
                value={launch.status}
                onChange={(e) => patch({ status: e.target.value as LaunchStatus })}
                options={STATUS_OPTIONS.map((s) => ({ value: s, label: s.toUpperCase() }))}
              />
            </div>
            <div className="flex items-end gap-2">
              <Button
                className="w-full"
                disabled={launch.publishedToPriceBook}
                onClick={() => publishLaunchToPriceBook(launch.id)}
              >
                <BookOpen className="w-4 h-4 mr-1" />
                {launch.publishedToPriceBook ? 'Published' : 'Publish to Price Book'}
              </Button>
            </div>
          </div>
          <div className="mt-3">
            <label className="text-xs font-medium text-gray-500 mb-1 block">
              <HeaderWithTip label="Description" tipKey="launch_description" />
            </label>
            <Input
              value={launch.description}
              onChange={(e) => patch({ description: e.target.value })}
            />
          </div>
          {launch.publishedToPriceBook && (
            <div className="text-sm text-green-700 mt-3 space-y-1">
              <p className="flex flex-wrap items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                SKUs are in the Price Book
                {launch.presetKey === 'batch' || batchEnabled
                  ? '.'
                  : ' and available in the Quotes product dropdown.'}{' '}
                <Link href="/price-book" className="underline">
                  Open Price Book
                </Link>
                {launch.presetKey !== 'batch' && !batchEnabled && (
                  <>
                    <ArrowRight className="w-3 h-3" />
                    <Link href="/quotes" className="underline">
                      Quotes
                    </Link>
                  </>
                )}
              </p>
              {launch.presetKey === 'batch' && (
                <p className="flex flex-wrap items-center gap-2">
                  <HeaderWithTip
                    label="Available in Quotes → Model APIs (Batch)"
                    tipKey="batch_quotes_link"
                  />
                  <Link href="/quotes" className="underline font-medium">
                    Open Quotes → Model APIs (Batch)
                  </Link>
                </p>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-2 mb-6">
        {STAGES.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setStage(s.id)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium border transition-colors ${
              stage === s.id
                ? 'bg-indigo-600 text-white border-indigo-600'
                : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
            }`}
          >
            <s.icon className="w-3.5 h-3.5" />
            {s.label}
          </button>
        ))}
      </div>

      {stage === 'definition' && (
        <Card>
          <CardHeader>
            <CardTitle>
              <HeaderWithTip label="Product definition & value metric" tipKey="launch_definition" />
            </CardTitle>
            <CardDescription>What customers buy and how it is metered.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-xs font-medium text-gray-500 mb-1 block">
                <HeaderWithTip label="Value proposition" tipKey="value_proposition" />
              </label>
              <Input
                value={launch.definition.valueProposition}
                onChange={(e) => patchDef({ valueProposition: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium text-gray-500 mb-1 block">
                  <HeaderWithTip label="Meter name" tipKey="launch_meter_name" />
                </label>
                <Input
                  value={launch.definition.meterName}
                  onChange={(e) => patchDef({ meterName: e.target.value })}
                />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-500 mb-1 block">
                  <HeaderWithTip label="Meter unit" tipKey="launch_meter_unit" />
                </label>
                <Input
                  value={launch.definition.meterUnit}
                  onChange={(e) => patchDef({ meterUnit: e.target.value })}
                />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-500 mb-1 block">
                  <HeaderWithTip label="Product family" tipKey="launch_product_family" />
                </label>
                <Select
                  value={launch.definition.productFamily}
                  onChange={(e) =>
                    patchDef({ productFamily: e.target.value as ProductLine })
                  }
                  options={FAMILY_OPTIONS.map((f) => ({ value: f, label: f }))}
                />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-500 mb-1 block">
                  <HeaderWithTip label="SKU prefix" tipKey="sku_prefix" />
                </label>
                <Input
                  value={launch.definition.skuPrefix}
                  onChange={(e) => patchDef({ skuPrefix: e.target.value })}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {stage === 'pricing' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>
                <HeaderWithTip label="Pricing model design" tipKey="launch_pricing_model" />
              </CardTitle>
              <CardDescription>
                Model type, list price, modifiers, cost, and target margin.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-gray-500 mb-1 block">
                    <HeaderWithTip label="Pricing model type" tipKey="pricing_model_type" />
                  </label>
                  <Select
                    value={launch.pricing.modelType}
                    onChange={(e) =>
                      patchPricing({ modelType: e.target.value as PricingModelType })
                    }
                    options={MODEL_OPTIONS.map((m) => ({ value: m, label: m }))}
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500 mb-1 block">
                    <HeaderWithTip label="List price" tipKey="launch_list_price" />
                  </label>
                  <Input
                    type="number"
                    step="0.01"
                    value={launch.pricing.listPrice}
                    onChange={(e) =>
                      patchPricing({ listPrice: parseFloat(e.target.value) || 0 })
                    }
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500 mb-1 block">
                    <HeaderWithTip label="Unit" tipKey="launch_price_unit" />
                  </label>
                  <Input
                    value={launch.pricing.unit}
                    onChange={(e) => patchPricing({ unit: e.target.value })}
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500 mb-1 block">
                    <HeaderWithTip label="Price modifier %" tipKey="launch_price_modifier" />
                  </label>
                  <Input
                    type="number"
                    value={launch.pricing.priceModifierPercent}
                    onChange={(e) =>
                      patchPricing({
                        priceModifierPercent: parseFloat(e.target.value) || 0,
                      })
                    }
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500 mb-1 block">
                    <HeaderWithTip label="COGS / unit" tipKey="launch_cogs" />
                  </label>
                  <Input
                    type="number"
                    step="0.01"
                    value={launch.pricing.cogsPerUnit}
                    onChange={(e) =>
                      patchPricing({ cogsPerUnit: parseFloat(e.target.value) || 0 })
                    }
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500 mb-1 block">
                    <HeaderWithTip label="Target margin %" tipKey="target_margin_pct" />
                  </label>
                  <Input
                    type="number"
                    value={launch.pricing.targetMarginPercent}
                    onChange={(e) =>
                      patchPricing({
                        targetMarginPercent: parseFloat(e.target.value) || 0,
                      })
                    }
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>
                <HeaderWithTip label="Live margin" tipKey="live_launch_margin" />
              </CardTitle>
              <CardDescription>
                Net = List × (1 − modifier%). Margin % = (Net − COGS) ÷ Net.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Net price</span>
                <span className="font-medium">{formatCurrency(margin?.netPrice ?? 0)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Gross margin $</span>
                <span className="font-medium">{formatCurrency(margin?.margin ?? 0)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Margin %</span>
                <span
                  className={`font-bold ${
                    (margin?.marginPercent ?? 0) >= launch.pricing.targetMarginPercent
                      ? 'text-green-600'
                      : 'text-orange-600'
                  }`}
                >
                  {(margin?.marginPercent ?? 0).toFixed(1)}%
                </span>
              </div>
              {launch.pricing.comparisonBaselinePrice != null && (
                <div className="pt-3 border-t text-sm space-y-1">
                  <p className="text-gray-500">
                    <HeaderWithTip
                      label={launch.pricing.comparisonBaselineLabel || 'Baseline'}
                      tipKey="comparison_baseline"
                    />
                  </p>
                  <p className="font-medium">
                    {formatCurrency(launch.pricing.comparisonBaselinePrice)}
                    {launch.pricing.listPrice > 0 && (
                      <span className="text-green-600 ml-2">
                        (
                        {(
                          (1 -
                            (margin?.netPrice ?? 0) /
                              launch.pricing.comparisonBaselinePrice) *
                          100
                        ).toFixed(0)}
                        % vs baseline)
                      </span>
                    )}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {stage === 'packaging' && (
        <Card>
          <CardHeader>
            <CardTitle>
              <HeaderWithTip label="Packaging integration" tipKey="launch_packaging" />
            </CardTitle>
            <CardDescription>
              How the product lands in plans, Price Book, Quotes, contracts, metering, and billing.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-3 text-sm">
              {(
                [
                  ['Price Book', launch.packaging.mapsToPriceBook],
                  ['Quotes / CPQ', launch.packaging.mapsToQuotes],
                  ['Contracts', launch.packaging.mapsToContracts],
                  ['Metering', launch.packaging.mapsToMetering],
                  ['Billing', launch.packaging.mapsToBilling],
                ] as const
              ).map(([label, on]) => (
                <Badge key={label} variant={on ? 'success' : 'outline'}>
                  {label}
                </Badge>
              ))}
            </div>
            <p className="text-sm text-gray-600">{launch.packaging.packagingNotes}</p>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>
                    <HeaderWithTip label="Plan" tipKey="plan" />
                  </TableHead>
                  <TableHead>
                    <HeaderWithTip label="Access" tipKey="plan_access_mode" />
                  </TableHead>
                  <TableHead>
                    <HeaderWithTip label="Entitlement" tipKey="launch_entitlement" />
                  </TableHead>
                  <TableHead>
                    <HeaderWithTip label="Notes" tipKey="packaging_notes" />
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {launch.packaging.planIntegrations.map((row) => (
                  <TableRow key={row.planId}>
                    <TableCell className="font-medium">{row.planName}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{row.access}</Badge>
                    </TableCell>
                    <TableCell className="text-sm">{row.entitlement || '—'}</TableCell>
                    <TableCell className="text-sm text-gray-500">{row.notes || '—'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {stage === 'rollout' && (
        <Card>
          <CardHeader>
            <CardTitle>
              <HeaderWithTip label="Rollout plan" tipKey="launch_rollout" />
            </CardTitle>
            <CardDescription>
              Alpha → Beta → GA with eligibility and grandfathering / migration notes.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>
                    <HeaderWithTip label="Phase" tipKey="rollout_phase" />
                  </TableHead>
                  <TableHead>
                    <HeaderWithTip label="Start" tipKey="rollout_start" />
                  </TableHead>
                  <TableHead>
                    <HeaderWithTip label="End" tipKey="rollout_end" />
                  </TableHead>
                  <TableHead>
                    <HeaderWithTip label="Eligibility" tipKey="rollout_eligibility" />
                  </TableHead>
                  <TableHead>
                    <HeaderWithTip label="Grandfathering" tipKey="grandfathering" />
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {launch.rollout.map((phase) => (
                  <TableRow key={phase.phase}>
                    <TableCell>
                      <Badge variant={phase.phase === 'ga' ? 'success' : 'outline'}>
                        {phase.phase.toUpperCase()}
                      </Badge>
                    </TableCell>
                    <TableCell>{phase.startDate || '—'}</TableCell>
                    <TableCell>{phase.endDate || '—'}</TableCell>
                    <TableCell className="text-sm">{phase.eligibility || '—'}</TableCell>
                    <TableCell className="text-sm text-gray-500">
                      {phase.grandfathering || '—'}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {stage === 'gtm' && (
        <Card>
          <CardHeader>
            <CardTitle>
              <HeaderWithTip label="GTM plan" tipKey="launch_gtm" />
            </CardTitle>
            <CardDescription>
              Segments, positioning, enablement, pricing page, and launch communications.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-xs font-medium text-gray-500 mb-1 block">
                <HeaderWithTip label="Target segments" tipKey="target_segments" />
              </label>
              <Input
                value={launch.gtm.targetSegments.join(', ')}
                onChange={(e) =>
                  patchGtm({
                    targetSegments: e.target.value
                      .split(',')
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
              />
            </div>
            {(
              [
                ['positioning', 'Positioning', 'gtm_positioning'],
                ['salesEnablement', 'Sales enablement', 'sales_enablement'],
                ['pricingPageNotes', 'Pricing page / docs', 'pricing_page_notes'],
                ['launchComms', 'Launch communications', 'launch_comms'],
              ] as const
            ).map(([key, label, tip]) => (
              <div key={key}>
                <label className="text-xs font-medium text-gray-500 mb-1 block">
                  <HeaderWithTip label={label} tipKey={tip} />
                </label>
                <Input
                  value={launch.gtm[key]}
                  onChange={(e) => patchGtm({ [key]: e.target.value })}
                />
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {stage === 'metrics' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>
                <HeaderWithTip label="Success metrics & guardrails" tipKey="launch_success_metrics" />
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {(
                [
                  ['adoptionTarget', 'Adoption target', 'adoption_target'],
                  ['attachRateTarget', 'Attach rate target', 'attach_rate_target'],
                  ['revenueTarget', 'Revenue target', 'revenue_target'],
                  [
                    'cannibalizationGuardrail',
                    'Cannibalization guardrail',
                    'cannibalization_guardrail',
                  ],
                ] as const
              ).map(([key, label, tip]) => (
                <div key={key}>
                  <label className="text-xs font-medium text-gray-500 mb-1 block">
                    <HeaderWithTip label={label} tipKey={tip} />
                  </label>
                  <Input
                    value={launch.metrics[key]}
                    onChange={(e) => patchMetrics({ [key]: e.target.value })}
                  />
                </div>
              ))}
              <div>
                <label className="text-xs font-medium text-gray-500 mb-1 block">
                  <HeaderWithTip label="Margin floor %" tipKey="launch_margin_floor" />
                </label>
                <Input
                  type="number"
                  value={launch.metrics.marginFloor}
                  onChange={(e) =>
                    patchMetrics({ marginFloor: parseFloat(e.target.value) || 0 })
                  }
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <CardTitle>
                    <HeaderWithTip label="Readiness checklist" tipKey="launch_checklist" />
                  </CardTitle>
                  <CardDescription>
                    {checklistDone} / {launch.checklist.length} complete
                  </CardDescription>
                </div>
                {checklistDone < launch.checklist.length && (
                  <div className="flex items-center gap-1">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        updateProductLaunch(launch.id, {
                          checklist: launch.checklist.map((c) => ({ ...c, done: true })),
                        })
                      }
                    >
                      Mark all stages ready
                    </Button>
                    <HeaderWithTip label="" tipKey="mark_all_stages_ready" />
                  </div>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              {launch.checklist.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleLaunchChecklistItem(launch.id, item.id)}
                  className="flex w-full items-center gap-2 rounded-lg border border-gray-100 px-3 py-2 text-left text-sm hover:bg-gray-50"
                >
                  {item.done ? (
                    <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />
                  ) : (
                    <Circle className="w-4 h-4 text-gray-300 shrink-0" />
                  )}
                  <span className={item.done ? 'text-gray-500 line-through' : 'text-gray-800'}>
                    {item.label}
                  </span>
                </button>
              ))}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

'use client';

import { useState } from 'react';
import { useStore } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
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
import {
  formatCurrency,
  METERS,
  BUNDLES,
  DISCOUNT_SCHEDULES,
  FX_RATES,
  convertCurrency,
  isPromotionActive,
  maxDiscountForMarginFloor,
  discountBreachesMarginFloor,
  GPU_RATES,
} from '@/lib/data';
import { Select } from '@/components/ui/select';
import { HeaderWithTip } from '@/components/info-tip';
import { Edit2, Check, X, Layers, Cpu, MessageSquare, Tag, Package, Percent, TrendingUp, Globe } from 'lucide-react';
import type { Currency } from '@/lib/types';

export default function PriceBookPage() {
  const { prices, plans, updatePrice, batchEnabled, completeStep, promotions, togglePromotion } = useStore();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState<string>('');
  const [displayCurrency, setDisplayCurrency] = useState<Currency>('USD');

  const handleEdit = (id: string, currentValue: number) => {
    setEditingId(id);
    setEditValue(currentValue.toString());
  };

  const handleSave = (id: string) => {
    const newAmount = parseFloat(editValue);
    if (!isNaN(newAmount) && newAmount >= 0) {
      updatePrice(id, newAmount);
    }
    setEditingId(null);
  };

  const handleCancel = () => {
    setEditingId(null);
    setEditValue('');
  };

  // Group prices by product line
  const gpuPrices = prices.filter((p) => p.meterId === 'gpu_minute');
  const modelPrices = prices.filter(
    (p) => (p.meterId === 'token_input' || p.meterId === 'token_output') && !p.dimensions?.mode?.includes('batch')
  );
  const batchPrices = prices.filter(
    (p) => p.dimensions?.mode === 'batch'
  );
  const trainingPrices = prices.filter((p) => p.meterId === 'training_gpu_minute');
  const sandboxPrices = prices.filter(
    (p) => p.meterId === 'vcpu_hour' || p.meterId === 'gib_hour' || p.meterId === 'gib_month'
  );

  // Mark demo step as complete on first visit
  useState(() => {
    completeStep('step-0');
  });

  // Demo "today" for promotion expiry (avoids prerender Date.now())
  const DEMO_AS_OF = new Date('2026-12-13T12:00:00Z');
  const isPromoActive = (p: (typeof promotions)[number]) => isPromotionActive(p, DEMO_AS_OF);

  const formatTierLabel = (
    tier: { minCommit?: number; maxCommit?: number },
    _index: number
  ) => {
    const min = tier.minCommit ?? 0;
    const max = tier.maxCommit;
    if (max == null) {
      return `Over ${formatCurrency(min)}`;
    }
    if (min === 0) {
      return `Up to ${formatCurrency(max)}`;
    }
    return `Over ${formatCurrency(min)}–${formatCurrency(max)}`;
  };

  const l4 = GPU_RATES.find((p) => p.sku === 'L4');
  const l4MaxAt35 =
    l4?.cogs != null
      ? maxDiscountForMarginFloor(l4.unitAmount, l4.cogs.cogsPerUnit, 35)
      : null;

  const editActions = (priceId: string, unitAmount: number) =>
    editingId === priceId ? (
      <div className="flex gap-1">
        <Button size="sm" variant="ghost" onClick={() => handleSave(priceId)}>
          <Check className="w-4 h-4 text-green-600" />
        </Button>
        <Button size="sm" variant="ghost" onClick={handleCancel}>
          <X className="w-4 h-4 text-red-600" />
        </Button>
      </div>
    ) : (
      <Button
        size="sm"
        variant="outline"
        onClick={() => handleEdit(priceId, unitAmount)}
      >
        <Edit2 className="w-3.5 h-3.5 mr-1" />
        Edit
      </Button>
    );

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Price Book & Catalog</h1>
        <p className="text-gray-500 mt-1">
          Unified catalog of products, meters, and rates. Edit a price to see it flow through to all plans.
        </p>
      </div>

      {/* P1: Multi-currency Price Lists */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="w-5 h-5" />
            <HeaderWithTip label="Multi-currency Price Lists" tipKey="multi_currency_price_lists" />
            <Badge variant="proposed" className="text-xs">P1</Badge>
          </CardTitle>
          <CardDescription>View prices in different currencies (EUR/GBP)</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <div className="w-48">
              <div className="block text-sm font-medium text-gray-700 mb-1">
                <HeaderWithTip label="Display Currency" tipKey="display_currency" />
              </div>
              <Select
                value={displayCurrency}
                onChange={(e) => setDisplayCurrency(e.target.value as Currency)}
                options={[
                  { value: 'USD', label: 'USD ($)' },
                  { value: 'EUR', label: 'EUR (€)' },
                  { value: 'GBP', label: 'GBP (£)' },
                ]}
              />
            </div>
            <div className="flex gap-4 text-sm text-gray-500">
              <span>FX Rates (illustrative):</span>
              <span>1 USD = {FX_RATES.EUR.toFixed(2)} EUR</span>
              <span>1 USD = {FX_RATES.GBP.toFixed(2)} GBP</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Meters Overview */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Layers className="w-5 h-5" />
            <HeaderWithTip label="Meters" tipKey="meters" />
          </CardTitle>
          <CardDescription>Value metrics that drive pricing</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {METERS.map((meter) => (
              <div
                key={meter.id}
                className="p-3 bg-gray-50 rounded-lg border border-gray-100"
              >
                <p className="font-medium text-gray-900 text-sm">{meter.name}</p>
                <p className="text-xs text-gray-500 mt-1">
                  Unit: {meter.unit}
                </p>
                {meter.dimensions && (
                  <p className="text-xs text-gray-400 mt-1">
                    Dims: {meter.dimensions.join(', ')}
                  </p>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* GPU Rates */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Cpu className="w-5 h-5" />
            <HeaderWithTip label="Dedicated Inference (GPU)" tipKey="dedicated_inference_gpu" />
            <Badge variant="baseten">Baseten Prices</Badge>
          </CardTitle>
          <CardDescription>Per-minute rates by GPU type</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead><HeaderWithTip label="GPU" tipKey="gpu" /></TableHead>
                <TableHead><HeaderWithTip label="VRAM" tipKey="vram" /></TableHead>
                <TableHead className="text-right">
                  <HeaderWithTip label={`${displayCurrency}/min`} tipKey="price_per_min" className="justify-end" />
                </TableHead>
                <TableHead className="text-right">
                  <HeaderWithTip label={`≈ ${displayCurrency}/hr`} tipKey="price_per_hr" className="justify-end" />
                </TableHead>
                <TableHead className="text-center">
                  <HeaderWithTip label="Tiering" tipKey="tiering" className="justify-center" />
                </TableHead>
                <TableHead className="w-28">Edit</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {gpuPrices.map((price) => {
                const convertedPrice = convertCurrency(price.unitAmount, 'USD', displayCurrency);
                const hourlyPrice = convertCurrency(price.unitAmount * 60, 'USD', displayCurrency);
                
                return (
                  <TableRow key={price.id}>
                    <TableCell className="font-medium">{price.sku}</TableCell>
                    <TableCell>{price.dimensions?.vram} GiB</TableCell>
                    <TableCell className="text-right">
                      {editingId === price.id ? (
                        <Input
                          type="number"
                          step="0.00001"
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          className="w-24 text-right"
                        />
                      ) : (
                        <span>{convertedPrice.toFixed(5)}</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right text-gray-500">
                      {hourlyPrice.toFixed(2)}
                    </TableCell>
                    <TableCell className="text-center">
                      {price.tiers && price.tiers.length > 0 ? (
                        <Badge variant="outline" className="text-xs">
                          {price.tierType === 'volume' ? 'Volume' : 'Graduated'}
                        </Badge>
                      ) : (
                        <span className="text-gray-400 text-xs">Flat</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {editActions(price.id, price.unitAmount)}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Model API Rates */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5" />
            <HeaderWithTip label="Model APIs" tipKey="model_apis" />
            <Badge variant="baseten">Baseten Prices</Badge>
          </CardTitle>
          <CardDescription>Per 1M token rates by model</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead><HeaderWithTip label="Model" tipKey="model" /></TableHead>
                <TableHead className="text-right">
                  <HeaderWithTip label={`Input ${displayCurrency}/1M`} tipKey="input_per_1m" className="justify-end" />
                </TableHead>
                <TableHead className="text-right">
                  <HeaderWithTip label={`Output ${displayCurrency}/1M`} tipKey="output_per_1m" className="justify-end" />
                </TableHead>
                <TableHead className="w-28">Edit</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {/* Group by model */}
              {Array.from(new Set(modelPrices.map((p) => p.dimensions?.model))).map(
                (modelId) => {
                  const inputPrice = modelPrices.find(
                    (p) => p.dimensions?.model === modelId && p.meterId === 'token_input'
                  );
                  const outputPrice = modelPrices.find(
                    (p) => p.dimensions?.model === modelId && p.meterId === 'token_output'
                  );
                  if (!inputPrice || !outputPrice) return null;
                  const convertedInput = convertCurrency(inputPrice.unitAmount, 'USD', displayCurrency);
                  const convertedOutput = convertCurrency(outputPrice.unitAmount, 'USD', displayCurrency);
                  
                  return (
                    <TableRow key={modelId}>
                      <TableCell className="font-medium">
                        {inputPrice.name.replace(' Input', '')}
                      </TableCell>
                      <TableCell className="text-right">
                        {editingId === inputPrice.id ? (
                          <Input
                            type="number"
                            step="0.01"
                            value={editValue}
                            onChange={(e) => setEditValue(e.target.value)}
                            className="w-24 text-right"
                          />
                        ) : (
                          <span>{convertedInput.toFixed(2)}</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        {editingId === outputPrice.id ? (
                          <Input
                            type="number"
                            step="0.01"
                            value={editValue}
                            onChange={(e) => setEditValue(e.target.value)}
                            className="w-24 text-right"
                          />
                        ) : (
                          <span>{convertedOutput.toFixed(2)}</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {editActions(inputPrice.id, inputPrice.unitAmount)}
                      </TableCell>
                    </TableRow>
                  );
                }
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Batch Prices (if enabled) */}
      {batchEnabled && batchPrices.length > 0 && (
        <Card className="mb-6 ring-2 ring-green-500">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5" />
              <HeaderWithTip label="Model APIs - Batch" tipKey="model_apis_batch" />
              <Badge variant="proposed">Proposed</Badge>
              <Badge variant="success">New!</Badge>
            </CardTitle>
            <CardDescription>
              50% discount for 24-hour completion window
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead><HeaderWithTip label="Model" tipKey="model" /></TableHead>
                  <TableHead className="text-right">
                    <HeaderWithTip label={`Batch Input ${displayCurrency}/1M`} tipKey="batch_input_per_1m" className="justify-end" />
                  </TableHead>
                  <TableHead className="text-right">
                    <HeaderWithTip label={`Batch Output ${displayCurrency}/1M`} tipKey="batch_output_per_1m" className="justify-end" />
                  </TableHead>
                  <TableHead className="text-right">
                    <HeaderWithTip label="Savings vs Real-time" tipKey="savings_vs_realtime" className="justify-end" />
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {Array.from(new Set(batchPrices.map((p) => p.dimensions?.model))).map(
                  (modelId) => {
                    const batchInput = batchPrices.find(
                      (p) => p.dimensions?.model === modelId && p.meterId === 'token_input'
                    );
                    const batchOutput = batchPrices.find(
                      (p) => p.dimensions?.model === modelId && p.meterId === 'token_output'
                    );
                    const rtInput = modelPrices.find(
                      (p) => p.dimensions?.model === modelId && p.meterId === 'token_input'
                    );
                    if (!batchInput || !batchOutput || !rtInput) return null;

                    return (
                      <TableRow key={modelId}>
                        <TableCell className="font-medium">
                          {batchInput.name.replace(' Input (Batch)', '')}
                        </TableCell>
                        <TableCell className="text-right text-green-600 font-medium">
                          {convertCurrency(batchInput.unitAmount, 'USD', displayCurrency).toFixed(2)}
                        </TableCell>
                        <TableCell className="text-right text-green-600 font-medium">
                          {convertCurrency(batchOutput.unitAmount, 'USD', displayCurrency).toFixed(2)}
                        </TableCell>
                        <TableCell className="text-right">
                          <Badge variant="success">50% off</Badge>
                        </TableCell>
                      </TableRow>
                    );
                  }
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Training Rates */}
      {trainingPrices.length > 0 && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Cpu className="w-5 h-5" />
              <HeaderWithTip label="Training" text="Per-minute rates for training GPU instances." />
              <Badge variant="baseten">Baseten Prices</Badge>
            </CardTitle>
            <CardDescription>Per-minute training GPU rates</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead><HeaderWithTip label="GPU" tipKey="gpu" /></TableHead>
                  <TableHead className="text-right">
                    <HeaderWithTip label={`${displayCurrency}/min`} tipKey="price_per_min" className="justify-end" />
                  </TableHead>
                  <TableHead className="text-right">
                    <HeaderWithTip label={`≈ ${displayCurrency}/hr`} tipKey="price_per_hr" className="justify-end" />
                  </TableHead>
                  <TableHead className="w-28">Edit</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {trainingPrices.map((price) => {
                  const convertedPrice = convertCurrency(price.unitAmount, 'USD', displayCurrency);
                  const hourlyPrice = convertCurrency(price.unitAmount * 60, 'USD', displayCurrency);
                  return (
                    <TableRow key={price.id}>
                      <TableCell className="font-medium">{price.sku}</TableCell>
                      <TableCell className="text-right">
                        {editingId === price.id ? (
                          <Input
                            type="number"
                            step="0.00001"
                            value={editValue}
                            onChange={(e) => setEditValue(e.target.value)}
                            className="w-24 text-right"
                          />
                        ) : (
                          <span>{convertedPrice.toFixed(5)}</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right text-gray-500">
                        {hourlyPrice.toFixed(2)}
                      </TableCell>
                      <TableCell>
                        {editActions(price.id, price.unitAmount)}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Sandbox Rates */}
      {sandboxPrices.length > 0 && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Layers className="w-5 h-5" />
              <HeaderWithTip label="Sandboxes / Runtime" text="vCPU, memory, and snapshot storage rates for sandbox runtimes." />
              <Badge variant="baseten">Baseten Prices</Badge>
            </CardTitle>
            <CardDescription>vCPU, memory, and storage rates</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead><HeaderWithTip label="SKU" tipKey="sku" /></TableHead>
                  <TableHead><HeaderWithTip label="Unit" tipKey="unit" /></TableHead>
                  <TableHead className="text-right">
                    <HeaderWithTip label={displayCurrency} tipKey="list_price" className="justify-end" />
                  </TableHead>
                  <TableHead className="w-28">Edit</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sandboxPrices.map((price) => {
                  const convertedPrice = convertCurrency(price.unitAmount, 'USD', displayCurrency);
                  return (
                    <TableRow key={price.id}>
                      <TableCell className="font-medium">{price.name}</TableCell>
                      <TableCell className="text-gray-500">{price.unit}</TableCell>
                      <TableCell className="text-right">
                        {editingId === price.id ? (
                          <Input
                            type="number"
                            step="0.0001"
                            value={editValue}
                            onChange={(e) => setEditValue(e.target.value)}
                            className="w-24 text-right"
                          />
                        ) : (
                          <span>{convertedPrice.toFixed(4)}</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {editActions(price.id, price.unitAmount)}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Plans Overview */}
      <Card>
        <CardHeader>
          <CardTitle>
            <HeaderWithTip label="Plans & Packaging" tipKey="plans_packaging" />
          </CardTitle>
          <CardDescription>
            <Badge variant="proposed" className="mr-2">Proposed</Badge>
            Illustrative plan tiers (not Baseten&apos;s actual plans)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {plans.map((plan) => (
              <div
                key={plan.id}
                className="border rounded-lg p-4 hover:border-indigo-300 transition-colors"
              >
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-gray-900">{plan.name}</h3>
                  {plan.discounts.length > 0 && (
                    <Badge variant="success">
                      {plan.discounts[0].discountPercent}% off
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-gray-500 mb-4">{plan.description}</p>
                <div className="space-y-2">
                  <p className="text-xs font-medium text-gray-700 uppercase tracking-wide">
                    Entitlements
                  </p>
                  {plan.entitlements.map((ent) => (
                    <div
                      key={ent.id}
                      className="flex items-center justify-between text-sm"
                    >
                      <span className="text-gray-600">{ent.name}</span>
                      {ent.limit && (
                        <span className="text-gray-400">
                          {ent.limit.toLocaleString()} {ent.unit}
                        </span>
                      )}
                      {!ent.limit && ent.enabled && (
                        <Check className="w-4 h-4 text-green-500" />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* P1: Promotions */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Tag className="w-5 h-5" />
            <HeaderWithTip label="Active Promotions" tipKey="active_promotions" />
            <Badge variant="proposed" className="text-xs">P1</Badge>
          </CardTitle>
          <CardDescription>Time-boxed discounts with auto expiry</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {promotions.map((promo) => {
              const active = isPromoActive(promo);
              return (
              <div
                key={promo.id}
                className={`border rounded-lg p-4 ${active ? 'border-green-300 bg-green-50' : 'border-gray-200'}`}
              >
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold">{promo.name}</h4>
                  <Button
                    size="sm"
                    variant={active ? 'success' : 'outline'}
                    onClick={() => togglePromotion(promo.id)}
                  >
                    {active ? 'Active' : 'Inactive'}
                  </Button>
                </div>
                <p className="text-sm text-gray-600 mb-2">{promo.description}</p>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">
                    {new Date(promo.startDate).toLocaleDateString()} - {new Date(promo.endDate).toLocaleDateString()}
                  </span>
                  <Badge variant="success">{promo.discountPercent}% off</Badge>
                </div>
              </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* P1: Bundles */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="w-5 h-5" />
            <HeaderWithTip label="Product Bundles" tipKey="product_bundles" />
            <Badge variant="proposed" className="text-xs">P1</Badge>
          </CardTitle>
          <CardDescription>Cross-product bundles with unified spend pools</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {BUNDLES.map((bundle) => (
              <div key={bundle.id} className="border rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold">{bundle.name}</h4>
                  <Badge variant="success">{bundle.discountPercent}% bundle discount</Badge>
                </div>
                <p className="text-sm text-gray-600 mb-3">{bundle.description}</p>
                <div className="flex flex-wrap gap-2">
                  {bundle.products.map((p, i) => (
                    <Badge key={i} variant="outline">{p.productLine.replace('_', ' ')}</Badge>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* P1: Discount Schedules */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Percent className="w-5 h-5" />
            <HeaderWithTip label="Discount Schedules" tipKey="discount_schedules" />
            <Badge variant="proposed" className="text-xs">P1</Badge>
          </CardTitle>
          <CardDescription>Volume-based discount ladders with margin floors</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-xs text-gray-500 mb-4">
            Stacking order: List → Plan → Promo → Bundle → Add-on → Contract/Commit → Batch.
            Tiers are half-open (max exclusive). Discounts that break a SKU margin floor are capped in Quotes.
          </p>
          {l4MaxAt35 != null && (
            <p className="text-xs text-amber-700 mb-3 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2">
              L4 max discount at the 35% floor ≈ {l4MaxAt35.toFixed(1)}%. Commit tiers at 15%+ breach L4 unless capped.
            </p>
          )}
          {DISCOUNT_SCHEDULES.map((schedule) => (
            <div key={schedule.id} className="mb-4 last:mb-0">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium">{schedule.name}</h4>
                <span className="text-sm text-gray-500">Floor: {schedule.floor}% margin</span>
              </div>
              <div className="flex gap-2 overflow-x-auto pb-2">
                {schedule.tiers.map((tier, i) => {
                  const breachesL4 =
                    l4?.cogs != null &&
                    discountBreachesMarginFloor(
                      l4.unitAmount,
                      tier.discountPercent,
                      l4.cogs.cogsPerUnit,
                      schedule.floor
                    );
                  return (
                    <div key={i} className="flex-shrink-0 p-3 bg-gray-50 rounded-lg text-center min-w-[140px]">
                      <p className="text-xs text-gray-500">
                        {formatTierLabel(tier, i)}
                      </p>
                      <p className="text-lg font-bold text-indigo-600">{tier.discountPercent}%</p>
                      {breachesL4 && (
                        <Badge variant="outline" className="mt-1 text-[10px] text-amber-700 border-amber-300">
                          Caps L4
                        </Badge>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* P1: COGS & Margin Preview */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            <HeaderWithTip label="COGS & Margin Visibility" tipKey="cogs_margin_visibility" />
            <Badge variant="proposed" className="text-xs">P1</Badge>
          </CardTitle>
          <CardDescription>Cost per meter and gross margin (illustrative sample data)</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead><HeaderWithTip label="SKU" tipKey="sku" /></TableHead>
                <TableHead className="text-right">
                  <HeaderWithTip label="List Price" tipKey="list_price" className="justify-end" />
                </TableHead>
                <TableHead className="text-right">
                  <HeaderWithTip label="COGS" tipKey="cogs" className="justify-end" />
                </TableHead>
                <TableHead className="text-right">
                  <HeaderWithTip label="Utilization" tipKey="utilization" className="justify-end" />
                </TableHead>
                <TableHead className="text-right">
                  <HeaderWithTip label="Gross Margin" tipKey="gross_margin" className="justify-end" />
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {gpuPrices.filter(p => p.cogs).slice(0, 5).map((price) => (
                <TableRow key={price.id}>
                  <TableCell className="font-medium">{price.sku}</TableCell>
                  <TableCell className="text-right">
                    {convertCurrency(price.unitAmount, 'USD', displayCurrency).toFixed(5)}/min
                  </TableCell>
                  <TableCell className="text-right text-gray-500">
                    {convertCurrency(price.cogs!.cogsPerUnit, 'USD', displayCurrency).toFixed(5)}/min
                  </TableCell>
                  <TableCell className="text-right">{price.cogs!.utilizationAssumption}%</TableCell>
                  <TableCell className="text-right">
                    <span className={price.cogs!.marginPercent >= 40 ? 'text-green-600' : 'text-yellow-600'}>
                      {price.cogs!.marginPercent}%
                    </span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <p className="text-xs text-gray-500 mt-3 text-center">
            COGS and utilization data is illustrative sample data for demonstration.
          </p>
        </CardContent>
      </Card>

      {/* Footer */}
      <div className="mt-8 p-4 bg-gray-50 rounded-lg">
        <p className="text-xs text-gray-500 text-center">
          GPU and Model API prices are from{' '}
          <span className="font-medium">baseten.co/pricing</span> (Dec 2026).
          Plans and packaging are proposed/illustrative.
        </p>
      </div>
    </div>
  );
}

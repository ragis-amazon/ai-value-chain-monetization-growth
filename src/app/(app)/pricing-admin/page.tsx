'use client';

import { useState, useMemo, Fragment } from 'react';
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
  formatNumber,
  calculateEffectiveDiscount,
  calculateGrossMargin,
  generateMarginWaterfall,
  effectiveGpuCogsPerHour,
} from '@/lib/data';
import { demoTodayUtc, formatDateTime } from '@/lib/dates';
import { HeaderWithTip } from '@/components/info-tip';
import { GpuUtilizationMarginCard } from '@/components/gpu-utilization-margin';
import type { GlossaryKey } from '@/lib/glossary';
import {
  DollarSign,
  Percent,
  AlertTriangle,
  Users,
  Package,
  Edit3,
  Save,
  X,
  History,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Search,
  BarChart3,
  PieChart,
  Layers,
  Shield,
  Calculator,
} from 'lucide-react';

const WATERFALL_TIP_KEYS: Record<string, GlossaryKey> = {
  'List Revenue': 'list_revenue',
  'Line Discounts': 'line_discounts',
  'Overall Discount': 'overall_discount_waterfall',
  'Net Revenue': 'net_revenue',
  'COGS': 'cogs',
  'Gross Margin': 'gross_margin',
};

const DISTRIBUTION_BUCKETS = [
  { label: '0%', color: 'bg-indigo-100' },
  { label: '1–10%', color: 'bg-indigo-200' },
  { label: '11–20%', color: 'bg-indigo-300' },
  { label: '21–30%', color: 'bg-indigo-400' },
  { label: '>30%', color: 'bg-indigo-500' },
] as const;

type TabId = 'pricing' | 'discounts' | 'costs' | 'product-margin' | 'customer-margin' | 'discount-analytics';

const TABS: { id: TabId; label: string; icon: React.ElementType }[] = [
  { id: 'pricing', label: 'Manage Pricing', icon: DollarSign },
  { id: 'discounts', label: 'Discount Settings', icon: Percent },
  { id: 'costs', label: 'Costs', icon: Calculator },
  { id: 'product-margin', label: 'Product Margin', icon: Package },
  { id: 'customer-margin', label: 'Customer Margin', icon: Users },
  { id: 'discount-analytics', label: 'Discount Analytics', icon: BarChart3 },
];

const PRODUCT_FAMILY_LABELS: Record<string, string> = {
  model_apis: 'Model APIs',
  dedicated_inference: 'Dedicated Inference',
  training: 'Training',
  sandboxes: 'Sandboxes',
  serverless_loops: 'Serverless Loops',
  dedicated_deployments: 'Dedicated Deployments',
};

export default function PricingAdminPage() {
  const [activeTab, setActiveTab] = useState<TabId>('pricing');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFamily, setSelectedFamily] = useState<string>('all');
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState<string>('');
  const [publishNotes, setPublishNotes] = useState<Record<string, string>>({});
  const [bulkEditPercent, setBulkEditPercent] = useState<string>('');
  const [expandedCustomer, setExpandedCustomer] = useState<string | null>(null);

  const {
    prices,
    priceChangeLog,
    approvalThresholds,
    discountFloors,
    costSettings,
    customerUsageRecords,
    discountAnalytics,
    draftPrices,
    updatePriceWithLog,
    bulkUpdatePrices,
    saveDraftPrice,
    publishDraftPrice,
    discardDraftPrice,
    updateApprovalThreshold,
    updateDiscountFloor,
    updateGpuCost,
    updateTokenServingCost,
    completeStep,
  } = useStore();

  // Group prices by product family
  const groupedPrices = useMemo(() => {
    const groups = new Map<string, typeof prices>();
    prices.forEach((price) => {
      const family = price.meterId === 'gpu_minute' ? 'dedicated_inference' :
                     price.meterId === 'token_input' || price.meterId === 'token_output' ? 'model_apis' :
                     price.meterId === 'training_gpu_minute' ? 'training' :
                     price.meterId === 'dedicated_deployment_request' ? 'dedicated_deployments' : 'sandboxes';
      if (!groups.has(family)) groups.set(family, []);
      groups.get(family)!.push(price);
    });
    return groups;
  }, [prices]);

  // Filter prices
  const filteredPrices = useMemo(() => {
    let result = prices;
    if (selectedFamily !== 'all') {
      result = groupedPrices.get(selectedFamily) ?? [];
    }
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(p => 
        p.name.toLowerCase().includes(term) || 
        p.sku.toLowerCase().includes(term)
      );
    }
    return result;
  }, [prices, selectedFamily, searchTerm, groupedPrices]);

  // Product margin analytics
  const productMarginData = useMemo(() => {
    const data: {
      sku: string;
      productFamily: string;
      listRevenue: number;
      realizedRevenue: number;
      cogs: number;
      grossMargin: number;
      grossMarginPercent: number;
      volume: number;
      unit: string;
      avgDiscount: number;
      belowFloor: boolean;
    }[] = [];

    const skuAggregates = new Map<string, { 
      listRevenue: number; realizedRevenue: number; cogs: number; volume: number; unit: string; productFamily: string;
    }>();

    customerUsageRecords.forEach(customer => {
      customer.products.forEach(product => {
        const existing = skuAggregates.get(product.sku) ?? { 
          listRevenue: 0, realizedRevenue: 0, cogs: 0, volume: 0, unit: product.unit, productFamily: product.productFamily 
        };
        existing.listRevenue += product.listRevenue;
        existing.realizedRevenue += product.realizedRevenue;
        existing.cogs += product.cogs;
        existing.volume += product.volume;
        skuAggregates.set(product.sku, existing);
      });
    });

    skuAggregates.forEach((agg, sku) => {
      const { margin, marginPercent } = calculateGrossMargin(agg.realizedRevenue, agg.cogs);
      const avgDiscount = calculateEffectiveDiscount(agg.listRevenue, agg.realizedRevenue);
      
      // Check if below floor
      const floor = discountFloors.find(f => 
        (f.scope === 'sku' && f.scopeId === sku) ||
        (f.scope === 'family' && f.scopeId === agg.productFamily) ||
        f.scope === 'global'
      );
      const belowFloor = floor?.type === 'min_margin' && marginPercent < floor.value;

      data.push({
        sku,
        productFamily: agg.productFamily,
        listRevenue: agg.listRevenue,
        realizedRevenue: agg.realizedRevenue,
        cogs: agg.cogs,
        grossMargin: margin,
        grossMarginPercent: marginPercent,
        volume: agg.volume,
        unit: agg.unit,
        avgDiscount,
        belowFloor: belowFloor ?? false,
      });
    });

    return data.sort((a, b) => b.realizedRevenue - a.realizedRevenue);
  }, [customerUsageRecords, discountFloors]);

  // Totals for waterfall
  const totals = useMemo(() => {
    const totalList = customerUsageRecords.reduce((sum, c) => sum + c.totalListRevenue, 0);
    const totalRealized = customerUsageRecords.reduce((sum, c) => sum + c.totalRealizedRevenue, 0);
    const totalCogs = customerUsageRecords.reduce((sum, c) => sum + c.totalCogs, 0);
    const lineDiscounts = totalList - totalRealized;
    return { totalList, totalRealized, totalCogs, lineDiscounts };
  }, [customerUsageRecords]);

  const waterfallData = generateMarginWaterfall(totals.totalList, totals.lineDiscounts, 0, totals.totalCogs);

  const handleSaveDraft = (priceId: string) => {
    const newAmount = parseFloat(editValue);
    const price = prices.find((p) => p.id === priceId);
    if (!price || isNaN(newAmount) || newAmount <= 0) {
      setEditingPriceId(null);
      setEditValue('');
      return;
    }
    const today = demoTodayUtc();
    saveDraftPrice(priceId, {
      ...price,
      unitAmount: newAmount,
      effectiveFrom: today,
    });
    setEditingPriceId(null);
    setEditValue('');
  };

  const handleQuickLiveEdit = (priceId: string) => {
    const newAmount = parseFloat(editValue);
    if (!isNaN(newAmount) && newAmount > 0) {
      updatePriceWithLog(priceId, newAmount, 'Demo User', 'Quick live edit');
    }
    setEditingPriceId(null);
    setEditValue('');
  };

  const handleRollback = (priceId: string) => {
    const latest = priceChangeLog.find(
      (log) => log.priceId === priceId && typeof log.oldValue === 'number'
    );
    if (!latest || typeof latest.oldValue !== 'number') return;
    updatePriceWithLog(
      priceId,
      latest.oldValue,
      'Demo User',
      `Rolled back to previous value from ${latest.timestamp.slice(0, 10)}`
    );
  };

  const handleBulkUpdate = () => {
    const percent = parseFloat(bulkEditPercent);
    if (isNaN(percent)) return;
    
    const priceIds = selectedFamily === 'all' 
      ? prices.map(p => p.id)
      : (groupedPrices.get(selectedFamily) ?? []).map(p => p.id);
    
    bulkUpdatePrices(priceIds, percent, 'Demo User');
    setBulkEditPercent('');
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-gray-900">Pricing & Margin Manager</h1>
          <Badge variant="proposed">P1</Badge>
        </div>
        <p className="text-gray-500 mt-1">
          Manage pricing, discount settings, costs, and margin analytics — single source of truth for the platform
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-1 mb-6 border-b border-gray-200 overflow-x-auto">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
              activeTab === tab.id
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'pricing' && (
        <div className="space-y-6">
          {/* Filters and Bulk Actions */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-wrap gap-4 items-end">
                <div className="flex-1 min-w-[200px]">
                  <label className="text-sm font-medium text-gray-700 block mb-1">
                    <HeaderWithTip label="Search" tipKey="search" />
                  </label>
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <Input
                      placeholder="Search SKU or name..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <div className="min-w-[180px]">
                  <label className="text-sm font-medium text-gray-700 block mb-1">
                    <HeaderWithTip label="Product Family" tipKey="product_family" />
                  </label>
                  <select
                    value={selectedFamily}
                    onChange={(e) => setSelectedFamily(e.target.value)}
                    className="w-full h-10 px-3 border border-gray-300 rounded-md text-sm"
                  >
                    <option value="all">All Families</option>
                    {Array.from(groupedPrices.keys()).map(family => (
                      <option key={family} value={family}>
                        {PRODUCT_FAMILY_LABELS[family] ?? family}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="min-w-[200px]">
                  <label className="text-sm font-medium text-gray-700 block mb-1">
                    <HeaderWithTip label="Bulk Adjust" tipKey="bulk_adjust" />
                  </label>
                  <div className="flex gap-2">
                    <Input
                      type="number"
                      placeholder="+5 or -10"
                      value={bulkEditPercent}
                      onChange={(e) => setBulkEditPercent(e.target.value)}
                      className="w-24"
                    />
                    <span className="flex items-center text-gray-500">%</span>
                    <Button 
                      size="sm" 
                      onClick={handleBulkUpdate}
                      disabled={!bulkEditPercent}
                    >
                      Apply
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Price Table */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Layers className="w-5 h-5" />
                <HeaderWithTip label="Price Book" tipKey="price_book_admin" />
              </CardTitle>
              <CardDescription>
                Primary path: Edit → save draft → Approve &amp; Publish. Secondary: Quick live edit bypasses draft.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead><HeaderWithTip label="SKU" tipKey="sku" /></TableHead>
                    <TableHead><HeaderWithTip label="Name" tipKey="name" /></TableHead>
                    <TableHead><HeaderWithTip label="Family" tipKey="family" /></TableHead>
                    <TableHead className="text-right"><HeaderWithTip label="List Price" tipKey="list_price" className="justify-end" /></TableHead>
                    <TableHead><HeaderWithTip label="Unit" tipKey="unit" /></TableHead>
                    <TableHead><HeaderWithTip label="Tiers" tipKey="tiers" /></TableHead>
                    <TableHead><HeaderWithTip label="COGS" tipKey="cogs" /></TableHead>
                    <TableHead><HeaderWithTip label="Margin" tipKey="margin" /></TableHead>
                    <TableHead><HeaderWithTip label="Effective" tipKey="effective" /></TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPrices.map((price) => {
                    const family = price.meterId === 'gpu_minute' ? 'dedicated_inference' :
                                   price.meterId === 'token_input' || price.meterId === 'token_output' ? 'model_apis' :
                                   price.meterId === 'training_gpu_minute' ? 'training' :
                                   price.meterId === 'dedicated_deployment_request' ? 'dedicated_deployments' : 'sandboxes';
                    const draft = draftPrices instanceof Map ? draftPrices.get(price.id) : undefined;
                    const displayAmount = draft?.unitAmount ?? price.unitAmount;
                    const margin = price.cogs ? Math.round(((displayAmount - price.cogs.cogsPerUnit) / displayAmount) * 100) : null;
                    const isEditing = editingPriceId === price.id;
                    const hasDraft = !!draft;
                    const canRollback = priceChangeLog.some(
                      (log) => log.priceId === price.id && typeof log.oldValue === 'number'
                    );

                    return (
                      <TableRow key={price.id}>
                        <TableCell className="font-mono text-sm">{price.sku}</TableCell>
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-2">
                            {price.name}
                            {hasDraft && <Badge variant="warning" className="text-xs">Draft</Badge>}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-xs">
                            {PRODUCT_FAMILY_LABELS[family] ?? family}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          {isEditing ? (
                            <Input
                              type="number"
                              step="0.00001"
                              value={editValue}
                              onChange={(e) => setEditValue(e.target.value)}
                              className="w-24 text-right"
                              autoFocus
                            />
                          ) : (
                            <div>
                              <span className="font-mono">{formatCurrency(displayAmount, 5)}</span>
                              {hasDraft && draft.unitAmount !== price.unitAmount && (
                                <p className="text-xs text-gray-400 line-through">
                                  {formatCurrency(price.unitAmount, 5)}
                                </p>
                              )}
                            </div>
                          )}
                        </TableCell>
                        <TableCell className="text-gray-500">{price.unit}</TableCell>
                        <TableCell>
                          {price.tiers ? (
                            <Badge variant="outline" className="text-xs">
                              {price.tierType === 'graduated' ? 'Graduated' : 'Volume'}
                            </Badge>
                          ) : (
                            <span className="text-gray-400">—</span>
                          )}
                        </TableCell>
                        <TableCell className="text-gray-500">
                          {price.cogs ? formatCurrency(price.cogs.cogsPerUnit, 4) : '—'}
                        </TableCell>
                        <TableCell>
                          {margin !== null ? (
                            <span className={margin >= 50 ? 'text-green-600' : margin >= 35 ? 'text-yellow-600' : 'text-red-600'}>
                              {margin}%
                            </span>
                          ) : '—'}
                        </TableCell>
                        <TableCell className="text-gray-500 text-xs">
                          {draft?.effectiveFrom ?? price.effectiveFrom}
                        </TableCell>
                        <TableCell>
                          {isEditing ? (
                            <div className="flex flex-col gap-1 min-w-[160px]">
                              <Button size="sm" onClick={() => handleSaveDraft(price.id)}>
                                <Save className="w-4 h-4 mr-1" /> Save draft
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleQuickLiveEdit(price.id)}
                              >
                                Quick live edit
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => {
                                  setEditingPriceId(null);
                                  setEditValue('');
                                }}
                              >
                                <X className="w-4 h-4" /> Cancel
                              </Button>
                            </div>
                          ) : hasDraft ? (
                            <div className="flex flex-col gap-1 min-w-[180px]">
                              <Input
                                placeholder="Publish note"
                                value={publishNotes[price.id] ?? ''}
                                onChange={(e) =>
                                  setPublishNotes((prev) => ({ ...prev, [price.id]: e.target.value }))
                                }
                                className="text-xs h-8"
                              />
                              <p className="text-xs text-gray-500">
                                Effective: {draft.effectiveFrom || demoTodayUtc()}
                              </p>
                              <div className="flex gap-1">
                                <Button
                                  size="sm"
                                  variant="success"
                                  onClick={() => {
                                    publishDraftPrice(
                                      price.id,
                                      'Demo User',
                                      publishNotes[price.id] ||
                                        `Approve & publish effective ${draft.effectiveFrom || demoTodayUtc()}`
                                    );
                                    setPublishNotes((prev) => {
                                      const next = { ...prev };
                                      delete next[price.id];
                                      return next;
                                    });
                                    completeStep('step-4');
                                  }}
                                >
                                  <CheckCircle2 className="w-4 h-4 mr-1" /> Approve &amp; Publish
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => discardDraftPrice(price.id)}
                                >
                                  Discard
                                </Button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex gap-1">
                              <Button
                                size="sm"
                                variant="ghost"
                                title="Edit (saves as draft)"
                                onClick={() => {
                                  setEditingPriceId(price.id);
                                  setEditValue(price.unitAmount.toString());
                                }}
                              >
                                <Edit3 className="w-4 h-4" />
                              </Button>
                              {canRollback && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleRollback(price.id)}
                                >
                                  Roll back
                                </Button>
                              )}
                            </div>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Change Log */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <History className="w-5 h-5" />
                <HeaderWithTip label="Change Log" tipKey="change_log" />
              </CardTitle>
              <CardDescription>Recent price changes (illustrative)</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead><HeaderWithTip label="Timestamp" tipKey="change_log_timestamp" /></TableHead>
                    <TableHead><HeaderWithTip label="User" tipKey="change_log_user" /></TableHead>
                    <TableHead><HeaderWithTip label="Action" tipKey="change_log_action" /></TableHead>
                    <TableHead><HeaderWithTip label="Price ID" tipKey="change_log_price_id" /></TableHead>
                    <TableHead><HeaderWithTip label="Change" tipKey="change_log_change" /></TableHead>
                    <TableHead><HeaderWithTip label="Note" tipKey="change_log_note" /></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {priceChangeLog.slice(0, 10).map((log) => (
                    <TableRow key={log.id}>
                      <TableCell className="text-gray-500 text-xs">
                        {formatDateTime(log.timestamp)}
                      </TableCell>
                      <TableCell>{log.user}</TableCell>
                      <TableCell>
                        <Badge variant={log.action === 'publish' ? 'default' : 'outline'} className="text-xs">
                          {log.action}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-mono text-sm">{log.priceId}</TableCell>
                      <TableCell>
                        {log.oldValue !== undefined && log.newValue !== undefined ? (
                          <span className="text-sm">
                            {typeof log.oldValue === 'number' ? formatCurrency(log.oldValue, 5) : log.oldValue}
                            {' → '}
                            {typeof log.newValue === 'number' ? formatCurrency(log.newValue, 5) : log.newValue}
                          </span>
                        ) : '—'}
                      </TableCell>
                      <TableCell className="text-gray-500 text-sm">{log.note}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'discounts' && (
        <div className="space-y-6">
          {/* Approval Thresholds */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5" />
                <HeaderWithTip label="Approval Thresholds" tipKey="approval_thresholds" />
              </CardTitle>
              <CardDescription>
                Discount limits by approval tier. These drive approval logic in Quotes.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead><HeaderWithTip label="Tier" tipKey="tier" /></TableHead>
                    <TableHead className="text-right"><HeaderWithTip label="Max Discount" tipKey="max_discount" className="justify-end" /></TableHead>
                    <TableHead className="text-right"><HeaderWithTip label="TCV Floor" tipKey="tcv_floor" className="justify-end" /></TableHead>
                    <TableHead><HeaderWithTip label="Secondary Approval" tipKey="secondary_approval" /></TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {approvalThresholds.map((threshold) => (
                    <TableRow key={threshold.id}>
                      <TableCell className="font-medium">{threshold.tierLabel}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Input
                            type="number"
                            value={threshold.maxDiscount}
                            onChange={(e) => updateApprovalThreshold(threshold.id, { maxDiscount: parseFloat(e.target.value) || 0 })}
                            className="w-20 text-right"
                          />
                          <span className="text-gray-500">%</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        {threshold.tcvFloor ? formatCurrency(threshold.tcvFloor, 0) : '—'}
                      </TableCell>
                      <TableCell>
                        {threshold.requiresSecondary ? (
                          <Badge variant="outline" className="text-xs">Required</Badge>
                        ) : (
                          <span className="text-gray-400">—</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Button size="sm" variant="ghost">
                          <Edit3 className="w-4 h-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Discount Floors */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                <HeaderWithTip label="Discount Floors" tipKey="discount_floors" />
              </CardTitle>
              <CardDescription>
                Minimum price or margin floors by scope. Violations require escalation.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead><HeaderWithTip label="Scope" tipKey="scope" /></TableHead>
                    <TableHead><HeaderWithTip label="Target" tipKey="target" /></TableHead>
                    <TableHead><HeaderWithTip label="Type" tipKey="type" /></TableHead>
                    <TableHead className="text-right"><HeaderWithTip label="Value" tipKey="value" className="justify-end" /></TableHead>
                    <TableHead><HeaderWithTip label="Status" tipKey="status" /></TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {discountFloors.map((floor) => (
                    <TableRow key={floor.id}>
                      <TableCell>
                        <Badge variant="outline" className="text-xs capitalize">{floor.scope}</Badge>
                      </TableCell>
                      <TableCell className="font-medium">
                        {floor.scopeName ?? 'All'}
                      </TableCell>
                      <TableCell>
                        {floor.type === 'min_price' ? 'Minimum Price' : 'Minimum Margin'}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Input
                            type="number"
                            step={floor.type === 'min_price' ? '0.001' : '1'}
                            value={floor.value}
                            onChange={(e) => updateDiscountFloor(floor.id, { value: parseFloat(e.target.value) || 0 })}
                            className="w-24 text-right"
                          />
                          <span className="text-gray-500">
                            {floor.type === 'min_price' ? '$' : '%'}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant={floor.enabled ? 'default' : 'outline'}
                          className={`text-xs cursor-pointer ${floor.enabled ? 'bg-green-100 text-green-800' : ''}`}
                          onClick={() => updateDiscountFloor(floor.id, { enabled: !floor.enabled })}
                        >
                          {floor.enabled ? 'Active' : 'Disabled'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Button size="sm" variant="ghost">
                          <Edit3 className="w-4 h-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <Button variant="outline" className="mt-4" size="sm">
                + Add Floor
              </Button>
            </CardContent>
          </Card>

          {/* Discount Schedules */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Layers className="w-5 h-5" />
                <HeaderWithTip label="Discount Schedules by Commit Level" tipKey="discount_schedules_commit" />
              </CardTitle>
              <CardDescription>
                Automatic discounts based on commitment amount (from Price Book)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {useStore.getState().discountSchedules.filter(ds => ds.type === 'commit_level').map((schedule) => (
                  <div key={schedule.id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-medium">{schedule.name}</h4>
                      <Badge variant="outline" className="text-xs">Floor: {schedule.floor}% margin</Badge>
                    </div>
                    <div className="grid grid-cols-6 gap-2">
                      {schedule.tiers.map((tier, i) => (
                        <div key={i} className="text-center p-2 bg-gray-50 rounded">
                          <div className="text-xs text-gray-500">
                            {tier.minCommit ? `$${formatNumber(tier.minCommit)}` : '$0'}
                            {tier.maxCommit ? ` - $${formatNumber(tier.maxCommit)}` : '+'}
                          </div>
                          <div className="font-semibold text-indigo-600">{tier.discountPercent}%</div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'costs' && (
        <div className="space-y-6">
          {/* GPU Costs */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calculator className="w-5 h-5" />
                <HeaderWithTip label="GPU Costs" tipKey="gpu_costs" />
              </CardTitle>
              <CardDescription>
                COGS per GPU hour and utilization assumptions (illustrative)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead><HeaderWithTip label="GPU Type" tipKey="gpu_type" /></TableHead>
                    <TableHead className="text-right"><HeaderWithTip label="Cost/Hour" tipKey="cost_per_hour" className="justify-end" /></TableHead>
                    <TableHead className="text-right"><HeaderWithTip label="Utilization" tipKey="utilization" className="justify-end" /></TableHead>
                    <TableHead className="text-right"><HeaderWithTip label="Effective Cost" tipKey="effective_cost" className="justify-end" /></TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {costSettings.gpuCosts.map((gpu) => (
                    <TableRow key={gpu.gpuType}>
                      <TableCell className="font-medium">{gpu.gpuType}</TableCell>
                      <TableCell className="text-right">
                        <Input
                          type="number"
                          step="0.01"
                          value={gpu.costPerHour}
                          onChange={(e) => updateGpuCost(gpu.gpuType, parseFloat(e.target.value) || 0)}
                          className="w-24 text-right"
                        />
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Input
                            type="number"
                            value={gpu.utilization}
                            onChange={(e) => updateGpuCost(gpu.gpuType, gpu.costPerHour, parseFloat(e.target.value) || 0)}
                            className="w-16 text-right"
                          />
                          <span className="text-gray-500">%</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right font-mono">
                        {formatCurrency(
                          effectiveGpuCogsPerHour(gpu.costPerHour, gpu.utilization),
                          2
                        )}
                      </TableCell>
                      <TableCell>
                        <Button size="sm" variant="ghost">
                          <Save className="w-4 h-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <GpuUtilizationMarginCard
            costPerHour={
              costSettings.gpuCosts.find((g) => g.gpuType === 'H100')?.costPerHour
            }
            badge="P2"
          />

          {/* Token Serving Costs */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="w-5 h-5" />
                <HeaderWithTip label="Token Serving Costs" tipKey="token_serving_costs" />
              </CardTitle>
              <CardDescription>
                Cost per 1M tokens by model (illustrative)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead><HeaderWithTip label="Model" tipKey="model" /></TableHead>
                    <TableHead className="text-right"><HeaderWithTip label="Input Cost/1M" tipKey="input_cost_per_1m" className="justify-end" /></TableHead>
                    <TableHead className="text-right"><HeaderWithTip label="Output Cost/1M" tipKey="output_cost_per_1m" className="justify-end" /></TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {costSettings.tokenServingCosts.map((model) => (
                    <TableRow key={model.model}>
                      <TableCell className="font-medium">{model.model}</TableCell>
                      <TableCell className="text-right">
                        <Input
                          type="number"
                          step="0.01"
                          value={model.inputCostPer1M}
                          onChange={(e) => updateTokenServingCost(model.model, parseFloat(e.target.value) || 0, model.outputCostPer1M)}
                          className="w-24 text-right"
                        />
                      </TableCell>
                      <TableCell className="text-right">
                        <Input
                          type="number"
                          step="0.01"
                          value={model.outputCostPer1M}
                          onChange={(e) => updateTokenServingCost(model.model, model.inputCostPer1M, parseFloat(e.target.value) || 0)}
                          className="w-24 text-right"
                        />
                      </TableCell>
                      <TableCell>
                        <Button size="sm" variant="ghost">
                          <Save className="w-4 h-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Overhead Allocation */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PieChart className="w-5 h-5" />
                <HeaderWithTip label="Overhead Allocation" tipKey="overhead_allocation" />
              </CardTitle>
              <CardDescription>
                Overhead percentage by product family (illustrative)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4">
                {costSettings.overheadAllocation.map((alloc) => (
                  <div key={alloc.productFamily} className="p-4 border rounded-lg">
                    <div className="text-sm text-gray-500 mb-1">
                      {PRODUCT_FAMILY_LABELS[alloc.productFamily] ?? alloc.productFamily}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-2xl font-bold">{alloc.overheadPercent}%</span>
                      <span className="text-gray-400">overhead</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Margin Floor */}
          <Card>
            <CardHeader>
              <CardTitle>
                <HeaderWithTip label="Default Margin Floor" tipKey="default_margin_floor" />
              </CardTitle>
              <CardDescription>
                Global minimum gross margin requirement
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <Input
                  type="number"
                  value={costSettings.defaultMarginFloor}
                  className="w-24 text-right text-xl font-bold"
                  readOnly
                />
                <span className="text-gray-500 text-lg">%</span>
                <span className="text-sm text-gray-500">
                  Deals below this margin require CFO approval
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'product-margin' && (
        <div className="space-y-6">
          {/* Margin Waterfall */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5" />
                <HeaderWithTip label="Margin Waterfall" tipKey="margin_waterfall" />
              </CardTitle>
              <CardDescription>
                From list revenue to gross margin (illustrative, all customers)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-end gap-2 h-64 mt-4">
                {waterfallData.map((item, i) => {
                  const maxValue = Math.max(...waterfallData.map(d => Math.abs(d.cumulative)));
                  const heightPercent = (Math.abs(item.cumulative) / maxValue) * 100;
                  const isDeduction = item.type === 'negative';
                  const tipKey = WATERFALL_TIP_KEYS[item.label];
                  
                  return (
                    <div key={item.label} className="flex-1 flex flex-col items-center">
                      <div className="text-xs text-gray-500 mb-1">
                        {item.value !== 0 && (
                          <span className={isDeduction ? 'text-red-600' : 'text-green-600'}>
                            {isDeduction ? '' : '+'}{formatCurrency(item.value, 0)}
                          </span>
                        )}
                      </div>
                      <div 
                        className={`w-full rounded-t transition-all ${
                          item.label === 'Gross Margin' 
                            ? item.cumulative >= 0 ? 'bg-green-500' : 'bg-red-500'
                            : item.type === 'negative' ? 'bg-red-400' : 'bg-indigo-500'
                        }`}
                        style={{ height: `${heightPercent}%`, minHeight: '20px' }}
                      />
                      <div className="text-xs font-medium mt-2 text-center">
                        {tipKey ? (
                          <HeaderWithTip label={item.label} tipKey={tipKey} className="justify-center" />
                        ) : (
                          item.label
                        )}
                      </div>
                      <div className="text-sm font-bold">{formatCurrency(item.cumulative, 0)}</div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Product Margin Table */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="w-5 h-5" />
                <HeaderWithTip label="Margin by SKU" tipKey="margin_by_sku" />
              </CardTitle>
              <CardDescription>
                Revenue, COGS, and gross margin by product (illustrative)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead><HeaderWithTip label="SKU" tipKey="sku" /></TableHead>
                    <TableHead><HeaderWithTip label="Family" tipKey="family" /></TableHead>
                    <TableHead className="text-right"><HeaderWithTip label="List Revenue" tipKey="list_revenue" className="justify-end" /></TableHead>
                    <TableHead className="text-right"><HeaderWithTip label="Realized" tipKey="realized" className="justify-end" /></TableHead>
                    <TableHead className="text-right"><HeaderWithTip label="Avg Discount" tipKey="avg_discount" className="justify-end" /></TableHead>
                    <TableHead className="text-right"><HeaderWithTip label="COGS" tipKey="cogs" className="justify-end" /></TableHead>
                    <TableHead className="text-right"><HeaderWithTip label="Gross Margin" tipKey="gross_margin" className="justify-end" /></TableHead>
                    <TableHead className="text-right"><HeaderWithTip label="Margin %" tipKey="margin_pct" className="justify-end" /></TableHead>
                    <TableHead><HeaderWithTip label="Status" tipKey="margin_status" /></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {productMarginData.map((row) => (
                    <TableRow key={row.sku}>
                      <TableCell className="font-medium">{row.sku}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs">
                          {PRODUCT_FAMILY_LABELS[row.productFamily] ?? row.productFamily}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">{formatCurrency(row.listRevenue)}</TableCell>
                      <TableCell className="text-right">{formatCurrency(row.realizedRevenue)}</TableCell>
                      <TableCell className="text-right">
                        <span className={row.avgDiscount > 20 ? 'text-orange-600' : 'text-gray-600'}>
                          {row.avgDiscount.toFixed(1)}%
                        </span>
                      </TableCell>
                      <TableCell className="text-right text-gray-500">{formatCurrency(row.cogs)}</TableCell>
                      <TableCell className="text-right font-medium">{formatCurrency(row.grossMargin)}</TableCell>
                      <TableCell className="text-right">
                        <span className={row.grossMarginPercent >= 50 ? 'text-green-600' : row.grossMarginPercent >= 35 ? 'text-yellow-600' : 'text-red-600'}>
                          {row.grossMarginPercent.toFixed(1)}%
                        </span>
                      </TableCell>
                      <TableCell>
                        {row.belowFloor ? (
                          <Badge variant="danger" className="text-xs">
                            <AlertTriangle className="w-3 h-3 mr-1" />
                            Below Floor
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-xs text-green-600">
                            <CheckCircle2 className="w-3 h-3 mr-1" />
                            OK
                          </Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'customer-margin' && (
        <div className="space-y-6">
          {/* Customer Summary */}
          <div className="grid grid-cols-4 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="text-sm text-gray-500">
                  <HeaderWithTip label="Total Customers" tipKey="total_customers" />
                </div>
                <div className="text-3xl font-bold">{customerUsageRecords.length}</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-sm text-gray-500">
                  <HeaderWithTip label="Total Revenue" tipKey="total_revenue_kpi" />
                </div>
                <div className="text-3xl font-bold">{formatCurrency(totals.totalRealized, 0)}</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-sm text-gray-500">
                  <HeaderWithTip label="Total Gross Margin" tipKey="total_gross_margin" />
                </div>
                <div className="text-3xl font-bold">{formatCurrency(totals.totalRealized - totals.totalCogs, 0)}</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-sm text-gray-500">
                  <HeaderWithTip label="Avg Margin %" tipKey="avg_margin_pct" />
                </div>
                <div className="text-3xl font-bold">
                  {((totals.totalRealized - totals.totalCogs) / totals.totalRealized * 100).toFixed(1)}%
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Customer Margin Table */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                <HeaderWithTip label="Customer Margin Analytics" tipKey="customer_margin_analytics" />
              </CardTitle>
              <CardDescription>
                Revenue, margin, and discount by customer (illustrative). Click to expand.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead></TableHead>
                    <TableHead><HeaderWithTip label="Customer" tipKey="customer" /></TableHead>
                    <TableHead><HeaderWithTip label="Segment" tipKey="segment" /></TableHead>
                    <TableHead className="text-right"><HeaderWithTip label="Revenue" tipKey="revenue" className="justify-end" /></TableHead>
                    <TableHead className="text-right"><HeaderWithTip label="COGS" tipKey="cogs" className="justify-end" /></TableHead>
                    <TableHead className="text-right"><HeaderWithTip label="Gross Margin" tipKey="gross_margin" className="justify-end" /></TableHead>
                    <TableHead className="text-right"><HeaderWithTip label="Margin %" tipKey="margin_pct" className="justify-end" /></TableHead>
                    <TableHead className="text-right"><HeaderWithTip label="Eff. Discount" tipKey="eff_discount" className="justify-end" /></TableHead>
                    <TableHead className="text-right"><HeaderWithTip label="Commit Util" tipKey="commit_util" className="justify-end" /></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {customerUsageRecords.map((customer) => (
                    <Fragment key={customer.customerId}>
                      <TableRow 
                        className="cursor-pointer hover:bg-gray-50"
                        onClick={() => setExpandedCustomer(
                          expandedCustomer === customer.customerId ? null : customer.customerId
                        )}
                      >
                        <TableCell>
                          {expandedCustomer === customer.customerId ? (
                            <ChevronDown className="w-4 h-4" />
                          ) : (
                            <ChevronRight className="w-4 h-4" />
                          )}
                        </TableCell>
                        <TableCell className="font-medium">{customer.customerName}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-xs capitalize">
                            {customer.segment.replace('_', '-')}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">{formatCurrency(customer.totalRealizedRevenue)}</TableCell>
                        <TableCell className="text-right text-gray-500">{formatCurrency(customer.totalCogs)}</TableCell>
                        <TableCell className="text-right font-medium">{formatCurrency(customer.grossMargin)}</TableCell>
                        <TableCell className="text-right">
                          <span className={customer.grossMarginPercent >= 50 ? 'text-green-600' : customer.grossMarginPercent >= 35 ? 'text-yellow-600' : 'text-red-600'}>
                            {customer.grossMarginPercent.toFixed(1)}%
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          {customer.effectiveDiscount > 0 ? (
                            <span className={customer.effectiveDiscount > 20 ? 'text-orange-600' : 'text-gray-600'}>
                              {customer.effectiveDiscount.toFixed(1)}%
                            </span>
                          ) : '—'}
                        </TableCell>
                        <TableCell className="text-right">
                          {customer.commitUtilization !== undefined ? (
                            <span className={customer.commitUtilization < 50 ? 'text-orange-600' : 'text-green-600'}>
                              {customer.commitUtilization.toFixed(0)}%
                            </span>
                          ) : '—'}
                        </TableCell>
                      </TableRow>
                      {expandedCustomer === customer.customerId && (
                        <TableRow>
                          <TableCell colSpan={9} className="bg-gray-50">
                            <div className="p-4">
                              <h4 className="font-medium mb-3">
                                <HeaderWithTip label="Products Used" tipKey="products_used" />
                              </h4>
                              <Table>
                                <TableHeader>
                                  <TableRow>
                                    <TableHead><HeaderWithTip label="SKU" tipKey="sku" /></TableHead>
                                    <TableHead><HeaderWithTip label="Family" tipKey="family" /></TableHead>
                                    <TableHead className="text-right"><HeaderWithTip label="Volume" tipKey="volume" className="justify-end" /></TableHead>
                                    <TableHead className="text-right"><HeaderWithTip label="List Revenue" tipKey="list_revenue" className="justify-end" /></TableHead>
                                    <TableHead className="text-right"><HeaderWithTip label="Realized" tipKey="realized" className="justify-end" /></TableHead>
                                    <TableHead className="text-right"><HeaderWithTip label="Discount" tipKey="discount" className="justify-end" /></TableHead>
                                    <TableHead className="text-right"><HeaderWithTip label="COGS" tipKey="cogs" className="justify-end" /></TableHead>
                                    <TableHead className="text-right"><HeaderWithTip label="Margin" tipKey="margin" className="justify-end" /></TableHead>
                                  </TableRow>
                                </TableHeader>
                                <TableBody>
                                  {customer.products.map((product, i) => {
                                    const margin = calculateGrossMargin(product.realizedRevenue, product.cogs);
                                    return (
                                      <TableRow key={i}>
                                        <TableCell>{product.sku}</TableCell>
                                        <TableCell className="text-xs text-gray-500">
                                          {PRODUCT_FAMILY_LABELS[product.productFamily]}
                                        </TableCell>
                                        <TableCell className="text-right">
                                          {formatNumber(product.volume)} {product.unit}
                                        </TableCell>
                                        <TableCell className="text-right">{formatCurrency(product.listRevenue)}</TableCell>
                                        <TableCell className="text-right">{formatCurrency(product.realizedRevenue)}</TableCell>
                                        <TableCell className="text-right">{product.discountPercent}%</TableCell>
                                        <TableCell className="text-right text-gray-500">{formatCurrency(product.cogs)}</TableCell>
                                        <TableCell className="text-right">
                                          <span className={margin.marginPercent >= 50 ? 'text-green-600' : margin.marginPercent >= 35 ? 'text-yellow-600' : 'text-red-600'}>
                                            {margin.marginPercent.toFixed(1)}%
                                          </span>
                                        </TableCell>
                                      </TableRow>
                                    );
                                  })}
                                </TableBody>
                              </Table>
                            </div>
                          </TableCell>
                        </TableRow>
                      )}
                    </Fragment>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'discount-analytics' && (
        <div className="space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-4 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="text-sm text-gray-500">
                  <HeaderWithTip label="Avg Discount (Enterprise)" tipKey="avg_discount_enterprise" />
                </div>
                <div className="text-3xl font-bold">
                  {discountAnalytics.leakageBySegment.find(s => s.segment === 'Enterprise')?.avgDiscount.toFixed(1)}%
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-sm text-gray-500">
                  <HeaderWithTip label="Out-of-Policy Deals" tipKey="out_of_policy_deals" />
                </div>
                <div className="text-3xl font-bold text-orange-600">
                  {discountAnalytics.byCustomer.filter(c => c.outOfPolicy).length}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-sm text-gray-500">
                  <HeaderWithTip label="Total Leakage" tipKey="total_leakage" />
                </div>
                <div className="text-3xl font-bold text-red-600">
                  {formatCurrency(discountAnalytics.leakageByRep.reduce((sum, r) => sum + r.leakageDollars, 0), 0)}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-sm text-gray-500">
                  <HeaderWithTip label="Self-Serve (No Discount)" tipKey="self_serve_no_discount" />
                </div>
                <div className="text-3xl font-bold text-green-600">
                  {discountAnalytics.byCustomer.filter(c => c.effectiveDiscount === 0).length}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Discount by Product */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="w-5 h-5" />
                <HeaderWithTip label="Discount by Product" tipKey="discount_by_product" />
              </CardTitle>
              <CardDescription>
                Average discount and distribution by SKU (illustrative)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="mb-3 flex flex-wrap items-center gap-3 text-xs text-gray-500">
                <span className="font-medium text-gray-600">Distribution buckets (box width = deal count):</span>
                {DISTRIBUTION_BUCKETS.map((bucket) => (
                  <span key={bucket.label} className="inline-flex items-center gap-1.5">
                    <span className={`inline-block h-3 w-3 rounded ${bucket.color}`} />
                    {bucket.label}
                  </span>
                ))}
              </div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead><HeaderWithTip label="SKU" tipKey="sku" /></TableHead>
                    <TableHead><HeaderWithTip label="Family" tipKey="family" /></TableHead>
                    <TableHead className="text-right"><HeaderWithTip label="Deals" tipKey="deals" className="justify-end" /></TableHead>
                    <TableHead className="text-right"><HeaderWithTip label="Avg Discount" tipKey="avg_discount" className="justify-end" /></TableHead>
                    <TableHead className="text-right"><HeaderWithTip label="Min" tipKey="min_discount" className="justify-end" /></TableHead>
                    <TableHead className="text-right"><HeaderWithTip label="Max" tipKey="max_discount_observed" className="justify-end" /></TableHead>
                    <TableHead className="text-right"><HeaderWithTip label="List Revenue" tipKey="list_revenue" className="justify-end" /></TableHead>
                    <TableHead className="text-right"><HeaderWithTip label="Realized" tipKey="realized" className="justify-end" /></TableHead>
                    <TableHead><HeaderWithTip label="Distribution" tipKey="distribution" /></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {discountAnalytics.byProduct.map((row) => (
                    <TableRow key={row.sku}>
                      <TableCell className="font-medium">{row.sku}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs">
                          {PRODUCT_FAMILY_LABELS[row.productFamily]}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">{row.dealCount}</TableCell>
                      <TableCell className="text-right">
                        <span className={row.avgDiscount > 20 ? 'text-orange-600 font-medium' : ''}>
                          {row.avgDiscount.toFixed(1)}%
                        </span>
                      </TableCell>
                      <TableCell className="text-right text-gray-500">{row.minDiscount}%</TableCell>
                      <TableCell className="text-right text-gray-500">{row.maxDiscount}%</TableCell>
                      <TableCell className="text-right">{formatCurrency(row.listRevenue)}</TableCell>
                      <TableCell className="text-right">{formatCurrency(row.realizedRevenue)}</TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          {row.discountDistribution.map((bucket, i) => (
                            <div
                              key={i}
                              className={`h-6 rounded flex items-center justify-center text-xs ${DISTRIBUTION_BUCKETS[i]?.color ?? 'bg-indigo-100'} ${i >= 3 ? 'text-white' : ''}`}
                              style={{ width: `${Math.max(bucket.count * 8, 16)}px` }}
                              title={`${bucket.bucket}: ${bucket.count} deals`}
                            >
                              {bucket.count > 0 ? bucket.count : ''}
                            </div>
                          ))}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Leakage by Rep */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                <HeaderWithTip label="Leakage by Rep" tipKey="leakage_by_rep" />
              </CardTitle>
              <CardDescription>
                Discount leakage (discount given beyond policy) by sales rep (illustrative)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead><HeaderWithTip label="Rep" tipKey="rep" /></TableHead>
                    <TableHead className="text-right"><HeaderWithTip label="Deals" tipKey="deals" className="justify-end" /></TableHead>
                    <TableHead className="text-right"><HeaderWithTip label="Avg Discount" tipKey="avg_discount" className="justify-end" /></TableHead>
                    <TableHead className="text-right"><HeaderWithTip label="Out-of-Policy" tipKey="out_of_policy" className="justify-end" /></TableHead>
                    <TableHead className="text-right"><HeaderWithTip label="Leakage $" tipKey="leakage_dollars" className="justify-end" /></TableHead>
                    <TableHead className="text-right"><HeaderWithTip label="Total Revenue" tipKey="total_revenue_rep" className="justify-end" /></TableHead>
                    <TableHead><HeaderWithTip label="Status" tipKey="status" /></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {discountAnalytics.leakageByRep.map((row) => (
                    <TableRow key={row.rep}>
                      <TableCell className="font-medium">{row.rep}</TableCell>
                      <TableCell className="text-right">{row.deals}</TableCell>
                      <TableCell className="text-right">
                        <span className={row.avgDiscount > 20 ? 'text-orange-600' : ''}>
                          {row.avgDiscount.toFixed(1)}%
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        {row.outOfPolicyDeals > 0 ? (
                          <span className="text-red-600 font-medium">{row.outOfPolicyDeals}</span>
                        ) : (
                          <span className="text-green-600">0</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        {row.leakageDollars > 0 ? (
                          <span className="text-red-600 font-medium">{formatCurrency(row.leakageDollars)}</span>
                        ) : (
                          <span className="text-green-600">$0</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">{formatCurrency(row.totalRevenue)}</TableCell>
                      <TableCell>
                        {row.leakageDollars > 0 ? (
                          <Badge variant="danger" className="text-xs">
                            <AlertTriangle className="w-3 h-3 mr-1" />
                            Review
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-xs text-green-600">
                            <CheckCircle2 className="w-3 h-3 mr-1" />
                            Compliant
                          </Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Out-of-Policy Deals */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-orange-500" />
                <HeaderWithTip label="Out-of-Policy Deals" tipKey="out_of_policy_deals" />
              </CardTitle>
              <CardDescription>
                Deals that exceeded discount policy (illustrative)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead><HeaderWithTip label="Customer" tipKey="customer" /></TableHead>
                    <TableHead><HeaderWithTip label="Segment" tipKey="segment" /></TableHead>
                    <TableHead><HeaderWithTip label="Rep" tipKey="rep" /></TableHead>
                    <TableHead className="text-right"><HeaderWithTip label="Deal Size" tipKey="deal_size" className="justify-end" /></TableHead>
                    <TableHead className="text-right"><HeaderWithTip label="Discount" tipKey="discount" className="justify-end" /></TableHead>
                    <TableHead><HeaderWithTip label="Reason" tipKey="reason" /></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {discountAnalytics.byCustomer.filter(c => c.outOfPolicy).map((customer) => (
                    <TableRow key={customer.customerId}>
                      <TableCell className="font-medium">{customer.customerName}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs capitalize">
                          {customer.segment}
                        </Badge>
                      </TableCell>
                      <TableCell>{customer.rep ?? '—'}</TableCell>
                      <TableCell className="text-right">{formatCurrency(customer.dealSize)}</TableCell>
                      <TableCell className="text-right">
                        <span className="text-red-600 font-medium">{customer.effectiveDiscount}%</span>
                      </TableCell>
                      <TableCell className="text-orange-600 text-sm">{customer.policyReason}</TableCell>
                    </TableRow>
                  ))}
                  {discountAnalytics.byCustomer.filter(c => c.outOfPolicy).length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-gray-500 py-8">
                        No out-of-policy deals found
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      )}

      <p className="text-xs text-gray-400 mt-8 text-center">
        Analytics data is illustrative. Costs are invented for demonstration purposes.
      </p>
    </div>
  );
}

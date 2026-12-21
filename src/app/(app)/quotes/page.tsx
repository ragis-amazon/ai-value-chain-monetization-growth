'use client';

import { useState, useMemo } from 'react';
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
import {
  formatCurrency,
  buildProductCatalog,
  getGroupedCatalog,
  calculateQuoteLineTotal,
  calculateQuoteTotals,
  applyDiscountWithFloor,
  CatalogProduct,
} from '@/lib/data';
import { formatDate, formatDateTime } from '@/lib/dates';
import {
  Plus,
  FileText,
  AlertTriangle,
  CheckCircle2,
  PenLine,
  Send,
  Trash2,
  Copy,
  TrendingUp,
  Lightbulb,
  RefreshCw,
  ArrowUpRight,
  Search,
} from 'lucide-react';
import type { Quote, QuoteLineItem, ProductLine } from '@/lib/types';
import { HeaderWithTip } from '@/components/info-tip';

export default function QuotesPage() {
  const {
    customers,
    contracts,
    customerUsageRecords,
    prices,
    plans,
    quotes,
    currentQuote,
    batchEnabled,
    approvalThresholds,
    discountFloors,
    createQuote,
    updateQuote,
    submitQuoteForApproval,
    approveQuote,
    rejectQuote,
    signQuote,
    completeStep,
  } = useStore();

  // Drive quote approval from Pricing Admin settings (single source of truth)
  const discountThreshold = approvalThresholds.find((t) => t.tier === 'manager')?.maxDiscount ?? 20;
  const marginFloor = discountFloors.find((f) => f.enabled && f.scope === 'global' && f.type === 'min_margin')?.value ?? 35;

  const [showQuoteBuilder, setShowQuoteBuilder] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFamily, setSelectedFamily] = useState<string>('all');
  const [approvalComment, setApprovalComment] = useState('');
  const [listRejectComments, setListRejectComments] = useState<Record<string, string>>({});

  const enterpriseCustomers = customers.filter((c) => c.segment === 'enterprise' || c.segment === 'startup');

  const renewalRows = useMemo(
    () =>
      contracts
        .filter((c) => c.status === 'active')
        .map((contract) => ({
          contract,
          customer: customers.find((cu) => cu.id === contract.customerId),
        }))
        .filter((row): row is typeof row & { customer: NonNullable<typeof row.customer> } => !!row.customer),
    [contracts, customers]
  );

  const expansionRows = useMemo(() => {
    return customers
      .filter((c) => c.segment === 'startup' || c.segment === 'enterprise')
      .map((customer) => {
        const contract = contracts.find((c) => c.customerId === customer.id);
        const usage = customerUsageRecords.find((u) => u.customerId === customer.id);
        const commitAmount = contract?.commitAmount ?? usage?.commitAmount;
        const commitUsed = contract?.commitUsed ?? usage?.commitUsed;
        const commitPct =
          usage?.commitUtilization ??
          (commitAmount && commitAmount > 0 && commitUsed != null
            ? Math.round((commitUsed / commitAmount) * 100)
            : null);
        return { customer, commitPct, commitAmount };
      })
      .filter(
        (row) =>
          row.commitPct != null ||
          /dataflow/i.test(row.customer.name)
      );
  }, [customers, contracts, customerUsageRecords]);

  const startupCustomers = useMemo(
    () => customers.filter((c) => c.segment === 'startup'),
    [customers]
  );

  // Build product catalog
  const catalog = useMemo(() => buildProductCatalog(prices, batchEnabled), [prices, batchEnabled]);
  const groupedCatalog = useMemo(() => getGroupedCatalog(catalog), [catalog]);
  const productFamilies = useMemo(() => ['all', ...Array.from(groupedCatalog.keys())], [groupedCatalog]);

  // Filter catalog by search and family
  const filteredCatalog = useMemo(() => {
    return catalog.filter(item => {
      const matchesSearch = searchTerm === '' || 
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.sku.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesFamily = selectedFamily === 'all' || item.productFamilyLabel === selectedFamily;
      return matchesSearch && matchesFamily;
    });
  }, [catalog, searchTerm, selectedFamily]);

  const handleCreateQuote = (customerId: string) => {
    const customer = customers.find((c) => c.id === customerId);
    if (customer) {
      createQuote(customerId, customer.name);
      setShowQuoteBuilder(true);
      completeStep('step-2');
    }
  };

  const handleAddLineItem = (product: CatalogProduct) => {
    if (!currentQuote) return;

    const { netPrice, total } = calculateQuoteLineTotal(
      product.defaultQuantity ?? 1,
      product.listPrice,
      0,
      product.hasTerms ? currentQuote.commitTermMonths : undefined
    );

    const newItem: QuoteLineItem = {
      id: Math.random().toString(36).substring(7),
      type: product.productFamily === 'commit' ? 'commit' : 
            product.productFamily === 'reserved' ? 'reserved' :
            product.productFamily === 'bundle' ? 'bundle' : 'product',
      productFamily: product.productFamily as ProductLine | 'commit' | 'reserved' | 'bundle',
      priceId: product.priceId,
      sku: product.sku,
      name: product.name,
      quantity: product.defaultQuantity ?? 1,
      unit: product.unit,
      termMonths: product.hasTerms ? currentQuote.commitTermMonths : undefined,
      listPrice: product.listPrice,
      discountPercent: 0,
      netPrice,
      total,
      cogs: product.cogs,
    };

    const updatedLineItems = [...currentQuote.lineItems, newItem];
    recalculateQuote(updatedLineItems, currentQuote.discountPercent, currentQuote.commitTermMonths);
    setSearchTerm('');
  };

  const handleUpdateLineItem = (itemId: string, field: string, value: number) => {
    if (!currentQuote) return;

    const updatedLineItems = currentQuote.lineItems.map(item => {
      if (item.id !== itemId) return item;

      const updated = { ...item, [field]: value };

      // Cap line discount so SKU stays at/above the margin floor when COGS is known
      if (field === 'discountPercent' && updated.cogs != null && updated.cogs > 0) {
        const capped = applyDiscountWithFloor(
          updated.listPrice,
          updated.discountPercent,
          marginFloor,
          updated.cogs
        );
        updated.discountPercent = Math.round(capped.actualDiscount * 10) / 10;
      }
      
      // Recalculate line totals
      const { netPrice, total } = calculateQuoteLineTotal(
        updated.quantity,
        updated.listPrice,
        updated.discountPercent,
        updated.termMonths
      );
      
      return { ...updated, netPrice, total };
    });

    recalculateQuote(updatedLineItems, currentQuote.discountPercent, currentQuote.commitTermMonths);
  };

  const handleRemoveLineItem = (itemId: string) => {
    if (!currentQuote) return;
    const updatedLineItems = currentQuote.lineItems.filter(item => item.id !== itemId);
    recalculateQuote(updatedLineItems, currentQuote.discountPercent, currentQuote.commitTermMonths);
  };

  const handleDuplicateLineItem = (itemId: string) => {
    if (!currentQuote) return;
    const item = currentQuote.lineItems.find(i => i.id === itemId);
    if (!item) return;

    const duplicate: QuoteLineItem = {
      ...item,
      id: Math.random().toString(36).substring(7),
    };

    const updatedLineItems = [...currentQuote.lineItems, duplicate];
    recalculateQuote(updatedLineItems, currentQuote.discountPercent, currentQuote.commitTermMonths);
  };

  const handleUpdateOverallDiscount = (discount: number) => {
    if (!currentQuote) return;
    recalculateQuote(currentQuote.lineItems, discount, currentQuote.commitTermMonths);
  };

  const handleUpdateCommitTerm = (months: number) => {
    if (!currentQuote) return;
    
    // Update term months for applicable line items
    const updatedLineItems = currentQuote.lineItems.map(item => {
      if (item.termMonths !== undefined) {
        const { netPrice, total } = calculateQuoteLineTotal(
          item.quantity,
          item.listPrice,
          item.discountPercent,
          months
        );
        return { ...item, termMonths: months, netPrice, total };
      }
      return item;
    });
    
    recalculateQuote(updatedLineItems, currentQuote.discountPercent, months);
  };

  const recalculateQuote = (lineItems: QuoteLineItem[], overallDiscount: number, commitTermMonths: number) => {
    const totals = calculateQuoteTotals(
      lineItems.map(li => ({
        listPrice: li.listPrice,
        quantity: li.quantity,
        discountPercent: li.discountPercent,
        total: li.total,
        termMonths: li.termMonths,
        cogs: li.cogs,
      })),
      overallDiscount,
      lineItems.filter(li => li.type === 'commit').reduce((sum, li) => sum + li.total, 0),
      discountThreshold,
      marginFloor
    );

    const commitAmount = lineItems
      .filter(li => li.type === 'commit')
      .reduce((sum, li) => sum + li.total, 0);

    const reservedGPUs = lineItems
      .filter(li => li.type === 'reserved')
      .map(li => ({
        type: li.sku?.replace('reserved_', '') ?? 'H100',
        count: li.quantity,
        region: 'us-east',
      }));

    updateQuote({
      ...currentQuote!,
      lineItems,
      discountPercent: overallDiscount,
      commitTermMonths,
      commitAmount,
      reservedGPUs,
      totalContractValue: totals.tcv,
      marginPercent: totals.marginPercent,
      approvalRequired: totals.approvalRequired,
      approvalReason: totals.approvalReasons.join('; '),
    });
  };

  const handleLoadDemoQuote = () => {
    if (!currentQuote) return;

    // Create a realistic multi-line enterprise deal
    const demoLines: QuoteLineItem[] = [
      {
        id: 'demo-1',
        type: 'commit',
        productFamily: 'commit',
        priceId: 'commit-1200000',
        sku: 'commit_annual',
        name: 'Annual Committed Spend - Year 1',
        quantity: 1,
        unit: 'year',
        termMonths: 24,
        listPrice: 600000,
        discountPercent: 0,
        netPrice: 600000,
        total: 600000,
      },
      {
        id: 'demo-2',
        type: 'commit',
        productFamily: 'commit',
        priceId: 'commit-1200000-y2',
        sku: 'commit_annual',
        name: 'Annual Committed Spend - Year 2 (Ramp)',
        quantity: 1,
        unit: 'year',
        termMonths: 24,
        listPrice: 650000,
        discountPercent: 0,
        netPrice: 650000,
        total: 650000,
      },
      {
        id: 'demo-3',
        type: 'reserved',
        productFamily: 'reserved' as 'reserved',
        priceId: 'gpu-h100',
        sku: 'reserved_H100',
        name: 'Reserved H100 Capacity',
        quantity: 8,
        unit: 'GPU/month',
        termMonths: 24,
        listPrice: 4680,
        discountPercent: 15,
        netPrice: 3978,
        total: 8 * 3978 * 2,
        cogs: 2808,
      },
      {
        id: 'demo-4',
        type: 'product',
        productFamily: 'model_apis',
        priceId: 'model-glm53-in',
        sku: 'glm_5_3',
        name: 'GLM-5.3 Input',
        quantity: 500,
        unit: 'M tokens',
        listPrice: 1.40,
        discountPercent: 18,
        netPrice: 1.148,
        total: 574,
        cogs: 0.56,
      },
      {
        id: 'demo-5',
        type: 'product',
        productFamily: 'model_apis',
        priceId: 'model-glm53-out',
        sku: 'glm_5_3',
        name: 'GLM-5.3 Output',
        quantity: 100,
        unit: 'M tokens',
        listPrice: 4.40,
        discountPercent: 18,
        netPrice: 3.608,
        total: 360.8,
        cogs: 1.76,
      },
      {
        id: 'demo-6',
        type: 'product',
        productFamily: 'dedicated_inference',
        priceId: 'gpu-a100',
        sku: 'A100',
        name: 'A100 80 GiB (On-demand)',
        quantity: 200,
        unit: 'GPU-hours',
        listPrice: 4.00,
        discountPercent: 20,
        netPrice: 3.20,
        total: 640,
        cogs: 2.40,
      },
      {
        id: 'demo-7',
        type: 'product',
        productFamily: 'training',
        priceId: 'train-b200',
        sku: 'B200',
        name: 'B200 Training',
        quantity: 100,
        unit: 'GPU-hours',
        listPrice: 9.98,
        discountPercent: 15,
        netPrice: 8.48,
        total: 848,
        cogs: 6.00,
      },
    ];

    recalculateQuote(demoLines, 5, 24);
  };

  const statusColors = {
    draft: 'bg-gray-100 text-gray-700',
    pending_approval: 'bg-yellow-100 text-yellow-700',
    approved: 'bg-green-100 text-green-700',
    rejected: 'bg-red-100 text-red-700',
    signed: 'bg-indigo-100 text-indigo-700',
  };

  // Calculate quote totals for display
  const quoteTotals = useMemo(() => {
    if (!currentQuote) return null;
    return calculateQuoteTotals(
      currentQuote.lineItems.map(li => ({
        listPrice: li.listPrice,
        quantity: li.quantity,
        discountPercent: li.discountPercent,
        total: li.total,
        termMonths: li.termMonths,
        cogs: li.cogs,
      })),
      currentQuote.discountPercent,
      currentQuote.commitAmount,
      discountThreshold,
      marginFloor
    );
  }, [currentQuote, discountThreshold, marginFloor]);

  return (
    <div className="p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Custom Quotes (CPQ)</h1>
          <p className="text-gray-500 mt-1">
            Build enterprise quotes with multiple line items, commits, reserved capacity, and volume discounts
          </p>
        </div>
        {!showQuoteBuilder && (
          <div className="w-64">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              <HeaderWithTip label="Create Quote for" tipKey="customer" />
            </label>
            <Select
              options={[
                { value: '', label: 'Select customer...' },
                ...enterpriseCustomers.map((c) => ({ value: c.id, label: c.name })),
              ]}
              onChange={(e) => {
                if (e.target.value) {
                  handleCreateQuote(e.target.value);
                }
              }}
              className="w-64"
            />
          </div>
        )}
      </div>

      {/* P1: Renewals & Expansions */}
      {!showQuoteBuilder && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <RefreshCw className="w-5 h-5" />
              <HeaderWithTip label="Renewals & Expansions" tipKey="renewals_expansions" />
              <Badge variant="proposed" className="text-xs">P1</Badge>
            </CardTitle>
            <CardDescription>Amendment, co-term, and overage upsell opportunities</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="border rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <RefreshCw className="w-4 h-4 text-orange-500" />
                  <h4 className="font-medium">
                    <HeaderWithTip label="Upcoming Renewals" tipKey="upcoming_renewals" />
                  </h4>
                </div>
                <div className="space-y-2">
                  {renewalRows.length === 0 ? (
                    <p className="text-xs text-gray-500">No active contracts</p>
                  ) : (
                    renewalRows.map(({ contract, customer }) => (
                      <div key={contract.id} className="p-3 bg-orange-50 rounded-lg">
                        <p className="text-sm font-medium">{customer.name}</p>
                        <p className="text-xs text-gray-500">
                          Expires: {formatDate(contract.endDate)}
                        </p>
                        <p className="text-xs text-orange-600 mt-1">
                          {formatCurrency(contract.commitAmount)} commit, {contract.discountPercent}% discount
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="border rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <ArrowUpRight className="w-4 h-4 text-green-500" />
                  <h4 className="font-medium">
                    <HeaderWithTip label="Expansion Opportunities" tipKey="expansion_opportunities" />
                  </h4>
                </div>
                <div className="space-y-2">
                  {expansionRows.length === 0 ? (
                    <p className="text-xs text-gray-500">No expansion signals</p>
                  ) : (
                    expansionRows.map(({ customer, commitPct, commitAmount }) => (
                      <div key={customer.id} className="p-3 bg-green-50 rounded-lg">
                        <p className="text-sm font-medium">{customer.name}</p>
                        <p className="text-xs text-gray-500">
                          {commitPct != null
                            ? `Usage at ${Math.round(commitPct)}% of commit`
                            : commitAmount
                              ? `Commit ${formatCurrency(commitAmount)}`
                              : `${customer.segment} account — commit expansion candidate`}
                        </p>
                        <p className="text-xs text-green-600 mt-1">Overage upsell opportunity</p>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="border rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <FileText className="w-4 h-4 text-amber-600" />
                  <h4 className="font-medium">
                    <HeaderWithTip label="Co-term Amendments" tipKey="coterm_amendments" />
                  </h4>
                </div>
                <div className="space-y-2">
                  {startupCustomers.length === 0 ? (
                    <p className="text-xs text-gray-500">No startup customers</p>
                  ) : (
                    startupCustomers.map((customer) => {
                      const contract = contracts.find((c) => c.customerId === customer.id);
                      return (
                        <div key={customer.id} className="p-3 bg-amber-50 rounded-lg">
                          <p className="text-sm font-medium">{customer.name}</p>
                          <p className="text-xs text-gray-500">Add H100 reserved capacity</p>
                          <p className="text-xs text-amber-700 mt-1">
                            {contract
                              ? `Co-term with existing contract (ends ${formatDate(contract.endDate)})`
                              : 'Co-term with new or existing agreement'}
                          </p>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-4 text-center">
              Renewals derived from store customers and contracts.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Existing Quotes */}
      {quotes.length > 0 && !showQuoteBuilder && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>
              <HeaderWithTip label="Recent Quotes" tipKey="recent_quotes" />
            </CardTitle>
            {quotes.some((q) => q.id === 'quote-megacorp-seed') && (
              <CardDescription>
                Or open the seeded MegaCorp deal below
              </CardDescription>
            )}
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead><HeaderWithTip label="Quote ID" tipKey="quote_id" /></TableHead>
                  <TableHead><HeaderWithTip label="Customer" tipKey="customer" /></TableHead>
                  <TableHead><HeaderWithTip label="Lines" tipKey="lines" /></TableHead>
                  <TableHead><HeaderWithTip label="TCV" tipKey="tcv" /></TableHead>
                  <TableHead><HeaderWithTip label="Discount" tipKey="discount" /></TableHead>
                  <TableHead><HeaderWithTip label="Status" tipKey="status" /></TableHead>
                  <TableHead><HeaderWithTip label="Actions" tipKey="actions" /></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {quotes.map((quote) => (
                  <TableRow key={quote.id}>
                    <TableCell className="font-mono text-sm">{quote.id.slice(0, 8)}</TableCell>
                    <TableCell>{quote.customerName}</TableCell>
                    <TableCell>{quote.lineItems.length} items</TableCell>
                    <TableCell>{formatCurrency(quote.totalContractValue)}</TableCell>
                    <TableCell>{quote.discountPercent}%</TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[quote.status]}`}>
                        {quote.status.replace('_', ' ')}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-2 min-w-[220px]">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            updateQuote(quote);
                            setShowQuoteBuilder(true);
                            setApprovalComment(quote.approvalComment ?? '');
                          }}
                        >
                          Open
                        </Button>
                        {quote.status === 'pending_approval' && (
                          <>
                            <textarea
                              className="w-full text-xs border border-gray-200 rounded-md p-2"
                              rows={2}
                              placeholder="Approval / rejection comment"
                              value={listRejectComments[quote.id] ?? ''}
                              onChange={(e) =>
                                setListRejectComments((prev) => ({
                                  ...prev,
                                  [quote.id]: e.target.value,
                                }))
                              }
                            />
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="success"
                                onClick={() => {
                                  approveQuote(quote.id, listRejectComments[quote.id] || undefined);
                                  setListRejectComments((prev) => {
                                    const next = { ...prev };
                                    delete next[quote.id];
                                    return next;
                                  });
                                }}
                              >
                                Approve
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  const comment = listRejectComments[quote.id]?.trim();
                                  if (!comment) return;
                                  rejectQuote(quote.id, comment);
                                  setListRejectComments((prev) => {
                                    const next = { ...prev };
                                    delete next[quote.id];
                                    return next;
                                  });
                                }}
                              >
                                Reject
                              </Button>
                            </div>
                          </>
                        )}
                        {quote.status === 'approved' && (
                          <Button size="sm" onClick={() => signQuote(quote.id)}>
                            Sign
                          </Button>
                        )}
                        {quote.approvalComment && (
                          <p className="text-xs text-gray-500 max-w-[200px]">
                            <HeaderWithTip label="Comment" tipKey="approval_comment" />: {quote.approvalComment}
                          </p>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Quote Builder */}
      {showQuoteBuilder && currentQuote && (
        <div className="space-y-6">
          {/* Header */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">
                    Quote for {currentQuote.customerName}
                  </h2>
                  <p className="text-sm text-gray-500">
                    Quote ID: {currentQuote.id} • {currentQuote.lineItems.length} line items
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusColors[currentQuote.status]}`}>
                    {currentQuote.status.replace('_', ' ')}
                  </span>
                  <Button variant="outline" onClick={() => setShowQuoteBuilder(false)}>
                    Cancel
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Add Line Item */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus className="w-5 h-5" />
                <HeaderWithTip label="Add Line Item" tipKey="add_line_item" />
              </CardTitle>
              <CardDescription>Search and select products from the price book</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-4 mb-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    placeholder="Search products by name or SKU..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Select
                  options={productFamilies.map(f => ({ value: f, label: f === 'all' ? 'All Categories' : f }))}
                  value={selectedFamily}
                  onChange={(e) => setSelectedFamily(e.target.value)}
                  className="w-64"
                />
              </div>

              {searchTerm && filteredCatalog.length > 0 && (
                <div className="border rounded-lg max-h-64 overflow-auto">
                  {Array.from(getGroupedCatalog(filteredCatalog).entries()).map(([family, products]) => (
                    <div key={family}>
                      <div className="px-3 py-2 bg-gray-50 text-xs font-semibold text-gray-600 uppercase tracking-wide sticky top-0">
                        {family}
                      </div>
                      {products.map(product => (
                        <button
                          key={product.id}
                          onClick={() => handleAddLineItem(product)}
                          className="w-full px-3 py-2 text-left hover:bg-indigo-50 flex items-center justify-between border-b last:border-b-0"
                        >
                          <div>
                            <span className="font-medium">{product.name}</span>
                            <span className="text-xs text-gray-500 ml-2">{product.sku}</span>
                          </div>
                          <div className="text-right">
                            <span className="text-sm font-medium">{formatCurrency(product.listPrice)}</span>
                            <span className="text-xs text-gray-500 ml-1">/{product.unit}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  ))}
                </div>
              )}

              {/* Quick add buttons */}
              <div className="flex flex-wrap gap-2 mt-4">
                <span className="text-sm text-gray-500">Quick add:</span>
                {catalog.filter(p => ['commit_500000', 'reserved_H100', 'glm_5_3', 'H100'].includes(p.sku) && p.productFamily !== 'bundle').slice(0, 5).map(product => (
                  <Button
                    key={product.id}
                    size="sm"
                    variant="outline"
                    onClick={() => handleAddLineItem(product)}
                  >
                    <Plus className="w-3 h-3 mr-1" />
                    {product.name.split(' ').slice(0, 2).join(' ')}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Line Items Table */}
          <Card>
            <CardHeader>
              <CardTitle>
                <HeaderWithTip label={`Line Items (${currentQuote.lineItems.length})`} tipKey="line_items" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              {currentQuote.lineItems.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <FileText className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p>No line items yet. Use the search above to add products.</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[250px]"><HeaderWithTip label="Product" tipKey="product" /></TableHead>
                      <TableHead className="text-right w-[100px]"><HeaderWithTip label="Quantity" tipKey="quantity" className="justify-end" /></TableHead>
                      <TableHead className="w-[80px]"><HeaderWithTip label="Unit" tipKey="unit" /></TableHead>
                      <TableHead className="text-right w-[80px]"><HeaderWithTip label="Term" tipKey="term" className="justify-end" /></TableHead>
                      <TableHead className="text-right w-[100px]"><HeaderWithTip label="List Price" tipKey="list_price" className="justify-end" /></TableHead>
                      <TableHead className="text-right w-[80px]"><HeaderWithTip label="Disc %" tipKey="disc_pct" className="justify-end" /></TableHead>
                      <TableHead className="text-right w-[100px]"><HeaderWithTip label="Net Price" tipKey="net_price" className="justify-end" /></TableHead>
                      <TableHead className="text-right w-[120px]"><HeaderWithTip label="Line Total" tipKey="line_total" className="justify-end" /></TableHead>
                      <TableHead className="w-[80px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {currentQuote.lineItems.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell>
                          <div>
                            <span className="font-medium">{item.name}</span>
                            <div className="flex gap-1 mt-1">
                              <Badge variant="outline" className="text-xs">{item.productFamily}</Badge>
                              {item.type === 'commit' && <Badge variant="success" className="text-xs">Commit</Badge>}
                              {item.type === 'reserved' && <Badge variant="default" className="text-xs">Reserved</Badge>}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <Input
                            type="number"
                            min="1"
                            value={item.quantity}
                            onChange={(e) => handleUpdateLineItem(item.id, 'quantity', parseInt(e.target.value) || 1)}
                            className="w-20 text-right"
                          />
                        </TableCell>
                        <TableCell className="text-sm text-gray-500">{item.unit}</TableCell>
                        <TableCell className="text-right">
                          {item.termMonths !== undefined ? (
                            <span className="text-sm">{item.termMonths}mo</span>
                          ) : (
                            <span className="text-gray-400">-</span>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          {formatCurrency(item.listPrice)}
                        </TableCell>
                        <TableCell className="text-right">
                          <Input
                            type="number"
                            min="0"
                            max="50"
                            value={item.discountPercent}
                            onChange={(e) => handleUpdateLineItem(item.id, 'discountPercent', parseInt(e.target.value) || 0)}
                            className="w-16 text-right"
                          />
                        </TableCell>
                        <TableCell className="text-right">
                          <span className={item.discountPercent > 0 ? 'text-green-600' : ''}>
                            {formatCurrency(item.netPrice)}
                          </span>
                        </TableCell>
                        <TableCell className="text-right font-semibold">
                          {formatCurrency(item.total)}
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleDuplicateLineItem(item.id)}
                              title="Duplicate"
                            >
                              <Copy className="w-4 h-4 text-gray-400" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleRemoveLineItem(item.id)}
                              title="Remove"
                            >
                              <Trash2 className="w-4 h-4 text-red-500" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>

          <div className="grid grid-cols-3 gap-6">
            {/* Contract Terms */}
            <Card>
              <CardHeader>
                <CardTitle>
                  <HeaderWithTip label="Contract Terms" tipKey="contract_terms" />
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <HeaderWithTip label="Contract Term" tipKey="contract_term" />
                  </label>
                  <Select
                    options={[
                      { value: '12', label: '12 months' },
                      { value: '24', label: '24 months' },
                      { value: '36', label: '36 months' },
                    ]}
                    value={currentQuote.commitTermMonths.toString()}
                    onChange={(e) => handleUpdateCommitTerm(parseInt(e.target.value))}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <HeaderWithTip label="Overall Discount %" tipKey="overall_discount" />
                  </label>
                  <Input
                    type="number"
                    min="0"
                    max="50"
                    value={currentQuote.discountPercent}
                    onChange={(e) => handleUpdateOverallDiscount(parseInt(e.target.value) || 0)}
                  />
                  <p className="text-xs text-gray-500 mt-1">Applied after line-level discounts</p>
                </div>
              </CardContent>
            </Card>

            {/* Deal Economics */}
            <Card>
              <CardHeader>
                <CardTitle>
                  <HeaderWithTip label="Deal Economics" tipKey="deal_economics" />
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {quoteTotals && (
                  <>
                    <div className="flex justify-between">
                      <span className="text-gray-500">
                        <HeaderWithTip label="Subtotal (List)" tipKey="subtotal_list" />
                      </span>
                      <span className="font-medium">{formatCurrency(quoteTotals.subtotal)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">
                        <HeaderWithTip label="Total Discounts" tipKey="total_discounts" />
                      </span>
                      <span className="font-medium text-green-600">-{formatCurrency(quoteTotals.totalDiscount)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">
                        <HeaderWithTip label="Blended Discount" tipKey="blended_discount" />
                      </span>
                      <span className={`font-medium ${quoteTotals.blendedDiscount > 20 ? 'text-orange-600' : 'text-green-600'}`}>
                        {quoteTotals.blendedDiscount.toFixed(1)}%
                      </span>
                    </div>
                    <div className="border-t pt-3 flex justify-between">
                      <span className="font-semibold">
                        <HeaderWithTip label="Total Contract Value" tipKey="tcv" />
                      </span>
                      <span className="font-bold text-lg">{formatCurrency(quoteTotals.tcv)}</span>
                    </div>
                    <div className="border-t pt-3">
                      <div className="flex justify-between mb-2">
                        <span className="text-gray-500">
                          <HeaderWithTip label="Est. Margin" tipKey="est_margin" />
                        </span>
                        <span className={`font-medium ${quoteTotals.marginPercent < 35 ? 'text-red-600' : quoteTotals.marginPercent < 50 ? 'text-yellow-600' : 'text-green-600'}`}>
                          {quoteTotals.marginPercent}%
                        </span>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${quoteTotals.marginPercent < 35 ? 'bg-red-500' : quoteTotals.marginPercent < 50 ? 'bg-yellow-500' : 'bg-green-500'}`}
                          style={{ width: `${quoteTotals.marginPercent}%` }}
                        />
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        Floor {marginFloor}%. Line discounts are capped per SKU so COGS-based margin stays at/above the floor.
                      </p>
                      {quoteTotals.marginPercent < marginFloor && (
                        <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3" />
                          Below floor — approval required
                        </p>
                      )}
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            {/* Approval & Actions */}
            <div className="space-y-4">
              {/* Approval Status */}
              <Card className={currentQuote.approvalRequired ? 'ring-2 ring-yellow-400' : ''}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    {currentQuote.approvalRequired ? (
                      <>
                        <AlertTriangle className="w-5 h-5 text-yellow-500" />
                        <HeaderWithTip label="Approval Required" tipKey="approval_required" />
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-5 h-5 text-green-500" />
                        <HeaderWithTip label="Auto-Approved" tipKey="approval_required" />
                      </>
                    )}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {currentQuote.approvalRequired ? (
                    <div className="space-y-3">
                      {currentQuote.approvalReason?.split('; ').map((reason, i) => (
                        <p key={i} className="text-sm text-yellow-700 bg-yellow-50 p-2 rounded">
                          {reason}
                        </p>
                      ))}
                      <p className="text-xs text-gray-500">Routes to: Deal Desk, Finance</p>
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500">
                      This quote is within standard thresholds and can be submitted directly.
                    </p>
                  )}
                </CardContent>
              </Card>

              {/* P2: Deal Guidance */}
              {currentQuote.dealGuidance && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Lightbulb className="w-5 h-5 text-amber-500" />
                      <HeaderWithTip label="Deal Guidance" tipKey="deal_guidance" />
                      <Badge variant="proposed" className="text-xs">P2</Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="p-3 bg-amber-50 rounded-lg">
                      <p className="text-sm font-medium text-amber-900">
                        Suggested: {currentQuote.dealGuidance.suggestedDiscountMin}% - {currentQuote.dealGuidance.suggestedDiscountMax}%
                      </p>
                      <p className="text-xs text-amber-700 mt-1">
                        {currentQuote.dealGuidance.confidence}% confidence
                      </p>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* P1: Usage Forecast */}
              {currentQuote.usageForecast && currentQuote.usageForecast.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <TrendingUp className="w-5 h-5" />
                      <HeaderWithTip label="Usage Forecast" tipKey="usage_forecast" />
                      <Badge variant="proposed" className="text-xs">P1</Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {currentQuote.usageForecast.slice(0, 4).map((f) => (
                        <div key={f.month} className="flex items-center justify-between text-sm">
                          <span className="text-gray-500">Mo {f.month}</span>
                          <span className="font-medium">{formatCurrency(f.amount)}</span>
                        </div>
                      ))}
                    </div>
                    <p className="text-xs text-gray-500 mt-2">Forecast is illustrative</p>
                  </CardContent>
                </Card>
              )}

              {/* Actions */}
              <div className="space-y-2">
                {currentQuote.status === 'draft' && (
                  <Button
                    className="w-full"
                    onClick={() => submitQuoteForApproval(currentQuote.id)}
                    disabled={currentQuote.lineItems.length === 0}
                  >
                    <Send className="w-4 h-4 mr-2" />
                    {currentQuote.approvalRequired ? 'Submit for Approval' : 'Submit Quote'}
                  </Button>
                )}
                {currentQuote.status === 'pending_approval' && (
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">
                      <HeaderWithTip label="Approval comment" tipKey="approval_comment" />
                    </label>
                    <textarea
                      className="w-full text-sm border border-gray-200 rounded-md p-2"
                      rows={3}
                      placeholder="Optional note for approve; required for reject"
                      value={approvalComment}
                      onChange={(e) => setApprovalComment(e.target.value)}
                    />
                    <Button
                      className="w-full"
                      variant="success"
                      onClick={() => {
                        approveQuote(currentQuote.id, approvalComment || undefined);
                        setApprovalComment('');
                      }}
                    >
                      <CheckCircle2 className="w-4 h-4 mr-2" />
                      Approve (Deal Desk)
                    </Button>
                    <Button
                      className="w-full"
                      variant="outline"
                      disabled={!approvalComment.trim()}
                      onClick={() => {
                        rejectQuote(currentQuote.id, approvalComment.trim());
                        setApprovalComment('');
                      }}
                    >
                      Reject Quote
                    </Button>
                  </div>
                )}
                {currentQuote.approvalComment && (
                  <div className="bg-gray-50 p-3 rounded-lg text-sm">
                    <p className="font-medium text-gray-700">
                      <HeaderWithTip label="Approval comment" tipKey="approval_comment" />
                    </p>
                    <p className="text-gray-600 mt-1">{currentQuote.approvalComment}</p>
                  </div>
                )}
                {currentQuote.status === 'approved' && (
                  <Button
                    className="w-full"
                    onClick={() => signQuote(currentQuote.id)}
                  >
                    <PenLine className="w-4 h-4 mr-2" />
                    Sign & Create Contract
                  </Button>
                )}
                {currentQuote.status === 'rejected' && (
                  <div className="bg-red-50 p-4 rounded-lg text-center">
                    <AlertTriangle className="w-8 h-8 text-red-500 mx-auto mb-2" />
                    <p className="text-red-700 font-medium">Quote Rejected</p>
                    {currentQuote.rejectedAt && (
                      <p className="text-xs text-red-500 mt-1">
                        {formatDateTime(currentQuote.rejectedAt)}
                      </p>
                    )}
                  </div>
                )}
                {currentQuote.status === 'signed' && (
                  <div className="bg-green-50 p-4 rounded-lg text-center">
                    <CheckCircle2 className="w-8 h-8 text-green-500 mx-auto mb-2" />
                    <p className="text-green-700 font-medium">Contract Created!</p>
                    <p className="text-sm text-green-600 mt-1">
                      {currentQuote.lineItems.length} line items • {formatCurrency(currentQuote.totalContractValue)} TCV
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Load Demo Quote */}
          {currentQuote.lineItems.length === 0 && (
            <Card className="bg-indigo-50 border-indigo-200">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-indigo-900">
                      Quick Demo: Multi-Line Enterprise Deal
                    </h3>
                    <p className="text-sm text-indigo-700 mt-1">
                      Pre-fill a 24-month deal with 8 reserved H100s, committed spend ramp, GLM-5.3 tokens, 
                      on-demand A100s, and B200 training - with varying per-line discounts
                    </p>
                  </div>
                  <Button onClick={handleLoadDemoQuote}>
                    Load Demo Quote
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Empty State */}
      {!showQuoteBuilder && quotes.length === 0 && (
        <Card>
          <CardContent className="py-16 text-center">
            <FileText className="w-16 h-16 mx-auto mb-4 text-gray-300" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No quotes yet</h3>
            <p className="text-gray-500 mb-2">
              Select a customer above to create an enterprise quote with multiple line items
            </p>
            <p className="text-sm text-indigo-600">
              Or open the seeded MegaCorp deal below
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

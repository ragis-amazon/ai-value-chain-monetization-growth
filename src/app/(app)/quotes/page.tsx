'use client';

import { useState } from 'react';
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
import { formatCurrency } from '@/lib/data';
import {
  Plus,
  FileText,
  AlertTriangle,
  CheckCircle2,
  Clock,
  PenLine,
  Send,
  Trash2,
  TrendingUp,
  Lightbulb,
  RefreshCw,
  ArrowUpRight,
} from 'lucide-react';
import type { Quote, QuoteLineItem } from '@/lib/types';

export default function QuotesPage() {
  const {
    customers,
    prices,
    plans,
    quotes,
    currentQuote,
    batchEnabled,
    createQuote,
    updateQuote,
    submitQuoteForApproval,
    approveQuote,
    signQuote,
    completeStep,
  } = useStore();

  const [showQuoteBuilder, setShowQuoteBuilder] = useState(false);

  const enterpriseCustomers = customers.filter((c) => c.segment === 'enterprise' || c.segment === 'startup');

  const handleCreateQuote = (customerId: string) => {
    const customer = customers.find((c) => c.id === customerId);
    if (customer) {
      createQuote(customerId, customer.name);
      setShowQuoteBuilder(true);
      completeStep('step-2');
    }
  };

  const handleAddLineItem = (type: 'product' | 'commit' | 'reserved') => {
    if (!currentQuote) return;

    let newItem: QuoteLineItem;
    
    if (type === 'commit') {
      newItem = {
        id: Math.random().toString(36).substring(7),
        type: 'commit',
        name: 'Annual Committed Spend',
        quantity: 1,
        unit: 'year',
        unitPrice: 600000,
        total: 600000,
      };
    } else if (type === 'reserved') {
      newItem = {
        id: Math.random().toString(36).substring(7),
        type: 'reserved',
        name: 'Reserved H100 GPUs',
        quantity: 8,
        unit: 'GPUs',
        unitPrice: 6.50 * 24 * 30, // hourly rate × 24hrs × 30 days
        total: 8 * 6.50 * 24 * 30,
      };
    } else {
      newItem = {
        id: Math.random().toString(36).substring(7),
        type: 'product',
        name: 'Model APIs - GLM-5.3',
        quantity: 100,
        unit: 'M tokens/mo',
        unitPrice: 1.40,
        total: 140,
      };
    }

    const updatedLineItems = [...currentQuote.lineItems, newItem];
    const totalValue = updatedLineItems.reduce((sum, item) => sum + item.total, 0);
    
    updateQuote({
      ...currentQuote,
      lineItems: updatedLineItems,
      commitAmount: updatedLineItems
        .filter((i) => i.type === 'commit')
        .reduce((sum, i) => sum + i.total, 0),
      totalContractValue: totalValue,
    });
  };

  const handleUpdateDiscount = (discount: number) => {
    if (!currentQuote) return;
    
    const totalBeforeDiscount = currentQuote.lineItems.reduce((sum, item) => sum + item.total, 0);
    const totalAfterDiscount = totalBeforeDiscount * (1 - discount / 100);
    
    updateQuote({
      ...currentQuote,
      discountPercent: discount,
      totalContractValue: totalAfterDiscount,
    });
  };

  const handleUpdateCommitTerm = (months: number) => {
    if (!currentQuote) return;
    updateQuote({
      ...currentQuote,
      commitTermMonths: months,
    });
  };

  const handleRemoveLineItem = (itemId: string) => {
    if (!currentQuote) return;
    
    const updatedLineItems = currentQuote.lineItems.filter((i) => i.id !== itemId);
    const totalValue = updatedLineItems.reduce((sum, item) => sum + item.total, 0);
    const discountedTotal = totalValue * (1 - currentQuote.discountPercent / 100);
    
    updateQuote({
      ...currentQuote,
      lineItems: updatedLineItems,
      commitAmount: updatedLineItems
        .filter((i) => i.type === 'commit')
        .reduce((sum, i) => sum + i.total, 0),
      totalContractValue: discountedTotal,
    });
  };

  const statusColors = {
    draft: 'bg-gray-100 text-gray-700',
    pending_approval: 'bg-yellow-100 text-yellow-700',
    approved: 'bg-green-100 text-green-700',
    rejected: 'bg-red-100 text-red-700',
    signed: 'bg-indigo-100 text-indigo-700',
  };

  return (
    <div className="p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Custom Quotes (CPQ)</h1>
          <p className="text-gray-500 mt-1">
            Build enterprise quotes with commits, reserved capacity, and volume discounts
          </p>
        </div>
        {!showQuoteBuilder && (
          <Select
            label="Create Quote for"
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
        )}
      </div>

      {/* P1: Renewals & Expansions */}
      {!showQuoteBuilder && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <RefreshCw className="w-5 h-5" />
              Renewals & Expansions
              <Badge variant="proposed" className="text-xs">P1</Badge>
            </CardTitle>
            <CardDescription>Amendment, co-term, and overage upsell opportunities</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="border rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <RefreshCw className="w-4 h-4 text-blue-500" />
                  <h4 className="font-medium">Upcoming Renewals</h4>
                </div>
                <div className="space-y-2">
                  <div className="p-3 bg-blue-50 rounded-lg">
                    <p className="text-sm font-medium">MegaCorp Enterprise</p>
                    <p className="text-xs text-gray-500">Expires: Mar 31, 2025</p>
                    <p className="text-xs text-blue-600 mt-1">$500K commit, 20% discount</p>
                  </div>
                </div>
              </div>

              <div className="border rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <ArrowUpRight className="w-4 h-4 text-green-500" />
                  <h4 className="font-medium">Expansion Opportunities</h4>
                </div>
                <div className="space-y-2">
                  <div className="p-3 bg-green-50 rounded-lg">
                    <p className="text-sm font-medium">DataFlow Inc</p>
                    <p className="text-xs text-gray-500">Usage at 85% of commit</p>
                    <p className="text-xs text-green-600 mt-1">Overage upsell opportunity</p>
                  </div>
                </div>
              </div>

              <div className="border rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <FileText className="w-4 h-4 text-purple-500" />
                  <h4 className="font-medium">Co-term Amendments</h4>
                </div>
                <div className="space-y-2">
                  <div className="p-3 bg-purple-50 rounded-lg">
                    <p className="text-sm font-medium">TechStartup AI</p>
                    <p className="text-xs text-gray-500">Add H100 reserved capacity</p>
                    <p className="text-xs text-purple-600 mt-1">Co-term with existing contract</p>
                  </div>
                </div>
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-4 text-center">
              Sample renewal data for demonstration. Real implementation would connect to contract management.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Existing Quotes */}
      {quotes.length > 0 && !showQuoteBuilder && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Recent Quotes</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Quote ID</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>TCV</TableHead>
                  <TableHead>Discount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {quotes.map((quote) => (
                  <TableRow key={quote.id}>
                    <TableCell className="font-mono text-sm">{quote.id.slice(0, 8)}</TableCell>
                    <TableCell>{quote.customerName}</TableCell>
                    <TableCell>{formatCurrency(quote.totalContractValue)}</TableCell>
                    <TableCell>{quote.discountPercent}%</TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[quote.status]}`}>
                        {quote.status.replace('_', ' ')}
                      </span>
                    </TableCell>
                    <TableCell>
                      {quote.status === 'pending_approval' && (
                        <Button size="sm" variant="success" onClick={() => approveQuote(quote.id)}>
                          Approve
                        </Button>
                      )}
                      {quote.status === 'approved' && (
                        <Button size="sm" onClick={() => signQuote(quote.id)}>
                          Sign
                        </Button>
                      )}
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
                    Quote ID: {currentQuote.id}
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

          <div className="grid grid-cols-3 gap-6">
            {/* Line Items */}
            <div className="col-span-2 space-y-4">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Line Items</CardTitle>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" onClick={() => handleAddLineItem('commit')}>
                        <Plus className="w-4 h-4 mr-1" /> Commit
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => handleAddLineItem('reserved')}>
                        <Plus className="w-4 h-4 mr-1" /> Reserved GPUs
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => handleAddLineItem('product')}>
                        <Plus className="w-4 h-4 mr-1" /> Product
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {currentQuote.lineItems.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <FileText className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                      <p>Add line items to build the quote</p>
                    </div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Item</TableHead>
                          <TableHead className="text-right">Qty</TableHead>
                          <TableHead className="text-right">Unit Price</TableHead>
                          <TableHead className="text-right">Total</TableHead>
                          <TableHead></TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {currentQuote.lineItems.map((item) => (
                          <TableRow key={item.id}>
                            <TableCell>
                              <div>
                                <span className="font-medium">{item.name}</span>
                                <Badge variant="outline" className="ml-2 text-xs">
                                  {item.type}
                                </Badge>
                              </div>
                            </TableCell>
                            <TableCell className="text-right">
                              {item.quantity} {item.unit}
                            </TableCell>
                            <TableCell className="text-right">
                              {formatCurrency(item.unitPrice)}
                            </TableCell>
                            <TableCell className="text-right font-medium">
                              {formatCurrency(item.total)}
                            </TableCell>
                            <TableCell>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleRemoveLineItem(item.id)}
                              >
                                <Trash2 className="w-4 h-4 text-red-500" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>

              {/* Terms */}
              <Card>
                <CardHeader>
                  <CardTitle>Contract Terms</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Contract Term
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
                        Discount %
                      </label>
                      <Input
                        type="number"
                        min="0"
                        max="50"
                        value={currentQuote.discountPercent}
                        onChange={(e) => handleUpdateDiscount(parseInt(e.target.value) || 0)}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Deal Economics */}
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Deal Economics</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Subtotal</span>
                    <span className="font-medium">
                      {formatCurrency(currentQuote.lineItems.reduce((sum, i) => sum + i.total, 0))}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Discount</span>
                    <span className="font-medium text-green-600">
                      -{currentQuote.discountPercent}%
                    </span>
                  </div>
                  <div className="border-t pt-4 flex justify-between">
                    <span className="font-semibold">Total Contract Value</span>
                    <span className="font-bold text-lg">
                      {formatCurrency(currentQuote.totalContractValue)}
                    </span>
                  </div>
                  <div className="border-t pt-4">
                    <div className="flex justify-between mb-2">
                      <span className="text-gray-500">Est. Margin</span>
                      <span className={`font-medium ${currentQuote.marginPercent < 50 ? 'text-red-600' : 'text-green-600'}`}>
                        {currentQuote.marginPercent}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${currentQuote.marginPercent < 50 ? 'bg-red-500' : 'bg-green-500'}`}
                        style={{ width: `${currentQuote.marginPercent}%` }}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Approval Status */}
              <Card className={currentQuote.approvalRequired ? 'ring-2 ring-yellow-400' : ''}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    {currentQuote.approvalRequired ? (
                      <>
                        <AlertTriangle className="w-5 h-5 text-yellow-500" />
                        Approval Required
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-5 h-5 text-green-500" />
                        Auto-Approved
                      </>
                    )}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {currentQuote.approvalRequired ? (
                    <div className="space-y-3">
                      <p className="text-sm text-yellow-700 bg-yellow-50 p-3 rounded-lg">
                        {currentQuote.approvalReason}
                      </p>
                      <p className="text-xs text-gray-500">
                        Routes to: Deal Desk, Finance
                      </p>
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500">
                      This quote is within standard discount thresholds and can be submitted directly.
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
                      Deal Guidance
                      <Badge variant="proposed" className="text-xs">P2</Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="p-3 bg-amber-50 rounded-lg">
                      <p className="text-sm font-medium text-amber-900">
                        Suggested Discount: {currentQuote.dealGuidance.suggestedDiscountMin}% - {currentQuote.dealGuidance.suggestedDiscountMax}%
                      </p>
                      <p className="text-xs text-amber-700 mt-1">
                        {currentQuote.dealGuidance.confidence}% confidence based on comparable deals
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-gray-700 mb-2">Comparable Deals (illustrative)</p>
                      <div className="space-y-2">
                        {currentQuote.dealGuidance.comparableDeals.map((deal, i) => (
                          <div key={i} className="flex items-center justify-between text-xs p-2 bg-gray-50 rounded">
                            <span>TCV: {formatCurrency(deal.tcv)}</span>
                            <span>{deal.discount}% discount</span>
                            <Badge variant={deal.won ? 'success' : 'danger'} className="text-xs">
                              {deal.won ? 'Won' : 'Lost'}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* P1: Usage-based Forecast */}
              {currentQuote.usageForecast && currentQuote.usageForecast.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <TrendingUp className="w-5 h-5" />
                      Usage Forecast
                      <Badge variant="proposed" className="text-xs">P1</Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {currentQuote.usageForecast.map((forecast) => (
                        <div key={forecast.month} className="flex items-center justify-between text-sm">
                          <span className="text-gray-600">Month {forecast.month}</span>
                          <div className="flex items-center gap-2">
                            <div className="w-24 bg-gray-100 rounded-full h-2">
                              <div
                                className="bg-indigo-500 h-2 rounded-full"
                                style={{ width: `${Math.min((forecast.amount / 75000) * 100, 100)}%` }}
                              />
                            </div>
                            <span className="font-medium w-20 text-right">{formatCurrency(forecast.amount)}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                    <p className="text-xs text-gray-500 mt-3">
                      Forecast based on similar customer ramps (illustrative)
                    </p>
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
                  <Button
                    className="w-full"
                    variant="success"
                    onClick={() => approveQuote(currentQuote.id)}
                  >
                    <CheckCircle2 className="w-4 h-4 mr-2" />
                    Approve (Deal Desk)
                  </Button>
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
                {currentQuote.status === 'signed' && (
                  <div className="bg-green-50 p-4 rounded-lg text-center">
                    <CheckCircle2 className="w-8 h-8 text-green-500 mx-auto mb-2" />
                    <p className="text-green-700 font-medium">Contract Created!</p>
                    <p className="text-sm text-green-600 mt-1">
                      {formatCurrency(currentQuote.commitAmount)} committed spend activated
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Pre-filled Enterprise Demo */}
          {currentQuote.lineItems.length === 0 && (
            <Card className="bg-indigo-50 border-indigo-200">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-indigo-900">
                      Quick Demo: $1.2M Enterprise Deal
                    </h3>
                    <p className="text-sm text-indigo-700 mt-1">
                      Pre-fill a 2-year ramp commit with 8 reserved H100s and 22% discount
                    </p>
                  </div>
                  <Button
                    onClick={() => {
                      handleAddLineItem('commit');
                      handleAddLineItem('commit');
                      handleAddLineItem('reserved');
                      setTimeout(() => handleUpdateDiscount(22), 100);
                      setTimeout(() => handleUpdateCommitTerm(24), 100);
                    }}
                  >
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
            <p className="text-gray-500 mb-4">
              Select a customer above to create an enterprise quote
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

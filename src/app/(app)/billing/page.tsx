'use client';

import { useState } from 'react';
import { useStore } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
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
  Zap,
  Plus,
  Receipt,
  CreditCard,
  TrendingDown,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  Wallet,
} from 'lucide-react';

export default function BillingPage() {
  const {
    customers,
    contracts,
    usageEvents,
    creditLedger,
    invoices,
    prices,
    batchEnabled,
    selectedCustomerId,
    selectCustomer,
    addCredits,
    simulateUsage,
    generateInvoice,
    completeStep,
  } = useStore();

  const [creditAmount, setCreditAmount] = useState('500');

  const selectedCustomer = customers.find((c) => c.id === selectedCustomerId);
  const customerContract = contracts.find((c) => c.customerId === selectedCustomerId);
  const customerLedger = creditLedger.filter((e) => e.customerId === selectedCustomerId);
  const customerUsage = usageEvents.filter((e) => e.customerId === selectedCustomerId);
  const customerInvoices = invoices.filter((i) => i.customerId === selectedCustomerId);

  const handleSimulateUsage = () => {
    if (selectedCustomerId) {
      simulateUsage(selectedCustomerId);
      completeStep('step-1');
    }
  };

  const handleGenerateInvoice = () => {
    if (selectedCustomerId) {
      generateInvoice(selectedCustomerId);
      completeStep('step-3');
    }
  };

  const handleAddCredits = () => {
    if (selectedCustomerId && creditAmount) {
      addCredits(selectedCustomerId, parseFloat(creditAmount), 'purchase');
      setCreditAmount('500');
    }
  };

  const totalUsageCost = customerUsage.reduce((sum, e) => sum + (e.ratedAmount ?? 0), 0);
  const batchUsage = customerUsage.filter((e) => e.dimensions?.mode === 'batch');
  const batchSavings = batchUsage.length > 0
    ? batchUsage.reduce((sum, e) => sum + (e.ratedAmount ?? 0), 0)
    : 0;

  return (
    <div className="p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Usage & Billing</h1>
          <p className="text-gray-500 mt-1">
            Simulate usage, view credit ledger, and generate invoices
          </p>
        </div>
        <Select
          label="Customer"
          options={customers.map((c) => ({ value: c.id, label: c.name }))}
          value={selectedCustomerId ?? ''}
          onChange={(e) => selectCustomer(e.target.value)}
          className="w-64"
        />
      </div>

      {selectedCustomer && (
        <div className="space-y-6">
          {/* Customer Overview */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">Credit Balance</p>
                    <p className="text-2xl font-bold text-gray-900 mt-1">
                      {formatCurrency(selectedCustomer.creditBalance)}
                    </p>
                  </div>
                  <Wallet className="w-8 h-8 text-indigo-500" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">Current Period Usage</p>
                    <p className="text-2xl font-bold text-gray-900 mt-1">
                      {formatCurrency(totalUsageCost)}
                    </p>
                  </div>
                  <Zap className="w-8 h-8 text-yellow-500" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">Plan</p>
                    <p className="text-2xl font-bold text-gray-900 mt-1 capitalize">
                      {selectedCustomer.planId.replace('_', ' ')}
                    </p>
                  </div>
                  <CreditCard className="w-8 h-8 text-green-500" />
                </div>
              </CardContent>
            </Card>

            {customerContract && (
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-500">Commit Remaining</p>
                      <p className="text-2xl font-bold text-gray-900 mt-1">
                        {formatCurrency(customerContract.commitAmount - customerContract.commitUsed)}
                      </p>
                    </div>
                    <TrendingDown className="w-8 h-8 text-purple-500" />
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Budget Alert Demo */}
          {totalUsageCost > 0 && selectedCustomer.creditBalance > 0 && (
            <Card className={totalUsageCost / selectedCustomer.creditBalance > 0.8 ? 'ring-2 ring-orange-400' : ''}>
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <AlertCircle className={`w-6 h-6 ${totalUsageCost / selectedCustomer.creditBalance > 0.8 ? 'text-orange-500' : 'text-blue-500'}`} />
                  <div className="flex-1">
                    <p className="font-medium">
                      {totalUsageCost / selectedCustomer.creditBalance > 0.8
                        ? 'Budget Alert: 80% threshold reached'
                        : 'Budget Status'}
                    </p>
                    <p className="text-sm text-gray-500 mt-1">
                      {((totalUsageCost / selectedCustomer.creditBalance) * 100).toFixed(0)}% of credit balance used
                    </p>
                  </div>
                  <div className="w-48">
                    <div className="w-full bg-gray-100 rounded-full h-3">
                      <div
                        className={`h-3 rounded-full transition-all ${
                          totalUsageCost / selectedCustomer.creditBalance > 0.8
                            ? 'bg-orange-500'
                            : 'bg-blue-500'
                        }`}
                        style={{
                          width: `${Math.min((totalUsageCost / selectedCustomer.creditBalance) * 100, 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Actions Panel */}
            <Card>
              <CardHeader>
                <CardTitle>Actions</CardTitle>
                <CardDescription>Simulate the usage-to-billing flow</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Add Credits */}
                <div className="p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-medium text-gray-900 mb-3">Purchase Credits</h4>
                  <div className="flex gap-2">
                    <Input
                      type="number"
                      value={creditAmount}
                      onChange={(e) => setCreditAmount(e.target.value)}
                      placeholder="Amount"
                      className="flex-1"
                    />
                    <Button onClick={handleAddCredits}>
                      <Plus className="w-4 h-4 mr-2" /> Add
                    </Button>
                  </div>
                </div>

                {/* Simulate Usage */}
                <div className="p-4 bg-blue-50 rounded-lg">
                  <h4 className="font-medium text-gray-900 mb-2">Simulate Usage</h4>
                  <p className="text-sm text-gray-600 mb-3">
                    Generate sample usage events for GLM-5.3 tokens and H100 GPU minutes
                    {batchEnabled && ', including batch inference'}
                  </p>
                  <Button onClick={handleSimulateUsage} className="w-full">
                    <Zap className="w-4 h-4 mr-2" /> Generate Usage Events
                  </Button>
                </div>

                {/* Generate Invoice */}
                <div className="p-4 bg-green-50 rounded-lg">
                  <h4 className="font-medium text-gray-900 mb-2">Generate Invoice</h4>
                  <p className="text-sm text-gray-600 mb-3">
                    Rate usage, apply credits, and create invoice with line items
                  </p>
                  <Button
                    onClick={handleGenerateInvoice}
                    variant="success"
                    className="w-full"
                    disabled={customerUsage.length === 0}
                  >
                    <Receipt className="w-4 h-4 mr-2" /> Generate Invoice
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Credit Ledger */}
            <Card>
              <CardHeader>
                <CardTitle>Credit Ledger</CardTitle>
                <CardDescription>Double-entry transaction history</CardDescription>
              </CardHeader>
              <CardContent>
                {customerLedger.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No transactions yet</p>
                ) : (
                  <div className="space-y-3 max-h-80 overflow-auto">
                    {customerLedger.slice().reverse().map((entry) => (
                      <div
                        key={entry.id}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                      >
                        <div>
                          <p className="font-medium text-sm">{entry.description}</p>
                          <p className="text-xs text-gray-500">
                            {new Date(entry.timestamp).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="text-right">
                          <p
                            className={`font-semibold ${
                              entry.amount >= 0 ? 'text-green-600' : 'text-red-600'
                            }`}
                          >
                            {entry.amount >= 0 ? '+' : ''}{formatCurrency(entry.amount)}
                          </p>
                          <p className="text-xs text-gray-500">
                            Balance: {formatCurrency(entry.balance)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Usage Events */}
          {customerUsage.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Usage Events</CardTitle>
                <CardDescription>Rated usage for the current period</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Meter</TableHead>
                      <TableHead>Dimensions</TableHead>
                      <TableHead className="text-right">Quantity</TableHead>
                      <TableHead className="text-right">Rated Amount</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {customerUsage.map((event) => (
                      <TableRow key={event.id}>
                        <TableCell className="font-medium">{event.meterId}</TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            {Object.entries(event.dimensions || {}).map(([k, v]) => (
                              <Badge key={k} variant={v === 'batch' ? 'success' : 'outline'} className="text-xs">
                                {k}: {v}
                              </Badge>
                            ))}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          {event.quantity.toLocaleString()}
                        </TableCell>
                        <TableCell className="text-right font-medium">
                          {formatCurrency(event.ratedAmount ?? 0)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>

                {batchEnabled && batchSavings > 0 && (
                  <div className="mt-4 p-4 bg-green-50 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-green-800">Batch Inference Savings</p>
                        <p className="text-sm text-green-600">
                          Customer saved 50% on batch workloads vs real-time
                        </p>
                      </div>
                      <p className="text-2xl font-bold text-green-700">
                        {formatCurrency(batchSavings)}
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Invoices */}
          {customerInvoices.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Invoices</CardTitle>
              </CardHeader>
              <CardContent>
                {customerInvoices.map((invoice) => (
                  <div key={invoice.id} className="border rounded-lg overflow-hidden mb-4">
                    <div className="bg-gray-50 p-4 flex items-center justify-between">
                      <div>
                        <p className="font-semibold">Invoice #{invoice.id.slice(0, 8)}</p>
                        <p className="text-sm text-gray-500">
                          {invoice.period.start} - {invoice.period.end}
                        </p>
                      </div>
                      <Badge variant={invoice.status === 'paid' ? 'success' : 'warning'}>
                        {invoice.status}
                      </Badge>
                    </div>
                    <div className="p-4">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Description</TableHead>
                            <TableHead className="text-right">Qty</TableHead>
                            <TableHead className="text-right">List Price</TableHead>
                            <TableHead className="text-right">Discounts</TableHead>
                            <TableHead className="text-right">Total</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {invoice.lineItems.map((item) => (
                            <TableRow key={item.id}>
                              <TableCell>
                                {item.description}
                                {item.batchDiscount && (
                                  <Badge variant="success" className="ml-2 text-xs">
                                    Batch
                                  </Badge>
                                )}
                              </TableCell>
                              <TableCell className="text-right">
                                {item.quantity.toFixed(2)} {item.unit}
                              </TableCell>
                              <TableCell className="text-right">
                                {formatCurrency(item.listPrice)}
                              </TableCell>
                              <TableCell className="text-right">
                                <div className="text-xs space-y-1">
                                  {item.planDiscount && (
                                    <div className="text-green-600">-{item.planDiscount}% plan</div>
                                  )}
                                  {item.contractDiscount && (
                                    <div className="text-green-600">-{item.contractDiscount}% contract</div>
                                  )}
                                  {item.batchDiscount && (
                                    <div className="text-green-600">-{item.batchDiscount}% batch</div>
                                  )}
                                </div>
                              </TableCell>
                              <TableCell className="text-right font-medium">
                                {formatCurrency(item.total)}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                      <div className="mt-4 pt-4 border-t space-y-2">
                        <div className="flex justify-between">
                          <span className="text-gray-500">Subtotal</span>
                          <span>{formatCurrency(invoice.subtotal)}</span>
                        </div>
                        {invoice.creditsApplied > 0 && (
                          <div className="flex justify-between text-green-600">
                            <span>Credits Applied</span>
                            <span>-{formatCurrency(invoice.creditsApplied)}</span>
                          </div>
                        )}
                        <div className="flex justify-between">
                          <span className="text-gray-500">Tax (8.75%)</span>
                          <span>{formatCurrency(invoice.tax)}</span>
                        </div>
                        <div className="flex justify-between font-bold text-lg pt-2 border-t">
                          <span>Total</span>
                          <span>{formatCurrency(invoice.total)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}

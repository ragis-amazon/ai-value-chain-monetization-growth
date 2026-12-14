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
import { formatCurrency, calculateProration } from '@/lib/data';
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
  FileWarning,
  Building2,
  Globe,
  ArrowDownRight,
} from 'lucide-react';
import { HeaderWithTip } from '@/components/info-tip';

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
    creditNotes,
    submitCreditNote,
    approveCreditNote,
    changePlan,
    plans,
  } = useStore();

  const [creditAmount, setCreditAmount] = useState('500');
  const [inputTokensM, setInputTokensM] = useState('2.5');
  const [outputTokensM, setOutputTokensM] = useState('0.5');
  const [gpuMinutes, setGpuMinutes] = useState('120');
  const [prorationFromPlanId, setProrationFromPlanId] = useState<string | null>(null);
  const [prorationToPlanId, setProrationToPlanId] = useState<string | null>(null);
  const [prorationPreview, setProrationPreview] = useState<string | null>(null);

  const selectedCustomer = customers.find((c) => c.id === selectedCustomerId);
  const planName = (planId: string | undefined) =>
    plans.find((p) => p.id === planId)?.name ?? planId ?? '';
  const canPreviewProration =
    !!prorationFromPlanId &&
    !!prorationToPlanId &&
    prorationFromPlanId !== prorationToPlanId;
  const customerContract = contracts.find((c) => c.customerId === selectedCustomerId);
  const customerLedger = creditLedger.filter((e) => e.customerId === selectedCustomerId);
  const customerUsage = usageEvents.filter((e) => e.customerId === selectedCustomerId);
  const customerInvoices = invoices.filter((i) => i.customerId === selectedCustomerId);

  const handleSimulateUsage = () => {
    if (selectedCustomerId) {
      simulateUsage(selectedCustomerId, {
        inputTokensM: parseFloat(inputTokensM) || 2.5,
        outputTokensM: parseFloat(outputTokensM) || 0.5,
        gpuMinutes: parseFloat(gpuMinutes) || 120,
      });
      completeStep('step-1');
    }
  };

  const commitRemaining = customerContract
    ? Math.max(0, customerContract.commitAmount - customerContract.commitUsed)
    : 0;
  const commitUtilizationPct = customerContract && customerContract.commitAmount > 0
    ? Math.min(100, (customerContract.commitUsed / customerContract.commitAmount) * 100)
    : 0;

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
        <div className="w-64">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            <HeaderWithTip label="Customer" tipKey="customer" />
          </label>
          <Select
            options={customers.map((c) => ({ value: c.id, label: c.name }))}
            value={selectedCustomerId ?? ''}
            onChange={(e) => selectCustomer(e.target.value)}
            className="w-64"
          />
        </div>
      </div>

      {selectedCustomer && (
        <div className="space-y-6">
          {/* Customer Overview */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500">
                      <HeaderWithTip label="Credit Balance" tipKey="credit_balance" />
                    </p>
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
                    <p className="text-sm text-gray-500">
                      <HeaderWithTip label="Current Period Usage" tipKey="current_period_usage" />
                    </p>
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
                    <p className="text-sm text-gray-500">
                      <HeaderWithTip label="Plan" tipKey="plan" />
                    </p>
                    <p className="text-2xl font-bold text-gray-900 mt-1">
                      {planName(selectedCustomer.planId)}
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
                    <div className="flex-1">
                      <p className="text-sm text-gray-500">
                        <HeaderWithTip label="Commit Remaining" tipKey="commit_remaining" />
                      </p>
                      <p className="text-2xl font-bold text-gray-900 mt-1">
                        {formatCurrency(commitRemaining)}
                      </p>
                      <div className="mt-3 w-full bg-gray-100 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full transition-all ${
                            commitRemaining <= 0 ? 'bg-orange-500' : 'bg-indigo-500'
                          }`}
                          style={{ width: `${commitUtilizationPct}%` }}
                        />
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        {formatCurrency(customerContract.commitUsed)} / {formatCurrency(customerContract.commitAmount)} used
                      </p>
                      {commitRemaining <= 0 && (
                        <p className="text-xs text-orange-600 mt-1">
                          <HeaderWithTip label="Overage" tipKey="overage" />: commit exhausted — further usage bills as overage
                        </p>
                      )}
                    </div>
                    <TrendingDown className="w-8 h-8 text-purple-500 ml-3" />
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
                        ? <HeaderWithTip label="Budget Alert: 80% threshold reached" tipKey="budget_alert" />
                        : <HeaderWithTip label="Budget Status" tipKey="budget_alert" />}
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
                <CardTitle>
                  <HeaderWithTip label="Actions" tipKey="billing_actions" />
                </CardTitle>
                <CardDescription>Simulate the usage-to-billing flow</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Add Credits */}
                <div className="p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-medium text-gray-900 mb-3">
                    <HeaderWithTip label="Purchase Credits" tipKey="purchase_credits" />
                  </h4>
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
                  <h4 className="font-medium text-gray-900 mb-2">
                    <HeaderWithTip label="Simulate Usage" tipKey="simulate_usage" />
                  </h4>
                  <p className="text-sm text-gray-600 mb-3">
                    Generate sample usage events for GLM-5.3 tokens and H100 GPU minutes
                    {batchEnabled && ', including batch inference'}
                  </p>
                  <div className="grid grid-cols-3 gap-2 mb-3">
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">
                        <HeaderWithTip label="Input tokens (M)" tipKey="input_tokens_m" />
                      </label>
                      <Input
                        type="number"
                        step="0.1"
                        value={inputTokensM}
                        onChange={(e) => setInputTokensM(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">
                        <HeaderWithTip label="Output tokens (M)" tipKey="output_tokens_m" />
                      </label>
                      <Input
                        type="number"
                        step="0.1"
                        value={outputTokensM}
                        onChange={(e) => setOutputTokensM(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">GPU minutes</label>
                      <Input
                        type="number"
                        value={gpuMinutes}
                        onChange={(e) => setGpuMinutes(e.target.value)}
                      />
                    </div>
                  </div>
                  <Button onClick={handleSimulateUsage} className="w-full">
                    <Zap className="w-4 h-4 mr-2" /> Generate Usage Events
                  </Button>
                </div>

                {/* Generate Invoice */}
                <div className="p-4 bg-green-50 rounded-lg">
                  <h4 className="font-medium text-gray-900 mb-2">
                    <HeaderWithTip label="Generate Invoice" tipKey="generate_invoice" />
                  </h4>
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
                <CardTitle>
                  <HeaderWithTip label="Credit Ledger" tipKey="credit_ledger" />
                </CardTitle>
                <CardDescription>Double-entry transaction history</CardDescription>
              </CardHeader>
              <CardContent>
                {customerLedger.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No transactions yet</p>
                ) : (
                  <div className="max-h-80 overflow-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Description</TableHead>
                          <TableHead>
                            <HeaderWithTip label="Debit Account" tipKey="debit_account" />
                          </TableHead>
                          <TableHead>
                            <HeaderWithTip label="Credit Account" tipKey="credit_account" />
                          </TableHead>
                          <TableHead className="text-right">Amount</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {customerLedger.slice().reverse().map((entry) => (
                          <TableRow key={entry.id}>
                            <TableCell>
                              <p className="font-medium text-sm">{entry.description}</p>
                              <p className="text-xs text-gray-500">
                                {new Date(entry.timestamp).toLocaleDateString()}
                              </p>
                            </TableCell>
                            <TableCell className="text-sm text-gray-600">
                              {entry.debitAccount ?? '—'}
                            </TableCell>
                            <TableCell className="text-sm text-gray-600">
                              {entry.creditAccount ?? '—'}
                            </TableCell>
                            <TableCell className="text-right">
                              <p
                                className={`font-semibold ${
                                  entry.amount >= 0 ? 'text-green-600' : 'text-red-600'
                                }`}
                              >
                                {entry.amount >= 0 ? '+' : ''}{formatCurrency(entry.amount)}
                              </p>
                              <p className="text-xs text-gray-500">
                                Bal: {formatCurrency(entry.balance)}
                              </p>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Usage Events */}
          {customerUsage.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>
                  <HeaderWithTip label="Usage Events" tipKey="usage_events" />
                </CardTitle>
                <CardDescription>Rated usage for the current period</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead><HeaderWithTip label="Meter" tipKey="meter" /></TableHead>
                      <TableHead><HeaderWithTip label="Dimensions" tipKey="dimensions" /></TableHead>
                      <TableHead className="text-right"><HeaderWithTip label="Quantity" tipKey="quantity" className="justify-end" /></TableHead>
                      <TableHead className="text-right"><HeaderWithTip label="Rated Amount" tipKey="rated_amount" className="justify-end" /></TableHead>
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
                        <p className="font-medium text-green-800">
                          <HeaderWithTip label="Batch Inference Savings" tipKey="customer_saves" />
                        </p>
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

          {/* P1: Plan Change Engine */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ArrowDownRight className="w-5 h-5" />
                <HeaderWithTip label="Plan Change" tipKey="plan_change" />
                <Badge variant="proposed" className="text-xs">P1</Badge>
              </CardTitle>
              <CardDescription>Upgrade, downgrade with proration</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <div className="flex-1">
                  <p className="text-sm text-gray-500 mb-1">
                    <HeaderWithTip label="Current Plan" tipKey="current_plan" />
                  </p>
                  <p className="font-semibold">{planName(selectedCustomer?.planId)}</p>
                </div>
                <ArrowRight className="w-5 h-5 text-gray-400" />
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    <HeaderWithTip label="New Plan" tipKey="new_plan" />
                  </label>
                  <Select
                    options={plans.map(p => ({ value: p.id, label: p.name }))}
                    value={selectedCustomer?.planId ?? ''}
                    onChange={(e) => {
                      if (selectedCustomerId && e.target.value !== selectedCustomer?.planId) {
                        setProrationFromPlanId(selectedCustomer?.planId ?? null);
                        setProrationToPlanId(e.target.value);
                        setProrationPreview(null);
                        changePlan(selectedCustomerId, e.target.value);
                      }
                    }}
                    className="w-full"
                  />
                </div>
                <span className="inline-flex items-center gap-1.5">
                  <Button
                    variant="outline"
                    disabled={!canPreviewProration}
                    onClick={() => {
                      const oldPlan = plans.find((p) => p.id === prorationFromPlanId);
                      const newPlan = plans.find((p) => p.id === prorationToPlanId);
                      const daysRemaining = 15;
                      const totalDays = 30;
                      const result = calculateProration(
                        oldPlan?.baseFee ?? 0,
                        newPlan?.baseFee ?? 0,
                        daysRemaining,
                        totalDays
                      );
                      setProrationPreview(
                        `${planName(prorationFromPlanId ?? undefined)} → ${planName(prorationToPlanId ?? undefined)} · mid-cycle (${daysRemaining}/${totalDays} days): credit ${formatCurrency(result.credit)}, charge ${formatCurrency(result.charge)}, net ${formatCurrency(result.net)}.`
                      );
                    }}
                  >
                    Preview Proration
                  </Button>
                  <HeaderWithTip label="" tipKey="preview_proration" />
                </span>
              </div>
              {prorationPreview && (
                <p className="text-sm text-indigo-700 mt-3 bg-indigo-50 rounded-lg px-3 py-2">
                  {prorationPreview}
                </p>
              )}
              <p className="text-xs text-gray-500 mt-3">
                Upgrades take effect now; downgrades at cycle end.
              </p>
            </CardContent>
          </Card>

          {/* P1: Credit Notes & Disputes */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileWarning className="w-5 h-5" />
                <HeaderWithTip label="Credit Notes & Disputes" tipKey="credit_notes_disputes" />
                <Badge variant="proposed" className="text-xs">P1</Badge>
              </CardTitle>
              <CardDescription>Request credits with approval workflow</CardDescription>
            </CardHeader>
            <CardContent>
              {creditNotes.filter(cn => cn.customerId === selectedCustomerId).length === 0 ? (
                <div className="text-center py-6 text-gray-500">
                  <FileWarning className="w-10 h-10 mx-auto mb-2 text-gray-300" />
                  <p className="text-sm">No credit notes for this customer</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {creditNotes.filter(cn => cn.customerId === selectedCustomerId).map((cn) => (
                    <div key={cn.id} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <div>
                          <p className="font-medium">{formatCurrency(cn.amount)} credit request</p>
                          <p className="text-sm text-gray-500">{cn.reason}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant={
                            cn.status === 'approved' ? 'success' : 
                            cn.status === 'rejected' ? 'danger' : 'warning'
                          }>
                            {cn.status}
                          </Badge>
                          {cn.status === 'pending' && (
                            <Button
                              size="sm"
                              variant="success"
                              onClick={() => approveCreditNote(cn.id)}
                            >
                              Approve
                            </Button>
                          )}
                        </div>
                      </div>
                      <p className="text-xs text-gray-400">
                        Requested: {new Date(cn.requestedAt).toLocaleDateString()}
                        {cn.resolvedAt && ` • Resolved: ${new Date(cn.resolvedAt).toLocaleDateString()}`}
                      </p>
                    </div>
                  ))}
                </div>
              )}
              
              {customerInvoices.length > 0 && (
                <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                  <h4 className="font-medium text-blue-900 mb-2">
                    <HeaderWithTip label="Request Credit Note" tipKey="request_credit_note" />
                  </h4>
                  <div className="flex gap-2">
                    <Input type="number" placeholder="Amount" defaultValue="100" className="w-24" />
                    <Input placeholder="Reason" defaultValue="Service disruption" className="flex-1" />
                    <Button
                      onClick={() => {
                        if (customerInvoices[0]) {
                          submitCreditNote(customerInvoices[0].id, 100, 'Service disruption');
                        }
                      }}
                    >
                      Submit
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Invoices */}
          {customerInvoices.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <HeaderWithTip label="Invoices" tipKey="invoices" />
                  <Badge variant="proposed" className="text-xs">P1</Badge>
                </CardTitle>
                <CardDescription>Multi-entity, multi-currency invoicing</CardDescription>
              </CardHeader>
              <CardContent>
                {customerInvoices.map((invoice) => (
                  <div key={invoice.id} className="border rounded-lg overflow-hidden mb-4">
                    <div className="bg-gray-50 p-4 flex items-center justify-between">
                      <div>
                        <p className="font-semibold">
                          <HeaderWithTip label="Invoice" tipKey="invoice_number" />{' '}
                          {invoice.invoiceNumber ?? `#${invoice.id.slice(0, 8)}`}
                        </p>
                        <p className="text-sm text-gray-500">
                          {invoice.period.start} - {invoice.period.end}
                        </p>
                        {invoice.dueDate && (
                          <p className="text-sm text-gray-500">
                            <HeaderWithTip label="Due" tipKey="due_date" />: {invoice.dueDate}
                          </p>
                        )}
                        {invoice.overageAmount != null && invoice.overageAmount > 0 && (
                          <p className="text-sm text-orange-600 mt-1">
                            <HeaderWithTip label="Overage" tipKey="overage" />:{' '}
                            {formatCurrency(invoice.overageAmount)}
                          </p>
                        )}
                        <div className="flex items-center gap-3 mt-1">
                          {invoice.billingEntity && (
                            <span className="text-xs text-gray-400 flex items-center gap-1">
                              <Building2 className="w-3 h-3" />
                              {invoice.billingEntity}
                            </span>
                          )}
                          <span className="text-xs text-gray-400 flex items-center gap-1">
                            <Globe className="w-3 h-3" />
                            {invoice.currency}
                          </span>
                        </div>
                      </div>
                      <Badge variant={invoice.status === 'paid' ? 'success' : 'warning'}>
                        {invoice.status}
                      </Badge>
                    </div>
                    <div className="p-4">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead><HeaderWithTip label="Description" tipKey="description" /></TableHead>
                            <TableHead className="text-right"><HeaderWithTip label="Qty" tipKey="qty" className="justify-end" /></TableHead>
                            <TableHead className="text-right"><HeaderWithTip label="List Price" tipKey="list_price" className="justify-end" /></TableHead>
                            <TableHead className="text-right"><HeaderWithTip label="Discounts" tipKey="discounts_line" className="justify-end" /></TableHead>
                            <TableHead className="text-right"><HeaderWithTip label="Total" tipKey="invoice_total" className="justify-end" /></TableHead>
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
                          <span className="text-gray-500">
                            <HeaderWithTip label="Subtotal" tipKey="subtotal" />
                          </span>
                          <span>{formatCurrency(invoice.subtotal)}</span>
                        </div>
                        {invoice.creditsApplied > 0 && (
                          <div className="flex justify-between text-green-600">
                            <span>
                              <HeaderWithTip label="Credits Applied" tipKey="credits_applied" />
                            </span>
                            <span>-{formatCurrency(invoice.creditsApplied)}</span>
                          </div>
                        )}
                        <div className="flex justify-between">
                          <span className="text-gray-500">
                            <HeaderWithTip label="Tax (8.75%)" tipKey="tax" />
                          </span>
                          <span>{formatCurrency(invoice.tax)}</span>
                        </div>
                        <div className="flex justify-between font-bold text-lg pt-2 border-t">
                          <span>
                            <HeaderWithTip label="Total" tipKey="invoice_total" />
                          </span>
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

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
import { HeaderWithTip } from '@/components/info-tip';
import { formatCurrency } from '@/lib/data';
import {
  Rocket,
  CheckCircle2,
  Layers,
  Calculator,
  FileText,
  BarChart3,
  Sparkles,
  ArrowRight,
  Clock,
} from 'lucide-react';

const MODELS = [
  { id: 'glm_5_3', name: 'GLM-5.3', inp: 1.4, out: 4.4 },
  { id: 'deepseek_v4_flash', name: 'DeepSeek V4.1 Flash', inp: 0.3, out: 1.2 },
  { id: 'kimi_k3', name: 'Kimi K3', inp: 3.0, out: 15.0 },
  { id: 'nemotron_3_ultra', name: 'NVIDIA Nemotron 3 Ultra', inp: 0.6, out: 2.4 },
  { id: 'gpt_oss_120b', name: 'GPT OSS 120B', inp: 0.1, out: 0.5 },
];

export default function LaunchBatchPage() {
  const { batchEnabled, addBatchPricing, prices, plans, completeStep } = useStore();

  const [selectedModel, setSelectedModel] = useState('glm_5_3');
  const [inputTokens, setInputTokens] = useState('10');
  const [outputTokens, setOutputTokens] = useState('2');
  const [discount, setDiscount] = useState('50');

  const model = MODELS.find((m) => m.id === selectedModel) ?? MODELS[0];
  const inM = Math.max(0, parseFloat(inputTokens) || 0);
  const outM = Math.max(0, parseFloat(outputTokens) || 0);
  const disc = Math.min(90, Math.max(0, parseFloat(discount) || 0)) / 100;

  const realtimeCost = inM * model.inp + outM * model.out;
  const batchCost = realtimeCost * (1 - disc);
  const savings = realtimeCost - batchCost;

  const handleLaunchBatch = () => {
    addBatchPricing();
    completeStep('step-4');
  };

  const steps = [
    {
      id: 'catalog',
      title: 'Create SKU family',
      description: 'Model APIs › Batch with completion_window dimension',
      icon: Layers,
      complete: batchEnabled,
    },
    {
      id: 'meters',
      title: 'Configure meters',
      description: 'Reuse token_in, token_out with mode=batch dimension',
      icon: Calculator,
      complete: batchEnabled,
    },
    {
      id: 'pricing',
      title: 'Set rate card',
      description: 'Batch price = list × 0.5 (50% off), effective-dated for GA',
      icon: FileText,
      complete: batchEnabled,
    },
    {
      id: 'entitlements',
      title: 'Add entitlements',
      description: 'batch.enabled and batch.queue_tokens for each plan',
      icon: CheckCircle2,
      complete: batchEnabled,
    },
    {
      id: 'quotes',
      title: 'Update quote templates',
      description: 'Add Batch lines to Enterprise templates',
      icon: FileText,
      complete: batchEnabled,
    },
    {
      id: 'launch',
      title: 'Go live!',
      description: 'Batch pricing visible in all plans, quotes, and invoices',
      icon: Rocket,
      complete: batchEnabled,
    },
  ];

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Launch: Batch Inference for Model APIs</h1>
        <p className="text-gray-500 mt-1">
          Add a new product to the catalog and see it flow through pricing, plans, and billing
        </p>
      </div>

      {/* Feature Overview */}
      <Card className="mb-6 bg-gradient-to-r from-indigo-50 to-purple-50 border-indigo-200">
        <CardContent className="pt-6">
          <div className="flex items-start gap-6">
            <div className="p-4 bg-white rounded-xl shadow-sm">
              <Sparkles className="w-10 h-10 text-indigo-600" />
            </div>
            <div className="flex-1">
              <h2 className="text-xl font-bold text-gray-900">Model APIs Batch</h2>
              <p className="text-gray-600 mt-2 max-w-2xl">
                Customers upload a JSONL file of requests to any supported Model API, 
                results come back within a 24-hour completion window, and they pay a lower per-token rate.
                Uses spare GPU capacity to improve margin.
              </p>
              <div className="flex items-center gap-6 mt-4">
                <div className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-indigo-600" />
                  <span className="text-sm font-medium">
                    <HeaderWithTip label="24h completion window" tipKey="completion_window" />
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="success" className="text-base px-3 py-1">50% off</Badge>
                  <span className="text-sm font-medium">vs real-time</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Launch Steps */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>
                <HeaderWithTip label="Platform Launch Steps" tipKey="platform_launch_steps" />
              </CardTitle>
              <CardDescription>
                How the monetization platform supports the launch
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {steps.map((step, index) => (
                  <div
                    key={step.id}
                    className={`flex items-start gap-4 p-4 rounded-lg transition-all ${
                      step.complete
                        ? 'bg-green-50 border border-green-200'
                        : 'bg-gray-50 border border-gray-200'
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        step.complete
                          ? 'bg-green-500 text-white'
                          : 'bg-gray-200 text-gray-500'
                      }`}
                    >
                      {step.complete ? (
                        <CheckCircle2 className="w-5 h-5" />
                      ) : (
                        <span className="font-semibold">{index + 1}</span>
                      )}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900">{step.title}</h4>
                      <p className="text-sm text-gray-600 mt-1">{step.description}</p>
                    </div>
                    <step.icon
                      className={`w-5 h-5 ${
                        step.complete ? 'text-green-500' : 'text-gray-400'
                      }`}
                    />
                  </div>
                ))}
              </div>

              {!batchEnabled && (
                <Button
                  onClick={handleLaunchBatch}
                  size="lg"
                  className="w-full mt-6"
                >
                  <Rocket className="w-5 h-5 mr-2" />
                  Launch Batch Inference
                </Button>
              )}

              {batchEnabled && (
                <div className="mt-6 p-4 bg-green-100 rounded-lg text-center">
                  <CheckCircle2 className="w-10 h-10 text-green-600 mx-auto mb-2" />
                  <p className="font-semibold text-green-800">Batch Inference is Live!</p>
                  <p className="text-sm text-green-700 mt-1">
                    Check the Price Book to see new batch prices, and simulate usage in Billing
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Savings Calculator */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calculator className="w-5 h-5" />
              <HeaderWithTip label="Savings Calculator" tipKey="savings_calculator" />
            </CardTitle>
            <CardDescription>
              <Badge variant="proposed" className="mr-1">Proposed</Badge>
              Illustrative pricing
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <HeaderWithTip label="Model" tipKey="model" />
              </label>
              <Select
                options={MODELS.map((m) => ({
                  value: m.id,
                  label: `${m.name} ($${m.inp}/$${m.out})`,
                }))}
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  <HeaderWithTip label="Input tokens (M)" tipKey="input_tokens_m" />
                </label>
                <Input
                  type="number"
                  value={inputTokens}
                  onChange={(e) => setInputTokens(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  <HeaderWithTip label="Output tokens (M)" tipKey="output_tokens_m" />
                </label>
                <Input
                  type="number"
                  value={outputTokens}
                  onChange={(e) => setOutputTokens(e.target.value)}
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <HeaderWithTip label="Batch discount %" tipKey="batch_discount_pct" />
              </label>
              <Input
                type="number"
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
              />
            </div>

            <div className="border-t pt-4 space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">
                  <HeaderWithTip label="Real-time cost" tipKey="realtime_cost" />
                </span>
                <span className="font-medium">{formatCurrency(realtimeCost)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">
                  <HeaderWithTip label="Batch cost" tipKey="batch_cost" />
                </span>
                <span className="font-medium text-green-600">{formatCurrency(batchCost)}</span>
              </div>
              <div className="flex justify-between pt-3 border-t">
                <span className="font-semibold">
                  <HeaderWithTip label="Customer saves" tipKey="customer_saves" />
                </span>
                <span className="font-bold text-lg text-green-600">
                  {formatCurrency(savings)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Proposed Batch Pricing Table */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <HeaderWithTip label="Proposed Batch Pricing" tipKey="proposed_batch_pricing" />
            <Badge variant="proposed">Illustrative</Badge>
          </CardTitle>
          <CardDescription>
            List prices are from Baseten. Batch prices are proposed at 50% discount.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead><HeaderWithTip label="Model" tipKey="model" /></TableHead>
                <TableHead className="text-right"><HeaderWithTip label="List Input" tipKey="list_input" /></TableHead>
                <TableHead className="text-right"><HeaderWithTip label="List Output" tipKey="list_output" /></TableHead>
                <TableHead className="text-center">
                  <ArrowRight className="w-4 h-4 mx-auto" />
                </TableHead>
                <TableHead className="text-right"><HeaderWithTip label="Batch Input" tipKey="batch_input" /></TableHead>
                <TableHead className="text-right"><HeaderWithTip label="Batch Output" tipKey="batch_output" /></TableHead>
                <TableHead className="text-right"><HeaderWithTip label="Savings" tipKey="savings" /></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {MODELS.map((m) => (
                <TableRow key={m.id}>
                  <TableCell className="font-medium">{m.name}</TableCell>
                  <TableCell className="text-right">{formatCurrency(m.inp)}</TableCell>
                  <TableCell className="text-right">{formatCurrency(m.out)}</TableCell>
                  <TableCell></TableCell>
                  <TableCell className="text-right text-green-600 font-medium">
                    {formatCurrency(m.inp * 0.5)}
                  </TableCell>
                  <TableCell className="text-right text-green-600 font-medium">
                    {formatCurrency(m.out * 0.5)}
                  </TableCell>
                  <TableCell className="text-right">
                    <Badge variant="success">50%</Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Plan Entitlements */}
      <Card>
        <CardHeader>
          <CardTitle>
            <HeaderWithTip label="Batch Entitlements by Plan" tipKey="batch_entitlements_by_plan" />
          </CardTitle>
          <CardDescription>
            <Badge variant="proposed" className="mr-1">Proposed</Badge>
            Queue limits and access by plan tier
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead><HeaderWithTip label="Plan" tipKey="plan" /></TableHead>
                <TableHead><HeaderWithTip label="Batch Access" tipKey="batch_access" /></TableHead>
                <TableHead><HeaderWithTip label="Queue Limit" tipKey="queue_limit" /></TableHead>
                <TableHead><HeaderWithTip label="Completion Window" tipKey="completion_window" /></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell className="font-medium">Pay-as-you-go</TableCell>
                <TableCell>
                  {batchEnabled ? (
                    <Badge variant="success">Included</Badge>
                  ) : (
                    <Badge variant="secondary">Pending</Badge>
                  )}
                </TableCell>
                <TableCell>1B tokens</TableCell>
                <TableCell>24 hours only</TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-medium">Pro</TableCell>
                <TableCell>
                  {batchEnabled ? (
                    <Badge variant="success">Included</Badge>
                  ) : (
                    <Badge variant="secondary">Pending</Badge>
                  )}
                </TableCell>
                <TableCell>5B tokens</TableCell>
                <TableCell>24 hours only</TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-medium">Enterprise</TableCell>
                <TableCell>
                  {batchEnabled ? (
                    <Badge variant="success">Included</Badge>
                  ) : (
                    <Badge variant="secondary">Pending</Badge>
                  )}
                </TableCell>
                <TableCell>Custom</TableCell>
                <TableCell>24h + Flex 1h option</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Footer */}
      <div className="mt-8 p-4 bg-gray-50 rounded-lg">
        <p className="text-xs text-gray-500 text-center">
          Batch Inference is a proposed feature. List prices are from baseten.co/pricing.
          Batch discounts and entitlements are illustrative.
        </p>
      </div>
    </div>
  );
}

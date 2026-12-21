'use client';

import { useState } from 'react';
import { useStore } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { HeaderWithTip } from '@/components/info-tip';
import { formatCurrency, PARTNER_PROGRAMS } from '@/lib/data';
import { formatDate } from '@/lib/dates';
import {
  RefreshCw,
  CheckCircle2,
  Clock,
  ExternalLink,
  Cloud,
  Building2,
  FileSpreadsheet,
  Users,
  Gift,
} from 'lucide-react';

export default function IntegrationsPage() {
  const { salesforceOpportunities, revRecEntries, contracts, customers } = useStore();
  const [syncing, setSyncing] = useState(false);

  const handleSync = () => {
    setSyncing(true);
    setTimeout(() => setSyncing(false), 2000);
  };

  const stageColors: Record<string, string> = {
    'Prospecting': 'bg-stone-100 text-stone-700',
    'Qualification': 'bg-orange-100 text-orange-800',
    'Proposal': 'bg-amber-100 text-amber-800',
    'Negotiation': 'bg-orange-200 text-orange-900',
    'Closed Won': 'bg-green-100 text-green-700',
    'Closed Lost': 'bg-red-100 text-red-700',
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-gray-900">Integrations</h1>
          <Badge variant="proposed">P1</Badge>
        </div>
        <p className="text-gray-500 mt-1">
          Salesforce, NetSuite, and cloud marketplace integrations (simulated)
        </p>
      </div>

      {/* Integration Status */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Cloud className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="font-medium">Salesforce</p>
                  <p className="text-xs text-gray-500">CRM Sync</p>
                </div>
              </div>
              <Badge variant="success" className="text-xs">Connected</Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <FileSpreadsheet className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="font-medium">NetSuite</p>
                  <p className="text-xs text-gray-500">Rev Rec</p>
                </div>
              </div>
              <Badge variant="success" className="text-xs">Connected</Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-orange-100 rounded-lg">
                  <Building2 className="w-5 h-5 text-orange-600" />
                </div>
                <div>
                  <p className="font-medium">AWS Marketplace</p>
                  <p className="text-xs text-gray-500">Private Offers</p>
                </div>
              </div>
              <Badge variant="outline" className="text-xs">P2</Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-orange-100 rounded-lg">
                  <Gift className="w-5 h-5 text-orange-600" />
                </div>
                <div>
                  <p className="font-medium">Partner Programs</p>
                  <p className="text-xs text-gray-500">Startup Credits</p>
                </div>
              </div>
              <Badge variant="outline" className="text-xs">P2</Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Salesforce Opportunities */}
      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Cloud className="w-5 h-5 text-blue-500" />
                <HeaderWithTip label="Salesforce Opportunities" tipKey="salesforce_opportunities" />
                <Badge variant="proposed" className="text-xs">P1</Badge>
              </CardTitle>
              <CardDescription>Synced opportunities and quotes (simulated)</CardDescription>
            </div>
            <Button variant="outline" size="sm" onClick={handleSync} disabled={syncing}>
              <RefreshCw className={`w-4 h-4 mr-2 ${syncing ? 'animate-spin' : ''}`} />
              {syncing ? 'Syncing...' : 'Sync Now'}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead><HeaderWithTip label="Opportunity" tipKey="opportunity" /></TableHead>
                <TableHead><HeaderWithTip label="Account" tipKey="crm_account" /></TableHead>
                <TableHead><HeaderWithTip label="Stage" tipKey="stage" /></TableHead>
                <TableHead className="text-right"><HeaderWithTip label="Amount" tipKey="amount" /></TableHead>
                <TableHead><HeaderWithTip label="Close Date" tipKey="close_date" /></TableHead>
                <TableHead><HeaderWithTip label="Last Sync" tipKey="last_sync" /></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {salesforceOpportunities.map((opp) => (
                <TableRow key={opp.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{opp.name}</span>
                      <ExternalLink className="w-3 h-3 text-gray-400" />
                    </div>
                  </TableCell>
                  <TableCell>{opp.accountName}</TableCell>
                  <TableCell>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${stageColors[opp.stage]}`}>
                      {opp.stage}
                    </span>
                  </TableCell>
                  <TableCell className="text-right font-medium">{formatCurrency(opp.amount)}</TableCell>
                  <TableCell>{formatDate(opp.closeDate)}</TableCell>
                  <TableCell className="text-gray-500 text-sm">
                    <div className="flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3 text-green-500" />
                      Just now
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Revenue Recognition */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-green-500" />
            <HeaderWithTip label="Revenue Recognition (ASC 606)" tipKey="revenue_recognition" />
            <Badge variant="proposed" className="text-xs">P1</Badge>
          </CardTitle>
          <CardDescription>Commit schedules and NetSuite journal entries (simulated)</CardDescription>
        </CardHeader>
        <CardContent>
          {revRecEntries.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <FileSpreadsheet className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p>No revenue recognition entries yet</p>
              <p className="text-sm">Sign a contract to generate ASC 606 schedules</p>
            </div>
          ) : (
            <div className="space-y-4">
              {revRecEntries.map((entry) => (
                <div key={entry.id} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h4 className="font-semibold">
                        {entry.type.charAt(0).toUpperCase() + entry.type.slice(1)} Revenue
                      </h4>
                      <p className="text-sm text-gray-500">
                        Contract: {entry.contractId} • {formatCurrency(entry.amount)}
                      </p>
                    </div>
                    <Badge variant="outline">{entry.priority}</Badge>
                  </div>

                  {entry.journalEntry && (
                    <div className="bg-gray-50 p-3 rounded-lg mb-3">
                      <p className="text-xs font-medium text-gray-700 mb-1">
                        <HeaderWithTip label="NetSuite Journal Entry" tipKey="netsuite_journal" />
                      </p>
                      <pre className="text-xs text-gray-600 font-mono whitespace-pre-wrap">
                        {entry.journalEntry}
                      </pre>
                    </div>
                  )}

                  {entry.asc606Schedule && (
                    <div>
                      <p className="text-xs font-medium text-gray-700 mb-2">
                        <HeaderWithTip label="Recognition Schedule" tipKey="recognition_schedule" />
                      </p>
                      <div className="grid grid-cols-6 gap-2">
                        {entry.asc606Schedule.slice(0, 6).map((period, i) => (
                          <div key={i} className="text-center p-2 bg-green-50 rounded">
                            <p className="text-xs text-gray-500">{period.period}</p>
                            <p className="text-sm font-medium text-green-700">
                              {formatCurrency(period.amount)}
                            </p>
                          </div>
                        ))}
                      </div>
                      {entry.asc606Schedule.length > 6 && (
                        <p className="text-xs text-gray-500 mt-2">
                          +{entry.asc606Schedule.length - 6} more periods
                        </p>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Cloud Marketplace */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="w-5 h-5 text-orange-500" />
            <HeaderWithTip label="Cloud Marketplace Offers" tipKey="cloud_marketplace_offers" />
            <Badge variant="proposed" className="text-xs">P2</Badge>
          </CardTitle>
          <CardDescription>Private offers that draw down cloud commits (simulated)</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4 mb-6">
            {['AWS', 'GCP', 'Azure'].map((provider) => (
              <div key={provider} className="border rounded-lg p-4 text-center">
                <div className="w-12 h-12 mx-auto mb-3 bg-gray-100 rounded-lg flex items-center justify-center">
                  <span className="font-bold text-gray-500">{provider}</span>
                </div>
                <h4 className="font-medium">
                  <HeaderWithTip label={`${provider} Marketplace`} tipKey="provider" />
                </h4>
                <p className="text-sm text-gray-500 mt-1">0 active offers</p>
                <Button variant="outline" size="sm" className="mt-3" disabled>
                  Create Offer
                </Button>
              </div>
            ))}
          </div>

          {/* P2: Marketplace Billing Usage Reporting */}
          <div className="border-t pt-4">
            <div className="flex items-center gap-2 mb-4">
              <h4 className="font-medium">
                <HeaderWithTip label="Marketplace Billing Usage Reporting" tipKey="marketplace_billing" />
              </h4>
              <Badge variant="proposed" className="text-xs">P2</Badge>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead><HeaderWithTip label="Customer" tipKey="customer" /></TableHead>
                    <TableHead><HeaderWithTip label="Provider" tipKey="provider" /></TableHead>
                    <TableHead><HeaderWithTip label="Commit" tipKey="commit" /></TableHead>
                    <TableHead className="text-right"><HeaderWithTip label="Usage Reported" tipKey="usage_reported" /></TableHead>
                    <TableHead className="text-right"><HeaderWithTip label="Remaining" tipKey="remaining" /></TableHead>
                    <TableHead><HeaderWithTip label="Status" tipKey="status" /></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell className="font-medium">CloudFirst Inc</TableCell>
                    <TableCell>AWS</TableCell>
                    <TableCell>{formatCurrency(500000)}</TableCell>
                    <TableCell className="text-right">{formatCurrency(187500)}</TableCell>
                    <TableCell className="text-right">{formatCurrency(312500)}</TableCell>
                    <TableCell><Badge variant="success">Reported</Badge></TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">EnterpriseCo</TableCell>
                    <TableCell>GCP</TableCell>
                    <TableCell>{formatCurrency(250000)}</TableCell>
                    <TableCell className="text-right">{formatCurrency(95000)}</TableCell>
                    <TableCell className="text-right">{formatCurrency(155000)}</TableCell>
                    <TableCell><Badge variant="success">Reported</Badge></TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">AzureTech LLC</TableCell>
                    <TableCell>Azure</TableCell>
                    <TableCell>{formatCurrency(100000)}</TableCell>
                    <TableCell className="text-right">{formatCurrency(42000)}</TableCell>
                    <TableCell className="text-right">{formatCurrency(58000)}</TableCell>
                    <TableCell><Badge variant="warning">Pending</Badge></TableCell>
                  </TableRow>
                </TableBody>
              </Table>
              <p className="text-xs text-gray-500 mt-3">
                Usage reported to cloud marketplaces draws down customer commits. Sample data for demonstration.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Partner Programs */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Gift className="w-5 h-5 text-orange-500" />
            <HeaderWithTip label="Partner & Startup Programs" tipKey="partner_startup_programs" />
            <Badge variant="proposed" className="text-xs">P2</Badge>
          </CardTitle>
          <CardDescription>Credit grants with eligibility rules (illustrative)</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {PARTNER_PROGRAMS.map((program) => (
              <div key={program.id} className="border rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-semibold">{program.name}</h4>
                  <Badge variant="outline">{program.priority}</Badge>
                </div>
                
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">Credit Grant</span>
                    <span className="font-semibold text-green-600">{formatCurrency(program.creditGrant)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">Duration</span>
                    <span className="font-medium">{program.duration} months</span>
                  </div>
                  
                  <div>
                    <p className="text-xs font-medium text-gray-700 mb-1">Eligibility</p>
                    <ul className="text-xs text-gray-500 space-y-1">
                      {program.eligibilityRules.map((rule, i) => (
                        <li key={i}>• {rule}</li>
                      ))}
                    </ul>
                  </div>
                  
                  <div className="pt-2 border-t">
                    <p className="text-xs text-gray-500">
                      <span className="font-medium">Graduation:</span> {program.graduationCriteria}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Footer */}
      <div className="mt-8 p-4 bg-gray-50 rounded-lg">
        <p className="text-xs text-gray-500 text-center">
          All integrations shown are simulated with sample data for demonstration.
          Actual implementation would connect to real Salesforce, NetSuite, and cloud marketplace APIs.
        </p>
      </div>
    </div>
  );
}

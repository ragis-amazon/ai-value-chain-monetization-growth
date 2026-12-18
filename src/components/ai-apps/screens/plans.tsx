'use client';

import { useMemo, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { AiAppsHeaderWithTip } from '@/components/ai-apps/info-tip';
import { QUOTA_ENVELOPES, SEAT_SKUS } from '@/lib/ai-apps/data';
import { useProduct, useProductStore } from '@/components/ai-apps/product-provider';
import { formatUsd } from '@/lib/ai-apps/pricing';

export function AiAppsPlansScreen() {
  const product = useProduct();
  const company = useProductStore((s) => s.company);
  const [entPro, setEntPro] = useState(40);
  const [entMax, setEntMax] = useState(10);
  const [windsurfSeats, setWindsurfSeats] = useState(50);

  const seats = SEAT_SKUS.filter((s) => s.company === company);
  const quotas = QUOTA_ENVELOPES.filter((q) => q.company === company);

  const mixedMrr = useMemo(() => entPro * 40 + entMax * 325, [entPro, entMax]);
  const mixedCredits = useMemo(() => entPro * 1500 + entMax * 10000, [entPro, entMax]);
  const cogMrr = windsurfSeats * 40;
  const cogAcus = windsurfSeats * 10;

  return (
    <div className="w-full max-w-full overflow-x-hidden p-4 sm:p-6 lg:p-8">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">
            Plans, Add-ons &amp; Entitlements
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Mix-and-match seats and quota envelopes — {product.name}
          </p>
        </div>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {seats.map((s) => (
          <Card key={s.id}>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">{s.name}</CardTitle>
              <CardDescription>
                {formatUsd(s.monthlyPrice)}/mo
                {s.annualPrice ? ` · ${formatUsd(s.annualPrice)}/yr` : ''}
              </CardDescription>
            </CardHeader>
            <CardContent className="text-sm text-gray-600">
              <p>
                Included:{' '}
                <span className="font-semibold text-gray-900">
                  {s.includedCreditsOrAcus
                    ? `${s.includedCreditsOrAcus.toLocaleString()} ${s.unit}`
                    : s.unit}
                </span>
              </p>
              {s.notes && <p className="mt-1 text-xs text-gray-500">{s.notes}</p>}
            </CardContent>
          </Card>
        ))}
      </div>

      {company === 'perplexity' ? (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-base">
              <AiAppsHeaderWithTip
                label="Mixed Enterprise Pro + Max seats"
                tipKey="mix_match_seats"
              />
            </CardTitle>
            <CardDescription>
              Proposed hybrid: 1,500 pooled credits / Ent Pro seat; Max keeps heavy agent pool
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Input
              type="number"
              min={0}
              label="Enterprise Pro seats"
              value={entPro}
              onChange={(e) => setEntPro(Math.max(0, Number(e.target.value) || 0))}
            />
            <Input
              type="number"
              min={0}
              label="Enterprise Max seats"
              value={entMax}
              onChange={(e) => setEntMax(Math.max(0, Number(e.target.value) || 0))}
            />
            <div className="rounded-lg bg-teal-50 p-3 text-sm">
              <p>
                Seat MRR: <span className="font-bold">{formatUsd(mixedMrr)}</span>
              </p>
              <p>
                Proposed pool:{' '}
                <span className="font-bold">{mixedCredits.toLocaleString()} credits</span>
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-base">Windsurf Teams + pooled ACUs</CardTitle>
            <CardDescription>
              Proposed hybrid: 10 pooled Devin ACUs / seat across IDE, Cloud, Review
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              type="number"
              min={0}
              label="Windsurf Teams seats"
              value={windsurfSeats}
              onChange={(e) => setWindsurfSeats(Math.max(0, Number(e.target.value) || 0))}
            />
            <div className="rounded-lg bg-teal-50 p-3 text-sm">
              <p>
                Seat MRR: <span className="font-bold">{formatUsd(cogMrr)}</span>
              </p>
              <p>
                Included ACUs: <span className="font-bold">{cogAcus.toLocaleString()}</span>
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Quota envelopes &amp; entitlements</CardTitle>
          <CardDescription>Rolling daily/weekly allowances (published ranges where available)</CardDescription>
        </CardHeader>
        <CardContent>
          {quotas.length === 0 ? (
            <p className="text-sm text-gray-500">
              {company === 'perplexity'
                ? 'Credit pools drive entitlements more than opaque message quotas — see Max 10k credits and Ent Hybrid packaging above.'
                : 'Quota envelopes and ACU pools define entitlements — see Windsurf Teams hybrid packaging above.'}
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Plan</TableHead>
                  <TableHead>Daily</TableHead>
                  <TableHead>Weekly</TableHead>
                  <TableHead>Label</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {quotas.map((q) => (
                  <TableRow key={q.id}>
                    <TableCell className="font-medium">{q.plan}</TableCell>
                    <TableCell>
                      {q.dailyMin}–{q.dailyMax}
                    </TableCell>
                    <TableCell>
                      {q.weeklyMin}–{q.weeklyMax}
                    </TableCell>
                    <TableCell className="text-xs text-gray-500">{q.label}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
          <div className="mt-4 flex flex-wrap gap-2">
            {company === 'perplexity' ? (
              <>
                <Badge variant="outline">Pro / Max / Enterprise Pro &amp; Max</Badge>
                <Badge variant="outline">Sonar / Agent API</Badge>
                <Badge variant="outline">Comet / Computer</Badge>
                <Badge variant="outline">Deep Research</Badge>
                <Badge variant="outline">ZDR / SCIM</Badge>
              </>
            ) : (
              <>
                <Badge variant="outline">Devin Bots (Max+)</Badge>
                <Badge variant="outline">Deep Mode</Badge>
                <Badge variant="outline">DeepWiki deep thinking</Badge>
                <Badge variant="outline">Review: Manual / PR opened / every commit</Badge>
                <Badge variant="outline">BYO ChatGPT / BYOK</Badge>
                <Badge variant="outline">ZDR / SCIM</Badge>
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

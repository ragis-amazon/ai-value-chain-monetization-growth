'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { NebiusHeaderWithTip } from '@/components/nebius/info-tip';
import { NEBIUS_PLANS } from '@/lib/nebius/data';

const ADD_ONS = [
  { name: 'Premium support', detail: 'Named TAM and 4-hour response on enterprise commits' },
  { name: 'SLA 99.5%', detail: 'Reserved capacity SLA with credits on miss' },
  { name: 'ZDR / custom DPA', detail: 'Zero-retention metering metadata; custom DPA' },
  { name: 'Extra regions', detail: 'Capacity block groups outside the default region set' },
  { name: 'WEKA filesystem', detail: 'Attach WEKA at $0.10/GiB-month on unified commits' },
] as const;

export function NebiusPlansScreen() {
  const cloudPlans = NEBIUS_PLANS.filter((p) =>
    ['payg', 'reserved_self_serve', 'enterprise'].includes(p.id)
  );
  const tfPlans = NEBIUS_PLANS.filter((p) => p.id === 'tf_starter' || p.id === 'tf_enterprise');

  return (
    <div className="w-full max-w-full overflow-x-hidden p-4 sm:p-6 lg:p-8">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">
            Plans &amp; Entitlements
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            PAYG, Reserved self-serve, and Enterprise commit — Token Factory Starter and Enterprise
            map onto the same ladder
          </p>
        </div>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        {cloudPlans.map((p) => (
          <Card key={p.id}>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">{p.name}</CardTitle>
              <CardDescription>
                {p.motion === 'self_serve' ? 'Self-serve' : 'Sales-led'}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-1.5">
              {p.entitlements.map((e) => (
                <Badge key={e} variant="outline">
                  {e}
                </Badge>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2">
        {tfPlans.map((p) => (
          <Card key={p.id} className="border-lime-100">
            <CardHeader className="pb-2">
              <CardTitle className="text-base">
                <NebiusHeaderWithTip label={p.name} tipKey="token_factory" />
              </CardTitle>
              <CardDescription>
                {p.motion === 'self_serve' ? 'Self-serve inference' : 'Enterprise inference'}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-1.5">
              {p.entitlements.map((e) => (
                <Badge key={e} variant="secondary">
                  {e}
                </Badge>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Add-ons</CardTitle>
          <CardDescription>
            Attach to Reserved or Enterprise. PAYG can upgrade without changing billing accounts.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {ADD_ONS.map((a) => (
              <li
                key={a.name}
                className="flex flex-wrap items-start justify-between gap-2 rounded-lg border border-gray-100 px-3 py-2"
              >
                <span className="font-medium text-gray-900">{a.name}</span>
                <span className="text-xs text-gray-600">{a.detail}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}

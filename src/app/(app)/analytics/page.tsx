'use client';

import { startTransition, useEffect, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { HeaderWithTip } from '@/components/info-tip';
import { ProductInsightsPanel } from '@/components/product-insights-panel';
import { CustomerInsightsPanel } from '@/components/customer-insights-panel';
import { cn } from '@/lib/utils';
import { Boxes, Users } from 'lucide-react';

type InsightsSection = 'product' | 'customer';

function sectionFromLocation(): InsightsSection {
  if (typeof window === 'undefined') return 'customer';
  try {
    const params = new URLSearchParams(window.location.search);
    const tab = params.get('section') || params.get('tab');
    if (tab === 'product' || tab === 'products') return 'product';
    if (tab === 'customer' || tab === 'customers') return 'customer';
    const hash = window.location.hash.replace(/^#/, '');
    if (
      hash === 'sales-opportunities' ||
      hash === 'high-revenue-growth' ||
      hash === 'customer-cohorts' ||
      hash.startsWith('customer')
    ) {
      return 'customer';
    }
    if (hash.startsWith('product')) return 'product';
  } catch {
    /* ignore */
  }
  return 'customer';
}

export default function ProductsCustomerInsightsPage() {
  const [section, setSection] = useState<InsightsSection>('customer');

  // Client-only deep-link: ?section=customer#sales-opportunities (no useSearchParams / SSR Date)
  useEffect(() => {
    const next = sectionFromLocation();
    startTransition(() => setSection(next));
    const hash = window.location.hash.replace(/^#/, '');
    if (!hash) return;
    const t = window.setTimeout(() => {
      document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <div className="w-full max-w-full overflow-x-hidden p-4 sm:p-6 lg:p-8">
      <div className="mb-6 sm:mb-8">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">
            <HeaderWithTip
              label="Products & Customer Insights"
              tipKey="products_customer_insights"
            />
          </h1>
          <Badge variant="proposed">P1</Badge>
        </div>
        <p className="mt-1 text-sm text-gray-500 sm:text-base">
          Product margin & experiments alongside customer opportunities, growth, and cohorts
        </p>
      </div>

      <div
        className="mb-6 flex flex-wrap gap-2 rounded-xl border border-gray-200 bg-gray-50 p-1.5"
        role="tablist"
        aria-label="Insights section"
      >
        <button
          type="button"
          role="tab"
          aria-selected={section === 'product'}
          onClick={() => setSection('product')}
          className={cn(
            'inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors sm:flex-none',
            section === 'product'
              ? 'bg-white text-indigo-700 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          )}
        >
          <Boxes className="h-4 w-4" aria-hidden />
          <HeaderWithTip label="Product Insights" tipKey="product_insights" />
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={section === 'customer'}
          onClick={() => setSection('customer')}
          className={cn(
            'inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors sm:flex-none',
            section === 'customer'
              ? 'bg-white text-indigo-700 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          )}
        >
          <Users className="h-4 w-4" aria-hidden />
          <HeaderWithTip label="Customer Insights" tipKey="customer_insights" />
        </button>
      </div>

      {section === 'product' ? <ProductInsightsPanel /> : <CustomerInsightsPanel />}

      <div className="mt-8 rounded-lg bg-gray-50 p-4">
        <p className="text-center text-xs text-gray-500">
          All insights data is illustrative sample data for demonstration purposes. Actual
          implementation would connect to real usage and billing systems. Routes:{' '}
          <code className="text-[11px]">/analytics</code> and{' '}
          <code className="text-[11px]">/insights</code>. Ask Moneti on the dashboard for
          opportunity Q&amp;A.
        </p>
      </div>
    </div>
  );
}

'use client';

import { BRAND } from '@/lib/ai-apps/data';
import { useAiAppsStore } from '@/lib/ai-apps/store';
import type { CompanyId } from '@/lib/ai-apps/types';
import { cn } from '@/lib/utils';

export function CompanySwitcher({ className }: { className?: string }) {
  const { company, setCompany } = useAiAppsStore();

  const options: { id: CompanyId; label: string }[] = [
    { id: 'perplexity', label: BRAND.companies.perplexity.label },
    { id: 'cognition', label: BRAND.companies.cognition.label },
  ];

  return (
    <div
      className={cn(
        'inline-flex rounded-lg border border-gray-200 bg-white p-0.5 text-sm',
        className
      )}
      role="group"
      aria-label="Company workspace"
    >
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          onClick={() => setCompany(o.id)}
          className={cn(
            'rounded-md px-3 py-1.5 font-medium transition-colors',
            company === o.id
              ? 'bg-teal-700 text-white'
              : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

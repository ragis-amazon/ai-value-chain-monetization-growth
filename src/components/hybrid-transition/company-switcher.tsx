'use client';

import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { COMPANIES } from '@/lib/hybrid-transition/data';
import { isCompanyId, useHybridTransitionStore } from '@/lib/hybrid-transition/store';
import type { CompanyId } from '@/lib/hybrid-transition/types';
import { cn } from '@/lib/utils';

export function HybridCompanySwitcher({ className }: { className?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const companyId = useHybridTransitionStore((s) => s.companyId);
  const setCompanyId = useHybridTransitionStore((s) => s.setCompanyId);

  const active =
    (isCompanyId(searchParams.get('company')) ? searchParams.get('company') : null) ?? companyId;

  function select(id: CompanyId) {
    setCompanyId(id);
    const params = new URLSearchParams(searchParams.toString());
    params.set('company', id);
    router.replace(`${pathname}?${params.toString()}`);
  }

  return (
    <div className={cn('flex flex-wrap gap-1.5', className)} role="group" aria-label="Company">
      {COMPANIES.map((c) => (
        <button
          key={c.id}
          type="button"
          onClick={() => select(c.id)}
          className={cn(
            'rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors',
            active === c.id
              ? 'bg-orange-600 text-white'
              : 'bg-gray-800 text-gray-300 hover:bg-gray-700 hover:text-white'
          )}
        >
          {c.name}
        </button>
      ))}
    </div>
  );
}

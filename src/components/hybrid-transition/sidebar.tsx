'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Calculator,
  Boxes,
  Coins,
  FileText,
  Receipt,
  Map,
  Menu,
  X,
  ArrowLeft,
} from 'lucide-react';
import { HybridCompanySwitcher } from '@/components/hybrid-transition/company-switcher';
import { getCompany } from '@/lib/hybrid-transition/data';
import { HYBRID_PRD_HREF } from '@/lib/hybrid-transition/product';
import { isCompanyId, useHybridTransitionStore } from '@/lib/hybrid-transition/store';

export const HYBRID_NAV = [
  { name: 'Dashboard', href: '/hybrid-transition/dashboard', icon: LayoutDashboard },
  { name: 'Unit Cost & Margin', href: '/hybrid-transition/unit-cost', icon: Calculator },
  { name: 'Packaging Simulator', href: '/hybrid-transition/packaging', icon: Boxes },
  { name: 'Credits & Caps', href: '/hybrid-transition/credits', icon: Coins },
  { name: 'Hybrid Quoting', href: '/hybrid-transition/quotes', icon: FileText },
  { name: 'Dual-Stack Billing', href: '/hybrid-transition/billing', icon: Receipt },
  { name: 'Migration Planner', href: '/hybrid-transition/migration', icon: Map },
] as const;

export function navHrefsForHybrid(): string[] {
  return HYBRID_NAV.map((item) => item.href);
}

function Brand() {
  const companyId = useHybridTransitionStore((s) => s.companyId);
  const company = getCompany(companyId);
  return (
    <div className="min-w-0">
      <p className="text-sm font-bold leading-tight text-white">Hybrid Transition</p>
      <p className="text-[11px] leading-snug text-gray-400">{company.tagline}</p>
    </div>
  );
}

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const companyId = useHybridTransitionStore((s) => s.companyId);
  const q =
    (isCompanyId(searchParams.get('company')) ? searchParams.get('company') : null) ?? companyId;

  return (
    <>
      {HYBRID_NAV.map((item) => {
        const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
        const href = `${item.href}?company=${q}`;
        return (
          <Link
            key={item.href}
            href={href}
            onClick={onNavigate}
            className={cn(
              'group flex min-h-11 items-center rounded-lg px-3 py-2 text-sm font-medium transition-colors',
              isActive ? 'bg-orange-600 text-white' : 'text-gray-300 hover:bg-gray-800 hover:text-white'
            )}
          >
            <item.icon
              className={cn(
                'mr-3 h-5 w-5 shrink-0',
                isActive ? 'text-amber-200' : 'text-gray-400 group-hover:text-white'
              )}
            />
            <span className="min-w-0 break-words">{item.name}</span>
          </Link>
        );
      })}
    </>
  );
}

function SidebarFooter() {
  return (
    <div className="space-y-3 border-t border-gray-800 p-4">
      <Link
        href={HYBRID_PRD_HREF}
        className="block text-xs font-medium text-orange-300/90 hover:text-orange-200"
      >
        Read Hybrid Transition PRD →
      </Link>
      <Link href="/" className="inline-flex items-center gap-1.5 text-xs text-gray-400 hover:text-white">
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
        Back to Ragi&apos;s Garage
      </Link>
      <p className="text-[11px] leading-relaxed text-gray-500">
        Independent portfolio demo. Public facts as of Dec 2026; all figures illustrative.
      </p>
    </div>
  );
}

export function HybridSidebar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  return (
    <>
      <aside className="hidden min-h-screen w-64 shrink-0 flex-col bg-gray-900 lg:flex">
        <div className="space-y-3 border-b border-gray-800 p-4">
          <Brand />
          <HybridCompanySwitcher />
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          <NavLinks />
        </nav>
        <SidebarFooter />
      </aside>

      <div className="sticky top-0 z-40 flex min-h-12 items-center gap-3 border-b border-gray-800 bg-gray-900 px-3 py-2 lg:hidden">
        <button
          type="button"
          aria-label="Open menu"
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-gray-200 hover:bg-gray-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
          onClick={() => setMobileOpen(true)}
        >
          <Menu className="h-5 w-5" aria-hidden />
        </button>
        <Brand />
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/50"
            aria-label="Close menu"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 flex w-[min(100%,18rem)] max-w-full flex-col bg-gray-900 shadow-xl">
            <div className="flex items-start justify-between gap-2 border-b border-gray-800 p-4">
              <div className="min-w-0 space-y-3">
                <Brand />
                <HybridCompanySwitcher />
              </div>
              <button
                type="button"
                aria-label="Close menu"
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-gray-300 hover:bg-gray-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
                onClick={() => setMobileOpen(false)}
              >
                <X className="h-5 w-5" aria-hidden />
              </button>
            </div>
            <nav className="flex-1 space-y-1 overflow-y-auto p-3">
              <NavLinks onNavigate={() => setMobileOpen(false)} />
            </nav>
            <SidebarFooter />
          </aside>
        </div>
      )}
    </>
  );
}

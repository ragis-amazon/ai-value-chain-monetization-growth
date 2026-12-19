'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  BookOpen,
  Layers,
  Coins,
  Activity,
  FileText,
  Receipt,
  TrendingUp,
  Menu,
  X,
  ArrowLeft,
} from 'lucide-react';

export const NEBIUS_NAV = [
  { name: 'Dashboard', href: '/nebius/dashboard', icon: LayoutDashboard },
  { name: 'Price Book & Margin', href: '/nebius/price-book', icon: BookOpen },
  { name: 'Plans & Entitlements', href: '/nebius/plans', icon: Layers },
  { name: 'Capacity & Credits', href: '/nebius/credits', icon: Coins },
  { name: 'Usage & Metering', href: '/nebius/usage', icon: Activity },
  { name: 'CPQ & Deal Desk', href: '/nebius/quotes', icon: FileText },
  { name: 'Invoices & Revenue', href: '/nebius/billing', icon: Receipt },
  { name: 'Products & Customer Insights', href: '/nebius/insights', icon: TrendingUp },
] as const;

/** Eight Nebius app paths — used by tests and nav. */
export function navHrefsForNebius(): string[] {
  return NEBIUS_NAV.map((item) => item.href);
}

function Brand() {
  return (
    <div className="min-w-0">
      <p className="text-sm font-bold leading-tight text-white">Nebius</p>
      <p className="text-[11px] leading-snug text-gray-400">
        GPU commits, Token Factory, and spot — one margin view.
      </p>
    </div>
  );
}

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <>
      {NEBIUS_NAV.map((item) => {
        const isActive = pathname === item.href || pathname.startsWith(`${item.href}?`);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              'group flex min-h-11 items-center rounded-lg px-3 py-2 text-sm font-medium transition-colors',
              isActive ? 'bg-lime-700 text-white' : 'text-gray-300 hover:bg-gray-800 hover:text-white'
            )}
          >
            <item.icon
              className={cn(
                'mr-3 h-5 w-5 shrink-0',
                isActive ? 'text-lime-100' : 'text-gray-400 group-hover:text-white'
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
        href="/prds/hyperscalers"
        className="block text-xs font-medium text-lime-300/90 hover:text-lime-200"
      >
        Read Hyperscaler PRD →
      </Link>
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs text-gray-400 hover:text-white"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
        Back to Ragi&apos;s Garage
      </Link>
      <p className="text-[11px] leading-relaxed text-gray-500">
        Independent portfolio demo for Nebius. Rates verified Dec 17, 2026.
      </p>
    </div>
  );
}

export function NebiusSidebar() {
  const [mobileOpen, setMobileOpen] = useState(false);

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
        <div className="p-4">
          <Brand />
        </div>
        <nav className="flex-1 space-y-1 px-2 py-4">
          <NavLinks />
        </nav>
        <SidebarFooter />
      </aside>

      <div className="sticky top-0 z-40 flex min-h-12 items-center gap-3 border-b border-gray-800 bg-gray-900 px-3 py-2 lg:hidden">
        <button
          type="button"
          aria-label="Open navigation menu"
          aria-expanded={mobileOpen}
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-gray-200 hover:bg-gray-800"
          onClick={() => setMobileOpen(true)}
        >
          <Menu className="h-5 w-5" aria-hidden />
        </button>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-white">Nebius</p>
        </div>
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <button
            type="button"
            aria-label="Close navigation menu"
            className="absolute inset-0 bg-black/50"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 flex w-[min(100%,18rem)] flex-col bg-gray-900 shadow-xl">
            <div className="flex items-center justify-between gap-2 p-4">
              <Brand />
              <button
                type="button"
                aria-label="Close navigation menu"
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-gray-300 hover:bg-gray-800"
                onClick={() => setMobileOpen(false)}
              >
                <X className="h-5 w-5" aria-hidden />
              </button>
            </div>
            <nav className="flex-1 space-y-1 overflow-y-auto px-2 py-2">
              <NavLinks onNavigate={() => setMobileOpen(false)} />
            </nav>
            <SidebarFooter />
          </aside>
        </div>
      )}
    </>
  );
}

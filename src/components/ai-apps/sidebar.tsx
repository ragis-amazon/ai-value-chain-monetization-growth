'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useProduct, useProductNav } from '@/components/ai-apps/product-provider';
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

const ICONS = [
  LayoutDashboard,
  BookOpen,
  Layers,
  Coins,
  Activity,
  FileText,
  Receipt,
  TrendingUp,
] as const;

function Brand() {
  const product = useProduct();
  return (
    <div className="min-w-0">
      <p className="text-sm font-bold leading-tight text-white">{product.name}</p>
      <p className="text-[11px] leading-snug text-gray-400">{product.tagline}</p>
    </div>
  );
}

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const nav = useProductNav();
  const product = useProduct();
  const activeClass =
    product.accent === 'violet'
      ? 'bg-violet-700 text-white'
      : 'bg-teal-700 text-white';
  const iconActive =
    product.accent === 'violet' ? 'text-violet-100' : 'text-teal-100';

  return (
    <>
      {nav.map((item, i) => {
        const Icon = ICONS[i]!;
        const isActive = pathname === item.href || pathname.startsWith(`${item.href}?`);
        return (
          <Link
            key={item.slug}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              'group flex min-h-11 items-center rounded-lg px-3 py-2 text-sm font-medium transition-colors',
              isActive ? activeClass : 'text-gray-300 hover:bg-gray-800 hover:text-white'
            )}
          >
            <Icon
              className={cn(
                'mr-3 h-5 w-5 shrink-0',
                isActive ? iconActive : 'text-gray-400 group-hover:text-white'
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
  const product = useProduct();
  return (
    <div className="space-y-3 border-t border-gray-800 p-4">
      <Link
        href={product.prdHref}
        className={cn(
          'block text-xs font-medium',
          product.accent === 'violet'
            ? 'text-violet-300/90 hover:text-violet-200'
            : 'text-teal-300/90 hover:text-teal-200'
        )}
      >
        Read AI Applications PRD →
      </Link>
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs text-gray-400 hover:text-white"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
        Back to Ragi&apos;s Garage
      </Link>
      <p className="text-[11px] leading-relaxed text-gray-500">
        Independent portfolio demo for {product.name}. Rates verified Dec 17, 2026. Not affiliated
        with {product.name}.
      </p>
    </div>
  );
}

export function AiAppsSidebar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const product = useProduct();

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
          <p className="truncate text-sm font-semibold text-white">{product.name}</p>
          <p className="truncate text-[11px] text-gray-400">{product.tagline}</p>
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

/** Nav hrefs for a product — used by tests */
export function navHrefsFor(basePath: string): string[] {
  return [
    'dashboard',
    'price-book',
    'plans',
    'credits',
    'sessions',
    'quotes',
    'billing',
    'insights',
  ].map((slug) => `${basePath}/${slug}`);
}

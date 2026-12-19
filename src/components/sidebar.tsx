'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  BookOpen,
  FileText,
  Receipt,
  Rocket,
  BarChart3,
  TrendingUp,
  Link2,
  Server,
  HelpCircle,
  Settings,
  Play,
  UserPlus,
  Menu,
  X,
} from 'lucide-react';

export const NAVIGATION = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Onboarding', href: '/onboarding', icon: UserPlus },
  { name: 'Price Book', href: '/price-book', icon: BookOpen },
  { name: 'Pricing & Margin Manager', href: '/pricing-admin', icon: Settings, badge: 'P1' },
  { name: 'Quotes (CPQ)', href: '/quotes', icon: FileText },
  { name: 'Usage & Billing', href: '/billing', icon: Receipt },
  { name: 'Capacity', href: '/capacity', icon: Server, badge: 'P1' },
  { name: 'Products & Customer Insights', href: '/analytics', icon: TrendingUp, badge: 'P1' },
  { name: 'Integrations', href: '/integrations', icon: Link2, badge: 'P1' },
  { name: 'New Product Launch (GTM)', href: '/product-launch', icon: Rocket },
  { name: 'Walkthrough', href: '/walkthrough', icon: Play },
  { name: 'Docs', href: '/docs', icon: HelpCircle },
] as const;

function Brand() {
  return (
    <div className="flex items-center space-x-2">
      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500">
        <BarChart3 className="h-5 w-5 text-white" />
      </div>
      <div>
        <p className="text-lg font-bold text-white">Monetize</p>
        <p className="text-xs text-gray-400">AI Pricing Platform</p>
      </div>
    </div>
  );
}

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <>
      {NAVIGATION.map((item) => {
        const isActive = pathname === item.href;
        return (
          <Link
            key={item.name}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              'group flex min-h-11 items-center rounded-lg px-3 py-2 font-medium transition-colors',
              item.href === '/product-launch' ? 'text-[13px]' : 'text-sm',
              isActive
                ? 'bg-indigo-600 text-white'
                : 'text-gray-300 hover:bg-gray-800 hover:text-white'
            )}
          >
            <item.icon
              className={cn(
                'mr-3 h-5 w-5 shrink-0',
                isActive ? 'text-white' : 'text-gray-400 group-hover:text-white'
              )}
            />
            <span className="min-w-0 whitespace-nowrap">{item.name}</span>
            {'badge' in item && item.badge && (
              <span className="ml-auto shrink-0 rounded bg-orange-500/20 px-1.5 py-0.5 text-[10px] text-orange-300">
                {item.badge}
              </span>
            )}
          </Link>
        );
      })}
      <p className="px-3 pt-3 text-xs text-gray-500">P1 = next phase</p>
    </>
  );
}

function SidebarFooter() {
  return (
    <div className="border-t border-gray-800 p-4">
      <p className="text-xs leading-relaxed text-gray-500">
        Independent concept demo by Sham.
        <br />
        Not affiliated with Baseten.
      </p>
    </div>
  );
}

export function Sidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Close drawer on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Lock body scroll while drawer is open (client-only; no SSR Date/random)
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
      {/* Desktop sidebar — w-72 so long labels like New Product Launch (GTM) stay one line */}
      <aside className="hidden min-h-screen w-72 shrink-0 flex-col bg-gray-900 lg:flex">
        <div className="p-4">
          <Brand />
        </div>
        <nav className="flex-1 space-y-1 px-2 py-4">
          <NavLinks />
        </nav>
        <SidebarFooter />
      </aside>

      {/* Mobile top bar */}
      <div className="sticky top-0 z-40 flex min-h-12 items-center gap-3 border-b border-gray-800 bg-gray-900 px-3 py-2 lg:hidden">
        <button
          type="button"
          aria-label="Open navigation menu"
          aria-expanded={mobileOpen}
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-gray-200 hover:bg-gray-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          onClick={() => setMobileOpen(true)}
        >
          <Menu className="h-5 w-5" aria-hidden />
        </button>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-white">Monetize</p>
          <p className="truncate text-[11px] text-gray-400">AI Pricing Platform</p>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
          <button
            type="button"
            aria-label="Close navigation menu"
            className="absolute inset-0 bg-black/50"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 flex w-[min(100%,18rem)] max-w-full flex-col bg-gray-900 shadow-xl">
            <div className="flex items-center justify-between gap-2 p-4">
              <Brand />
              <button
                type="button"
                aria-label="Close navigation menu"
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-gray-300 hover:bg-gray-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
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

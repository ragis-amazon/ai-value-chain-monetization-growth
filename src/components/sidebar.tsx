'use client';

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
} from 'lucide-react';

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Onboarding', href: '/onboarding', icon: UserPlus, badge: 'P0' },
  { name: 'Price Book', href: '/price-book', icon: BookOpen },
  { name: 'Pricing & Margin Manager', href: '/pricing-admin', icon: Settings, badge: 'P1' },
  { name: 'Quotes (CPQ)', href: '/quotes', icon: FileText },
  { name: 'Usage & Billing', href: '/billing', icon: Receipt },
  { name: 'Capacity', href: '/capacity', icon: Server, badge: 'P1' },
  { name: 'Analytics', href: '/analytics', icon: TrendingUp, badge: 'P1' },
  { name: 'Integrations', href: '/integrations', icon: Link2, badge: 'P1' },
  { name: 'New Product Launch', href: '/product-launch', icon: Rocket },
  { name: 'Walkthrough', href: '/walkthrough', icon: Play },
  { name: 'Docs', href: '/docs', icon: HelpCircle },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-gray-900 min-h-screen flex flex-col">
      <div className="p-4">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center">
            <BarChart3 className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-white font-bold text-lg">Monetize</p>
            <p className="text-gray-400 text-xs">AI Pricing Platform</p>
          </div>
        </div>
      </div>
      
      <nav className="flex-1 px-2 py-4 space-y-1">
        {navigation.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                'group flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors',
                isActive
                  ? 'bg-indigo-600 text-white'
                  : 'text-gray-300 hover:bg-gray-800 hover:text-white'
              )}
            >
              <item.icon
                className={cn(
                  'mr-3 h-5 w-5',
                  isActive ? 'text-white' : 'text-gray-400 group-hover:text-white'
                )}
              />
              {item.name}
              {'badge' in item && item.badge && (
                <span className="ml-auto text-[10px] px-1.5 py-0.5 rounded bg-orange-500/20 text-orange-300">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
        <p className="px-3 pt-3 text-xs text-gray-500">P1 = next phase</p>
      </nav>

      <div className="p-4 border-t border-gray-800">
        <p className="text-xs text-gray-500 leading-relaxed">
          Independent concept demo by Sham.
          <br />
          Not affiliated with Baseten.
        </p>
      </div>
    </aside>
  );
}

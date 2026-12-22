'use client';

import { Suspense } from 'react';
import { HybridSidebar } from '@/components/hybrid-transition/sidebar';
import { HybridBanner } from '@/components/hybrid-transition/banner';
import { HybridCompanySync } from '@/components/hybrid-transition/company-sync';
import { TooltipProvider } from '@/components/ui/tooltip';

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <TooltipProvider delayDuration={200}>
      <div className="flex min-h-screen min-w-0 flex-col bg-[#f9fafb] lg:flex-row">
        <Suspense fallback={null}>
          <HybridCompanySync />
          <HybridSidebar />
        </Suspense>
        <div className="flex min-w-0 flex-1 flex-col overflow-x-hidden">
          <HybridBanner />
          <main className="min-w-0 flex-1 overflow-x-hidden overflow-y-auto pb-16">{children}</main>
        </div>
      </div>
    </TooltipProvider>
  );
}

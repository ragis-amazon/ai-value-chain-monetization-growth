'use client';

import { FrontierSidebar } from '@/components/frontier/sidebar';
import { FrontierBanner } from '@/components/frontier/banner';
import { TooltipProvider } from '@/components/ui/tooltip';

export default function FrontierAppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <TooltipProvider delayDuration={200}>
      <div className="flex min-h-screen min-w-0 flex-col bg-[#f9fafb] lg:flex-row">
        <FrontierSidebar />
        <div className="flex min-w-0 flex-1 flex-col overflow-x-hidden">
          <FrontierBanner />
          <main className="min-w-0 flex-1 overflow-x-hidden overflow-y-auto pb-16">
            {children}
          </main>
        </div>
      </div>
    </TooltipProvider>
  );
}

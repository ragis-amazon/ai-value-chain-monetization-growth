'use client';

import { NebiusSidebar } from '@/components/nebius/sidebar';
import { NebiusBanner } from '@/components/nebius/banner';
import { TooltipProvider } from '@/components/ui/tooltip';

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <TooltipProvider delayDuration={200}>
      <div className="flex min-h-screen min-w-0 flex-col bg-lime-50 lg:flex-row">
        <NebiusSidebar />
        <div className="flex min-w-0 flex-1 flex-col overflow-x-hidden">
          <NebiusBanner />
          <main className="min-w-0 flex-1 overflow-x-hidden overflow-y-auto pb-16">{children}</main>
        </div>
      </div>
    </TooltipProvider>
  );
}

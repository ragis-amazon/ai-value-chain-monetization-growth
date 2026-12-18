'use client';

import { AiAppsSidebar } from '@/components/ai-apps/sidebar';
import { AiAppsBanner } from '@/components/ai-apps/banner';
import { TooltipProvider } from '@/components/ui/tooltip';

export default function AiAppsLayout({ children }: { children: React.ReactNode }) {
  return (
    <TooltipProvider delayDuration={200}>
      <div className="flex min-h-screen min-w-0 flex-col bg-[#f9fafb] lg:flex-row">
        <AiAppsSidebar />
        <div className="flex min-w-0 flex-1 flex-col overflow-x-hidden">
          <AiAppsBanner />
          <main className="min-w-0 flex-1 overflow-x-hidden overflow-y-auto pb-16">{children}</main>
        </div>
      </div>
    </TooltipProvider>
  );
}

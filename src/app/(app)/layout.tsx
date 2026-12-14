'use client';

import { Sidebar } from '@/components/sidebar';
import { DemoGuide } from '@/components/demo-guide';
import { ComingUpBanner } from '@/components/coming-up-banner';
import { TooltipProvider } from '@/components/ui/tooltip';

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <TooltipProvider delayDuration={200}>
      <div className="flex min-h-screen">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <ComingUpBanner />
          <main className="flex-1 overflow-auto pb-20">{children}</main>
        </div>
        <DemoGuide />
      </div>
    </TooltipProvider>
  );
}

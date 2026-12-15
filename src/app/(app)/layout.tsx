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
      <div className="flex min-h-screen min-w-0 flex-col lg:flex-row">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col overflow-x-hidden">
          <ComingUpBanner />
          {/* Extra bottom pad so floating walkthrough / demo bar never covers content */}
          <main className="min-w-0 flex-1 overflow-x-hidden overflow-y-auto pb-[calc(11rem+env(safe-area-inset-bottom,0px))] sm:pb-[calc(8rem+env(safe-area-inset-bottom,0px))] md:pb-[calc(6.5rem+env(safe-area-inset-bottom,0px))]">
            {children}
          </main>
        </div>
        <DemoGuide />
      </div>
    </TooltipProvider>
  );
}

'use client';

import { Sidebar } from '@/components/sidebar';
import { DemoGuide } from '@/components/demo-guide';

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 overflow-auto pb-20">
        {children}
      </main>
      <DemoGuide />
    </div>
  );
}

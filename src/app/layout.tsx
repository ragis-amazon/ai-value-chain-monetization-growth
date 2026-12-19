import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { PostHogProvider } from '@/components/analytics/posthog-provider';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: "Ragi's Garage — Monetization across the AI Value Chain",
  description:
    "Ragi's Garage: monetization systems for builders across the AI Value Chain. Explore the live Inference Platforms demo.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full">
      <body className={`${inter.className} h-full bg-gray-50`}>
        <PostHogProvider>{children}</PostHogProvider>
      </body>
    </html>
  );
}

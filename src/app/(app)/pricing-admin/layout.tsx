import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Pricing & Margin Manager',
};

export default function PricingAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

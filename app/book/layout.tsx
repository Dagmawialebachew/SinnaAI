import type { Metadata, Viewport } from 'next';

export const metadata: Metadata = {
  title: 'Online booking | Sinna Dental AI',
  description: 'Choose a language and plan your dental visit.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  themeColor: '#0B1937',
};

export default function BookingLayout({ children }: { children: React.ReactNode }) {
  return children;
}

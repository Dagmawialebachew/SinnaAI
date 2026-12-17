import type { Metadata, Viewport } from 'next';
import './globals.css';
import { AppShell } from '@/components/app-shell';

export const metadata: Metadata = {
  title: 'Sinna Dental OS — Clinic Management Software',
  description: 'Easy patient appointments, receptionist queue, chairside treatment notes, and daily cash & Telebirr balancing for dental clinics in Addis Ababa.',
  icons: {
    icon: '/logo-icon.svg',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: '#133622',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full bg-clinic-canvas text-clinic-ink antialiased">
      <head>
        <meta charSet="utf-8" />
        {/* Modern Typography: SF / Inter + Noto Sans Ethiopic for authentic Amharic */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Montserrat:wght@500;600;700;800&family=Poppins:wght@400;500;600;700&family=Noto+Sans+Ethiopic:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full flex flex-col font-sans text-clinic-ink bg-clinic-canvas selection:bg-clinic-lime selection:text-clinic-forest">
        <AppShell>
          {children}
        </AppShell>
      </body>
    </html>
  );
}

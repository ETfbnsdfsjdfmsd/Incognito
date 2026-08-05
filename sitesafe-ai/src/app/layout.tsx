import type { Metadata, Viewport } from 'next';
import { SITE_URL } from '@/lib/env';
import { AnalyticsProvider } from '@/components/analytics-provider';
import { SupportWidget } from '@/components/support-widget';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'SiteSafe AI — SWMS and site safety documents in 90 seconds',
    template: '%s | SiteSafe AI',
  },
  description:
    'Describe the job in plain English and get a job-specific SWMS, risk assessment or toolbox talk, branded with your business details and ready for the builder. Built for Australian trades.',
  keywords: [
    'SWMS template',
    'safe work method statement',
    'SWMS generator Australia',
    'site safety documents',
    'toolbox talk template',
    'risk assessment builder',
    'WHS documents for tradies',
  ],
  openGraph: {
    type: 'website',
    locale: 'en_AU',
    url: SITE_URL,
    siteName: 'SiteSafe AI',
    title: 'SWMS and site safety documents in 90 seconds',
    description:
      'Describe the job. Get a job-specific SWMS with your logo on it, ready for the builder.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SiteSafe AI — SWMS in 90 seconds',
    description: 'Job-specific SWMS, risk assessments and toolbox talks for Australian trades.',
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: '#1f2933',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-AU">
      <body>
        <AnalyticsProvider />
        {children}
        <SupportWidget />
      </body>
    </html>
  );
}

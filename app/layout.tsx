import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono, Noto_Sans_Ethiopic } from 'next/font/google';

import './globals.css';
import { brand } from '@/lib/brand';
import { cn } from '@/lib/utils';

const geist = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});
const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});
const ethiopic = Noto_Sans_Ethiopic({
  variable: '--font-ethiopic',
  subsets: ['ethiopic'],
});

export const metadata: Metadata = {
  metadataBase: new URL(brand.url),
  title: {
    default: `${brand.name} — ${brand.tagline}`,
    template: '%s · Afelu',
  },
  description: brand.description,
  applicationName: brand.name,
  authors: [{ name: 'Yoseph Studios', url: 'https://yoseph.dev' }],
  creator: 'Yoseph Studios',
  publisher: 'Yoseph Studios',
  category: 'technology',
  keywords: [
    'African AI',
    'multilingual AI',
    'Amharic AI',
    'Tigrinya AI',
    'Swahili AI',
    'Yoruba AI',
    'Hausa AI',
    'isiZulu AI',
    'AI assistant',
  ],
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'en',
    url: '/',
    siteName: brand.name,
    title: `${brand.name} — ${brand.tagline}`,
    description: brand.description,
  },
  twitter: {
    card: 'summary_large_image',
    title: `${brand.name} — ${brand.tagline}`,
    description: brand.description,
  },
  appleWebApp: {
    capable: true,
    title: brand.name,
    statusBarStyle: 'black-translucent',
  },
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
};

export const viewport: Viewport = {
  themeColor: '#073d32',
  colorScheme: 'light',
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={cn(
        'h-full antialiased',
        geist.variable,
        geistMono.variable,
        ethiopic.variable,
      )}
    >
      <body className="min-h-full">{children}</body>
    </html>
  );
}

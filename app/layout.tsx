import type { Metadata, Viewport } from 'next';
import { Marcellus } from 'next/font/google';
import './globals.css';

const marcellus = Marcellus({
  weight: '400',
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-marcellus',
});

export const metadata: Metadata = {
  title: 'Emberleaf — Taste Autumn',
  description: 'An editorial scroll-driven story page for Emberleaf tea house.',
  icons: {
    icon: 'data:,',
  },
  openGraph: {
    title: 'Emberleaf — Taste Autumn',
    description: 'An editorial scroll-driven story page for Emberleaf tea house.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Emberleaf — Taste Autumn',
    description: 'An editorial scroll-driven story page for Emberleaf tea house.',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={marcellus.variable}>
      <head>
        <link rel="preconnect" href="https://images.higgs.ai" crossOrigin="anonymous" />
      </head>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}

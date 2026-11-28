import React from 'react';
import type { Metadata, Viewport } from 'next';
import { Cormorant_Garamond, Inter } from 'next/font/google';
import { wedding } from '@/config/wedding';
import {
  formatWeddingDate,
  getCoupleDisplayNames,
  getMetadataBaseUrl,
  getSiteUrl,
  getThemePalette,
  hexToRgbChannels,
} from '@/lib/wedding-helpers';
import './globals.css';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-serif',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

const coupleNames = getCoupleDisplayNames(wedding);
const formattedDate = formatWeddingDate(wedding);
const pageTitle = `${coupleNames} — ${wedding.texts.meta.titleSuffix}`;
const pageDescription = `${wedding.texts.meta.descriptionPrefix} ${coupleNames} · ${formattedDate.fullDate} · ${wedding.venue.name}, ${wedding.venue.city}.`;
const palette = getThemePalette(wedding);

export const metadata: Metadata = {
  metadataBase: getMetadataBaseUrl(wedding),
  title: pageTitle,
  description: pageDescription,
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
  openGraph: {
    title: pageTitle,
    description: pageDescription,
    url: getSiteUrl(wedding),
    siteName: coupleNames,
    locale: wedding.ogLocale,
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: pageTitle,
    description: pageDescription,
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: palette.accent,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const themeStyle = {
    '--wedding-bg': hexToRgbChannels(palette.background),
    '--wedding-surface': hexToRgbChannels(palette.surface),
    '--wedding-surface-alt': hexToRgbChannels(palette.surfaceAlt),
    '--wedding-gold': hexToRgbChannels(palette.gold),
    '--wedding-gold-light': hexToRgbChannels(palette.goldLight),
    '--wedding-gold-dark': hexToRgbChannels(palette.goldDark),
    '--wedding-accent': hexToRgbChannels(palette.accent),
    '--wedding-accent-dark': hexToRgbChannels(palette.accentDark),
    '--wedding-accent-soft': hexToRgbChannels(palette.accentSoft),
    '--wedding-text': hexToRgbChannels(palette.text),
    '--wedding-text-muted': hexToRgbChannels(palette.textMuted),
  } as React.CSSProperties;

  return (
    <html
      lang={wedding.locale.split('-')[0] || 'fr'}
      className={`${cormorant.variable} ${inter.variable}`}
      style={themeStyle}
    >
      <body className="min-h-screen bg-ivory font-sans text-ink antialiased selection:bg-gold/30 selection:text-accent">
        {children}
      </body>
    </html>
  );
}

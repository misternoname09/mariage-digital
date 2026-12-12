import React from 'react';
import type { Metadata, Viewport } from 'next';
import { Amiri, Cormorant_Garamond, Great_Vibes, Inter } from 'next/font/google';
import {
  formatWeddingDate,
  getCoupleDisplayNames,
  getMetadataBaseUrl,
  getSiteUrl,
  getThemePalette,
  hexToRgbChannels,
  isEditorialDuskTheme,
} from '@/lib/wedding-helpers';
import { getEffectiveWeddingState } from '@/lib/wedding-store';
import { WeddingConfigProvider } from '@/components/WeddingConfigContext';
import './globals.css';

export const dynamic = 'force-dynamic';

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

const greatVibes = Great_Vibes({
  subsets: ['latin', 'latin-ext'],
  weight: ['400'],
  variable: '--font-script',
  display: 'swap',
});

const amiri = Amiri({
  subsets: ['arabic', 'latin'],
  weight: ['400', '700'],
  variable: '--font-arabic',
  display: 'swap',
});

export async function generateMetadata(): Promise<Metadata> {
  const { config } = await getEffectiveWeddingState();
  const coupleNames = getCoupleDisplayNames(config);
  const formattedDate = formatWeddingDate(config);
  const pageTitle = `${coupleNames} — ${config.texts.meta.titleSuffix}`;
  const pageDescription = `${config.texts.meta.descriptionPrefix} ${coupleNames} · ${formattedDate.fullDate} · ${config.venue.name}, ${config.venue.city}.`;

  return {
    metadataBase: getMetadataBaseUrl(config),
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
      url: getSiteUrl(config),
      siteName: coupleNames,
      locale: config.ogLocale,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: pageTitle,
      description: pageDescription,
    },
  };
}

export async function generateViewport(): Promise<Viewport> {
  const { config } = await getEffectiveWeddingState();
  const palette = getThemePalette(config);
  return {
    width: 'device-width',
    initialScale: 1,
    themeColor: palette.accent,
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const state = await getEffectiveWeddingState();
  const palette = getThemePalette(state.config);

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
      lang={state.config.locale.split('-')[0] || 'fr'}
      className={`${cormorant.variable} ${inter.variable} ${greatVibes.variable} ${amiri.variable}`}
      style={themeStyle}
      suppressHydrationWarning
    >
      <head>
        {state.config.experience.envelopeEnabled && (
          <link
            rel="preload"
            as="image"
            href="/images/decor/envelope-flap.jpg"
            fetchPriority="high"
          />
        )}
        {isEditorialDuskTheme(state.config) ? (
          <>
            <link
              rel="preload"
              as="image"
              href="/images/decor/hero-floral-corner.jpg"
            />
            <link
              rel="preload"
              as="image"
              href="/images/decor/decor-arch-1.jpg"
            />
          </>
        ) : (
          state.hasCouplePhoto && (
            <link
              rel="preload"
              as="image"
              href={`/api/couple-photo?v=${encodeURIComponent(state.photoVersion)}`}
            />
          )
        )}
      </head>
      <body
        suppressHydrationWarning
        className="min-h-screen bg-ivory font-sans text-ink antialiased selection:bg-gold/30 selection:text-accent"
      >
        <WeddingConfigProvider
          config={state.config}
          photoVersion={state.photoVersion}
        >
          {children}
        </WeddingConfigProvider>
      </body>
    </html>
  );
}

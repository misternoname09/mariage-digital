'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { Download, Smartphone, X, ZoomIn } from 'lucide-react';
import { type WeddingConfig } from '@/config/wedding';
import {
  formatScriptName,
  formatWeddingDate,
  getVenueCityCountry,
  isEditorialDuskTheme,
  isIvoryRoyalTheme,
} from '@/lib/wedding-helpers';
import {
  BotanicalCrest,
  CornerFlourish,
  GoldDivider,
  HeartGoldDivider,
} from '@/components/Ornaments';
import { Reveal } from '@/components/Reveal';
import { useCouplePhotoUrl, useWeddingConfig } from '@/components/WeddingConfigContext';

interface AfficheProps {
  hasCouplePhoto: boolean;
}

interface PosterPreviewProps {
  wedding: WeddingConfig;
  enlarged?: boolean;
  imgSrc: string;
  onImageError: () => void;
  formattedDate: string;
  cityLabel: string;
}

function PosterPreview({
  wedding,
  enlarged = false,
  imgSrc,
  onImageError,
  formattedDate,
  cityLabel,
}: PosterPreviewProps) {
  return (
    <div
      className={`relative mx-auto flex aspect-[4/5] w-full flex-col items-center justify-between overflow-hidden rounded-2xl border-2 border-gold bg-surface p-5 text-center shadow-card ${
        enlarged ? 'max-w-[440px] p-7' : 'max-w-[360px]'
      }`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-2 rounded-xl border border-gold/45"
      />
      <CornerFlourish position="tl" />
      <CornerFlourish position="tr" />
      <CornerFlourish position="bl" />
      <CornerFlourish position="br" />

      <div className="relative z-10 flex flex-col items-center pt-1">
        <BotanicalCrest className="h-6 w-20 text-gold" />
        <span className="mt-1 text-[10px] font-semibold uppercase tracking-[0.26em] text-gold-dark">
          {wedding.texts.hero.eyebrow}
        </span>
      </div>

      {/* Arche photo des mariés sans déformation */}
      <div className="relative z-10 my-2 h-44 w-36 overflow-hidden rounded-t-full rounded-b-xl border-2 border-gold bg-accent sm:h-48 sm:w-40">
        <Image
          src={imgSrc}
          alt={wedding.couple.photoAlt}
          fill
          sizes="(max-width: 480px) 180px, 240px"
          unoptimized
          onError={onImageError}
          className="object-cover object-top"
        />
      </div>

      <div className="relative z-10 flex flex-col items-center px-2">
        <p className="font-serif text-3xl font-semibold leading-tight text-accent sm:text-4xl">
          {wedding.couple.partner1}{' '}
          <span className="font-normal italic text-gold">&amp;</span>{' '}
          {wedding.couple.partner2}
        </p>
        <p className="mt-2 text-xs leading-relaxed text-ink-muted sm:text-sm">
          {wedding.texts.poster.inviteLine}
        </p>
      </div>

      <div className="relative z-10 mt-2 w-full rounded-xl border border-gold/50 bg-ivory px-4 py-2.5">
        <p className="font-serif text-lg font-semibold text-accent">
          {formattedDate}
        </p>
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-gold-dark">
          {cityLabel}
        </p>
      </div>
    </div>
  );
}

export function Affiche({ hasCouplePhoto }: AfficheProps) {
  const wedding = useWeddingConfig();
  const isEditorialDusk = isEditorialDuskTheme(wedding);
  const isIvory = isIvoryRoyalTheme(wedding);
  const couplePhotoUrl = useCouplePhotoUrl();
  const [isZoomOpen, setIsZoomOpen] = useState(false);
  const [imgSrc, setImgSrc] = useState<string>(
    hasCouplePhoto ? couplePhotoUrl : wedding.couple.photoPlaceholder
  );
  const [usingPlaceholder, setUsingPlaceholder] = useState<boolean>(!hasCouplePhoto);

  const formattedDate = formatWeddingDate(wedding);
  const cityLabel = getVenueCityCountry(wedding);

  useEffect(() => {
    if (!isZoomOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsZoomOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isZoomOpen]);

  const handleImageError = () => {
    if (!usingPlaceholder) {
      setImgSrc(wedding.couple.photoPlaceholder);
      setUsingPlaceholder(true);
    }
  };

  if (isEditorialDusk) {
    const scriptP1 = formatScriptName(wedding.couple.partner1);
    const scriptP2 = formatScriptName(wedding.couple.partner2);

    return (
      <section id="affiche" className="px-5 py-12 text-white sm:px-6 sm:py-16">
        <Reveal className="mx-auto max-w-[900px] text-center">
          <h2 className="font-script text-[48px] font-normal leading-none text-white drop-shadow-[0_4px_20px_rgba(12,2,6,0.45)] sm:text-[58px]">
            {wedding.texts.poster.sectionTitle}
          </h2>
          <p className="mt-2 font-serif text-base italic text-[#EEDEC8]/85">
            {wedding.texts.poster.sectionSubtitle}
          </p>

          {/* Triptyque d'arches décoratives sur ordinateur + arche centrale lumineuse cliquable */}
          <div className="relative mt-8 flex items-center justify-center gap-5">
            <div
              aria-hidden="true"
              className="relative hidden aspect-[4/5] w-[215px] shrink-0 overflow-hidden rounded-t-[999px] rounded-b-xl border border-[#F3DEC0]/40 bg-[#EFE2D4] opacity-90 shadow-[0_24px_54px_-18px_rgba(8,1,4,0.7)] md:block"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/decor/decor-arch-1.jpg"
                alt=""
                loading="eager"
                decoding="async"
                className="h-full w-full object-cover object-center"
              />
            </div>

            <button
              type="button"
              onClick={() => setIsZoomOpen(true)}
              aria-label={wedding.texts.poster.zoomAction}
              className="group relative block w-full max-w-[330px] shrink-0 cursor-zoom-in rounded-t-[200px] rounded-b-2xl focus:outline-none focus:ring-2 focus:ring-[#E5CB90]"
            >
              <div className="relative overflow-hidden rounded-t-[200px] rounded-b-2xl border border-[#F3DEC0]/55 bg-[#FFFDF9] p-4 pb-5 shadow-[0_28px_64px_-16px_rgba(8,1,4,0.75)]">
                <div className="relative aspect-[4/5] w-full overflow-hidden rounded-t-[180px] rounded-b-xl bg-[#EFE2D4]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/decor/decor-arch-2.jpg"
                    alt="Montage décoratif floral et lanternes dorées du faire-part"
                    loading="eager"
                    decoding="async"
                    className="h-full w-full object-cover object-center transition duration-500 group-hover:scale-[1.03]"
                  />
                </div>

                <div className="mt-4 px-2">
                  <p className="font-script text-[32px] leading-[1.12] text-[#3A1C21] sm:text-[36px]">
                    <span className="block">{scriptP1}</span>
                    <span className="my-0.5 block font-serif text-xl italic text-[#A17E49]">
                      et
                    </span>
                    <span className="block">{scriptP2}</span>
                  </p>
                  <p className="mt-1.5 font-serif text-sm font-medium tracking-wide text-[#5B2A33]">
                    {formattedDate.fullDate}
                  </p>
                  <p className="mt-0.5 text-[11px] font-medium uppercase tracking-[0.2em] text-[#8E6D45]">
                    {cityLabel}
                  </p>
                </div>
              </div>

              <span className="mt-3 inline-flex min-h-[44px] items-center justify-center gap-1.5 text-xs font-medium text-[#EAD9C0]/85 transition group-hover:text-white">
                <ZoomIn className="h-4 w-4 text-[#E5CB90]" aria-hidden="true" />
                <span>{wedding.texts.poster.zoomHint}</span>
              </span>
            </button>

            <div
              aria-hidden="true"
              className="relative hidden aspect-[4/5] w-[215px] shrink-0 overflow-hidden rounded-t-[999px] rounded-b-xl border border-[#F3DEC0]/40 bg-[#EFE2D4] opacity-90 shadow-[0_24px_54px_-18px_rgba(8,1,4,0.7)] md:block"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/decor/decor-arch-3.jpg"
                alt=""
                loading="eager"
                decoding="async"
                className="h-full w-full object-cover object-center"
              />
            </div>
          </div>

          <div className="mt-3 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <a
              href="/affiche?download=1"
              download="faire-part-mariage.png"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#E5CB90] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#280B12] shadow-[0_12px_26px_-10px_rgba(229,203,144,0.45)] transition hover:bg-[#F0DCA9] focus:outline-none focus:ring-2 focus:ring-[#E5CB90]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>{wedding.texts.poster.downloadPng}</span>
            </a>

            <a
              href="/affiche?format=story&download=1"
              download="faire-part-mariage-story.png"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-[#F3DEC0]/45 bg-white/[0.06] px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF0DF] transition hover:bg-white/15 focus:outline-none focus:ring-2 focus:ring-[#E5CB90]"
            >
              <Smartphone className="h-4 w-4 text-[#E5CB90]" aria-hidden="true" />
              <span>{wedding.texts.poster.downloadStory}</span>
            </a>
          </div>
        </Reveal>

        {isZoomOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={wedding.texts.poster.sectionTitle}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#18050A]/88 p-4 backdrop-blur-sm"
            onClick={() => setIsZoomOpen(false)}
          >
            <div
              className="relative w-full max-w-md"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-3 flex justify-end">
                <button
                  type="button"
                  onClick={() => setIsZoomOpen(false)}
                  aria-label={wedding.texts.poster.closeZoom}
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-full border border-[#E5CB90]/55 bg-[#2B0A13]/90 px-4 text-sm font-medium text-[#FAF0E0] transition hover:bg-[#441321]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                  <span>{wedding.texts.poster.closeZoom}</span>
                </button>
              </div>
              <PosterPreview
                wedding={wedding}
                enlarged
                imgSrc="/images/decor/decor-arch-2.jpg"
                onImageError={handleImageError}
                formattedDate={formattedDate.fullDate}
                cityLabel={cityLabel}
              />
              <div className="mt-4 flex justify-center">
                <a
                  href="/affiche?download=1"
                  download="faire-part-mariage.png"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#E5CB90] px-6 py-3 text-sm font-semibold text-[#2A1116] shadow-gold transition hover:bg-[#F0DCA9]"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>{wedding.texts.poster.downloadPng}</span>
                </a>
              </div>
            </div>
          </div>
        )}
      </section>
    );
  }

  return (
    <section id="affiche" className="px-4 py-14">
      <Reveal className="mx-auto max-w-md text-center">
        {isIvory ? (
          <>
            <h2 className="font-script text-4xl font-normal text-ink/85 sm:text-5xl">
              {wedding.texts.poster.sectionTitle}
            </h2>
            <HeartGoldDivider className="my-3" />
          </>
        ) : (
          <>
            <h2 className="font-serif text-3xl font-semibold text-accent">
              {wedding.texts.poster.sectionTitle}
            </h2>
            <GoldDivider className="my-3" />
          </>
        )}
        <p className="mb-6 text-sm text-ink-muted">
          {wedding.texts.poster.sectionSubtitle}
        </p>

        {/* Visuel interactif avec zoom au toucher */}
        <button
          type="button"
          onClick={() => setIsZoomOpen(true)}
          aria-label={wedding.texts.poster.zoomAction}
          className="group relative block w-full cursor-zoom-in rounded-2xl focus:outline-none focus:ring-2 focus:ring-gold focus:ring-offset-4 focus:ring-offset-ivory"
        >
          <PosterPreview
            wedding={wedding}
            imgSrc={imgSrc}
            onImageError={handleImageError}
            formattedDate={formattedDate.fullDate}
            cityLabel={cityLabel}
          />
          <span className="mt-3 inline-flex min-h-[44px] items-center justify-center gap-1.5 text-xs font-medium text-ink-muted transition group-hover:text-accent">
            <ZoomIn className="h-4 w-4 text-gold-dark" aria-hidden="true" />
            <span>{wedding.texts.poster.zoomHint}</span>
          </span>
        </button>

        {/* Boutons de téléchargement de l'affiche générée par /affiche */}
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <a
            href="/affiche?download=1"
            download="faire-part-mariage.png"
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-ivory shadow-card transition hover:bg-accent-dark focus:outline-none focus:ring-2 focus:ring-gold focus:ring-offset-2 focus:ring-offset-ivory"
          >
            <Download className="h-4 w-4 text-gold-light" aria-hidden="true" />
            <span>{wedding.texts.poster.downloadPng}</span>
          </a>

          <a
            href="/affiche?format=story&download=1"
            download="faire-part-mariage-story.png"
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-gold bg-surface px-5 py-3 text-sm font-medium text-accent transition hover:bg-surface-alt focus:outline-none focus:ring-2 focus:ring-gold focus:ring-offset-2 focus:ring-offset-ivory"
          >
            <Smartphone className="h-4 w-4 text-gold-dark" aria-hidden="true" />
            <span>{wedding.texts.poster.downloadStory}</span>
          </a>
        </div>
      </Reveal>

      {/* Modale de zoom plein écran */}
      {isZoomOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={wedding.texts.poster.sectionTitle}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          onClick={() => setIsZoomOpen(false)}
        >
          <div
            className="relative w-full max-w-md"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex justify-end">
              <button
                type="button"
                onClick={() => setIsZoomOpen(false)}
                aria-label={wedding.texts.poster.closeZoom}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-full border border-gold/60 bg-accent-dark/90 px-4 text-sm font-medium text-ivory transition hover:bg-accent"
              >
                <X className="h-4 w-4" aria-hidden="true" />
                <span>{wedding.texts.poster.closeZoom}</span>
              </button>
            </div>
            <PosterPreview
              wedding={wedding}
              enlarged
              imgSrc={imgSrc}
              onImageError={handleImageError}
              formattedDate={formattedDate.fullDate}
              cityLabel={cityLabel}
            />
            <div className="mt-4 flex justify-center">
              <a
                href="/affiche?download=1"
                download="faire-part-mariage.png"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-gold px-6 py-3 text-sm font-semibold text-accent-dark shadow-gold transition hover:bg-gold-light"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>{wedding.texts.poster.downloadPng}</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

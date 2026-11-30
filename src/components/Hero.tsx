'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { ChevronDown, Heart } from 'lucide-react';
import { type PersonalizedGuest } from '@/config/wedding';
import { formatWeddingDate, isTodoValue } from '@/lib/wedding-helpers';
import { BotanicalCrest } from '@/components/Ornaments';
import { useCouplePhotoUrl, useWeddingConfig } from '@/components/WeddingConfigContext';

interface HeroProps {
  hasCouplePhoto: boolean;
  guest?: PersonalizedGuest | null;
}

export function Hero({ hasCouplePhoto, guest }: HeroProps) {
  const wedding = useWeddingConfig();
  const couplePhotoUrl = useCouplePhotoUrl();
  const [imgSrc, setImgSrc] = useState<string>(
    hasCouplePhoto ? couplePhotoUrl : wedding.couple.photoPlaceholder
  );
  const [usingPlaceholder, setUsingPlaceholder] = useState<boolean>(!hasCouplePhoto);

  useEffect(() => {
    setImgSrc(hasCouplePhoto ? couplePhotoUrl : wedding.couple.photoPlaceholder);
    setUsingPlaceholder(!hasCouplePhoto);
  }, [hasCouplePhoto, couplePhotoUrl, wedding.couple.photoPlaceholder]);

  const formattedDate = formatWeddingDate(wedding);
  const showFormula =
    !isTodoValue(wedding.couple.invitationFormula) ||
    wedding.couple.invitationFormula.startsWith('TODO_');
  const invocationText = wedding.couple.invocation?.trim() ?? '';
  const showInvocation = Boolean(invocationText) && !isTodoValue(invocationText);
  const showLandmark =
    Boolean(wedding.venue.landmark) && !isTodoValue(wedding.venue.landmark);

  return (
    <header
      id="hero"
      className="relative flex min-h-[100svh] w-full flex-col justify-center overflow-hidden bg-accent-dark text-ivory"
    >
      {/* Arrière-plan atmosphérique flouté : habille les écrans larges sans jamais couper les visages */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <Image
          src={imgSrc}
          alt=""
          fill
          priority
          sizes="100vw"
          unoptimized
          className="scale-110 object-cover object-center opacity-30 blur-2xl"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-accent-dark/80 via-accent/70 to-accent-dark/95" />
      </div>

      {/* Contenu éditorial responsive : vertical sur mobile (photo 4:5 intacte en haut + texte en dessous), côte à côte sur grand écran */}
      <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center gap-6 px-4 pb-10 pt-6 sm:px-6 lg:grid lg:grid-cols-[minmax(0,440px)_1fr] lg:items-center lg:gap-12 lg:py-12">
        {/* Colonne Photo : ratio 4:5 respecté à 100 % -> les deux visages sont toujours entièrement visibles */}
        <div className="relative w-full max-w-[390px] lg:max-w-[440px]">
          {usingPlaceholder && (
            <div className="mb-3 text-center">
              <span className="inline-flex items-center rounded-full border border-gold/50 bg-black/45 px-3.5 py-1.5 text-xs font-medium text-gold-light backdrop-blur-sm">
                {wedding.texts.hero.photoTodoBadge}
              </span>
            </div>
          )}

          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-3xl border border-gold/60 bg-accent shadow-2xl">
            <Image
              src={imgSrc}
              alt={wedding.couple.photoAlt}
              fill
              priority
              sizes="(max-width: 640px) 92vw, 440px"
              unoptimized
              onError={() => {
                if (!usingPlaceholder) {
                  setImgSrc(wedding.couple.photoPlaceholder);
                  setUsingPlaceholder(true);
                }
              }}
              className="object-cover object-top"
            />
            {/* Léger fondu uniquement tout en bas du cadre pour la douceur */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-accent-dark/55 to-transparent"
            />
          </div>
        </div>

        {/* Colonne Texte & CTA : parfaitement lisible, ne recouvre jamais les visages */}
        <div className="flex w-full max-w-md flex-col items-center text-center lg:max-w-lg lg:items-center">
          <BotanicalCrest className="mb-2 text-gold-light" />

          {guest && (
            <p className="mb-3 rounded-full border border-gold/50 bg-black/35 px-4 py-1 text-sm font-medium text-gold-light backdrop-blur-sm">
              {guest.greeting ?? guest.displayName}
            </p>
          )}

          <p className="text-xs font-medium uppercase tracking-[0.28em] text-gold-light">
            {wedding.texts.hero.eyebrow}
          </p>

          <h1 className="mt-3 font-serif text-5xl font-semibold leading-[1.06] tracking-wide text-white drop-shadow-sm sm:text-6xl">
            <span className="block">{wedding.couple.partner1}</span>
            <span className="my-0.5 block font-serif text-3xl font-normal italic text-gold-light sm:text-4xl">
              &amp;
            </span>
            <span className="block">{wedding.couple.partner2}</span>
          </h1>

          <div className="my-4 h-px w-24 bg-gold/70" aria-hidden="true" />

          <p className="text-lg font-medium tracking-wide text-ivory">
            {formattedDate.fullDate}
          </p>
          <p className="mt-1 text-sm font-medium text-ivory/90">
            {wedding.venue.name} · {wedding.venue.city}
          </p>
          {showLandmark && (
            <p className="mt-1 inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-black/25 px-3 py-1 text-xs text-gold-light">
              <span>{wedding.texts.venue.landmarkLabel} : {wedding.venue.landmark}</span>
            </p>
          )}

          {(showInvocation || showFormula) && (
            <div className="mt-5 w-full rounded-2xl border border-gold/35 bg-black/30 px-5 py-4 backdrop-blur-sm">
              {showInvocation && (
                <div className="mb-3 flex flex-col items-center">
                  <p
                    dir="auto"
                    className="font-serif text-xl font-medium tracking-wide text-gold-light sm:text-2xl"
                  >
                    {invocationText}
                  </p>
                  <div className="mt-2 h-px w-16 bg-gold/55" aria-hidden="true" />
                </div>
              )}
              {showFormula && (
                <p className="whitespace-pre-line text-[15px] leading-relaxed text-ivory/95">
                  {wedding.couple.invitationFormula}
                </p>
              )}
            </div>
          )}

          <a
            href="#rsvp"
            className="mt-6 inline-flex min-h-[48px] w-full max-w-xs items-center justify-center gap-2 rounded-full border border-gold bg-gold px-7 py-3 text-sm font-semibold uppercase tracking-[0.14em] text-accent-dark shadow-gold transition hover:bg-gold-light focus:outline-none focus:ring-2 focus:ring-gold-light focus:ring-offset-2 focus:ring-offset-accent-dark active:scale-[0.99]"
          >
            <Heart className="h-4 w-4" aria-hidden="true" />
            <span>{wedding.texts.hero.ctaRsvp}</span>
          </a>

          <a
            href="#affiche"
            aria-label={wedding.texts.hero.scrollHint}
            className="mt-4 inline-flex min-h-[44px] items-center gap-1.5 px-3 text-xs uppercase tracking-[0.2em] text-ivory/80 transition hover:text-gold-light"
          >
            <span>{wedding.texts.hero.scrollHint}</span>
            <ChevronDown className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </header>
  );
}

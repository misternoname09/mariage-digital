'use client';

import React, { useState } from 'react';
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

  const formattedDate = formatWeddingDate(wedding);
  const showFormula = !isTodoValue(wedding.couple.invitationFormula) || wedding.couple.invitationFormula.startsWith('TODO_');

  return (
    <header
      id="hero"
      className="relative flex min-h-[100svh] w-full flex-col justify-end overflow-hidden bg-accent text-ivory"
    >
      {/* Photo plein écran des mariés avec voile dégradé pour la lisibilité */}
      <div className="absolute inset-0">
        <Image
          src={imgSrc}
          alt={wedding.couple.photoAlt}
          fill
          priority
          sizes="100vw"
          unoptimized
          onError={() => {
            if (!usingPlaceholder) {
              setImgSrc(wedding.couple.photoPlaceholder);
              setUsingPlaceholder(true);
            }
          }}
          className="object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/25 to-black/85"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-accent-dark/80 via-transparent to-transparent"
        />
      </div>

      {/* Bordure fine dorée sur l'en-tête */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-3 rounded-2xl border border-gold/45 sm:inset-5"
      />

      {usingPlaceholder && (
        <div className="relative z-10 mx-auto mt-6 px-4">
          <span className="inline-flex items-center rounded-full border border-gold/50 bg-black/45 px-3.5 py-1.5 text-xs font-medium text-gold-light backdrop-blur-sm">
            {wedding.texts.hero.photoTodoBadge}
          </span>
        </div>
      )}

      {/* Contenu principal lisible sur le voile dégradé */}
      <div className="relative z-10 mx-auto flex w-full max-w-md flex-col items-center px-6 pb-10 pt-24 text-center">
        <BotanicalCrest className="mb-3 text-gold-light" />

        {guest && (
          <p className="mb-3 rounded-full border border-gold/50 bg-black/35 px-4 py-1 text-sm font-medium text-gold-light backdrop-blur-sm">
            {guest.greeting ?? guest.displayName}
          </p>
        )}

        <p className="text-xs font-medium uppercase tracking-[0.28em] text-gold-light">
          {wedding.texts.hero.eyebrow}
        </p>

        {showFormula && (
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-ivory/90">
            {wedding.couple.invitationFormula}
          </p>
        )}

        <h1 className="mt-4 font-serif text-5xl font-semibold leading-[1.08] tracking-wide text-white drop-shadow-sm sm:text-6xl">
          <span className="block">{wedding.couple.partner1}</span>
          <span className="my-1 block font-serif text-3xl font-normal italic text-gold-light sm:text-4xl">
            &amp;
          </span>
          <span className="block">{wedding.couple.partner2}</span>
        </h1>

        <div className="my-5 h-px w-24 bg-gold/70" aria-hidden="true" />

        <p className="text-base font-medium tracking-wide text-ivory sm:text-lg">
          {formattedDate.fullDate}
        </p>
        <p className="mt-1 text-sm text-ivory/80">
          {wedding.venue.name} · {wedding.venue.city}
        </p>

        <a
          href="#rsvp"
          className="mt-8 inline-flex min-h-[48px] w-full max-w-xs items-center justify-center gap-2 rounded-full border border-gold bg-gold px-7 py-3 text-sm font-semibold uppercase tracking-[0.14em] text-accent-dark shadow-gold transition hover:bg-gold-light focus:outline-none focus:ring-2 focus:ring-gold-light focus:ring-offset-2 focus:ring-offset-accent-dark active:scale-[0.99]"
        >
          <Heart className="h-4 w-4" aria-hidden="true" />
          <span>{wedding.texts.hero.ctaRsvp}</span>
        </a>

        <a
          href="#affiche"
          aria-label={wedding.texts.hero.scrollHint}
          className="mt-5 inline-flex min-h-[44px] items-center gap-1.5 px-3 text-xs uppercase tracking-[0.2em] text-ivory/80 transition hover:text-gold-light"
        >
          <span>{wedding.texts.hero.scrollHint}</span>
          <ChevronDown className="h-4 w-4" aria-hidden="true" />
        </a>
      </div>
    </header>
  );
}

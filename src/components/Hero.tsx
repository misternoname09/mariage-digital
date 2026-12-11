'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { ChevronDown, Heart } from 'lucide-react';
import { type PersonalizedGuest } from '@/config/wedding';
import {
  formatScriptName,
  formatWeddingDate,
  isEditorialDuskTheme,
  isIvoryRoyalTheme,
  isTodoValue,
} from '@/lib/wedding-helpers';
import {
  BotanicalCrest,
  DelicateFlourish,
  EditorialGoldWave,
  HeartGoldDivider,
} from '@/components/Ornaments';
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
  const isEditorialDusk = isEditorialDuskTheme(wedding);
  const isIvory = isIvoryRoyalTheme(wedding);
  const showFormula =
    !isTodoValue(wedding.couple.invitationFormula) ||
    wedding.couple.invitationFormula.startsWith('TODO_');
  const invocationText = wedding.couple.invocation?.trim() ?? '';
  const showInvocation = Boolean(invocationText) && !isTodoValue(invocationText);
  const showLandmark =
    Boolean(wedding.venue.landmark) && !isTodoValue(wedding.venue.landmark);

  const handlePhotoError = () => {
    if (!usingPlaceholder) {
      setImgSrc(wedding.couple.photoPlaceholder);
      setUsingPlaceholder(true);
    }
  };

  /* --------------------------------------------------------------------------
   * Thème éditorial « Aube & Velours » (Page 1 du modèle PDF) :
   * Aube crème dorée, Bismillah, « Avec la bénédiction de leurs familles »,
   * grands prénoms calligraphiés + onde dorée, date & ville en petites capitales
   * -------------------------------------------------------------------------- */
  if (isEditorialDusk) {
    const scriptPartner1 = formatScriptName(wedding.couple.partner1);
    const scriptPartner2 = formatScriptName(wedding.couple.partner2);
    const familiesLabel = wedding.couple.familiesLabel?.trim() ?? '';
    const showFamilies = Boolean(familiesLabel) && !isTodoValue(familiesLabel);
    const maxNameLen = Math.max(scriptPartner1.length, scriptPartner2.length);
    const scriptNameSizeClass =
      maxNameLen > 16
        ? 'text-[42px] leading-[1.08] sm:text-[58px]'
        : maxNameLen > 11
          ? 'text-[54px] leading-[1.02] sm:text-[68px]'
          : 'text-[70px] leading-[0.95] sm:text-[86px]';
    const dateCityLine = formattedDate.isValid
      ? `${formattedDate.weekday} ${formattedDate.dayAndMonthYear}${
          !isTodoValue(wedding.venue.city) ? `, ${wedding.venue.city}` : ''
        }`
      : wedding.event.date;

    return (
      <header
        id="hero"
        className="relative z-10 flex w-full flex-col items-center px-5 pb-3 pt-16 text-center text-[#2C1C14] sm:pt-20"
      >
        {guest && (
          <p className="mb-4 rounded-full border border-[#C9A878]/50 bg-[#FFFDF8]/75 px-4 py-1 text-xs font-medium tracking-wide text-[#6E2233] backdrop-blur-sm">
            {guest.greeting ?? guest.displayName}
          </p>
        )}

        {showInvocation && (
          <p
            dir="auto"
            className="mb-2 font-arabic text-[22px] font-normal tracking-wide text-[#8C6A3E] sm:text-[26px]"
          >
            {invocationText}
          </p>
        )}

        <p className="font-serif text-[16px] italic tracking-[0.02em] text-[#6B5447] sm:text-[18px]">
          Avec la bénédiction de leurs familles
        </p>

        {showFamilies && (
          <p className="mt-1.5 font-serif text-[12.5px] font-semibold uppercase tracking-[0.2em] text-[#9A7640] sm:text-[13.5px]">
            {familiesLabel}
          </p>
        )}

        {/* Prénoms calligraphiés géants adaptés à la longueur des prénoms */}
        <h1 className="mt-5 flex max-w-full flex-col items-center font-script font-normal text-[#2A1912]">
          <span className={`block max-w-full break-words px-2 ${scriptNameSizeClass}`}>
            {scriptPartner1}
          </span>
          <span className="my-1.5 block font-serif text-[25px] font-normal italic leading-none text-[#9B7A47] sm:text-[29px]">
            et
          </span>
          <span className={`block max-w-full break-words px-2 ${scriptNameSizeClass}`}>
            {scriptPartner2}
          </span>
        </h1>

        <EditorialGoldWave className="my-4 sm:my-5" />

        <p className="inline-flex items-center gap-2.5 font-serif text-[13px] font-medium uppercase tracking-[0.22em] text-[#7D6455] sm:text-[14.5px]">
          <span aria-hidden="true" className="text-[8px] text-[#C8A464]">
            ◆
          </span>
          <span>{dateCityLine}</span>
          <span aria-hidden="true" className="text-[8px] text-[#C8A464]">
            ◆
          </span>
        </p>

        {showLandmark && (
          <p className="mt-1.5 font-serif text-[13.5px] italic text-[#8D7162]">
            {wedding.venue.name} · {wedding.venue.landmark}
          </p>
        )}

        {/* Invitation discrète à faire défiler (sans bouton de confirmation de présence) */}
        <a
          href="#notre-union"
          aria-label={wedding.texts.hero.scrollHint}
          className="mt-4 inline-flex min-h-[44px] items-center justify-center gap-1.5 px-4 font-serif text-[12px] uppercase tracking-[0.22em] text-[#8A6D5B] transition hover:text-[#5B2230] focus:outline-none focus:ring-2 focus:ring-[#D6B370]"
        >
          <span>Découvrir l’invitation</span>
          <ChevronDown
            className="h-3.5 w-3.5 animate-bounce text-[#C49F5E]"
            aria-hidden="true"
          />
        </a>
      </header>
    );
  }

  /* --------------------------------------------------------------------------
   * Thème « Ivoire Royal & Or » : carte arche lumineuse, photo en arche dorée,
   * prénoms dorés serif, formule calligraphiée, lanterne + mosquée + fleurs
   * -------------------------------------------------------------------------- */
  if (isIvory) {
    return (
      <header
        id="hero"
        className="relative flex min-h-[100svh] w-full flex-col items-center justify-center overflow-hidden bg-ivory px-3.5 pb-10 pt-5 text-ink sm:px-6 sm:py-10"
      >
        {/* Halo beige sable très doux sur fond blanc-beige */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(222,208,189,0.28)_0%,rgba(250,247,242,0)_58%),radial-gradient(ellipse_at_bottom,rgba(214,197,175,0.22)_0%,rgba(250,247,242,0)_55%)]"
        />

        {/* Carte d'invitation principale en arche Blanc & Beige */}
        <div className="relative z-10 mx-auto w-full max-w-[460px] overflow-hidden rounded-t-[230px] rounded-b-3xl border border-gold/55 bg-surface shadow-[0_22px_60px_-24px_rgba(120,101,80,0.18)] sm:max-w-[500px]">
          {/* Double filet intérieur en arche */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-2.5 rounded-t-[220px] rounded-b-2xl border border-gold/30"
          />

          <div className="relative z-10 flex flex-col items-center px-6 pb-2 pt-9 text-center sm:px-9 sm:pt-11">
            {guest && (
              <p className="mb-3 rounded-full border border-gold/50 bg-ivory px-4 py-1 text-xs font-medium tracking-wide text-accent">
                {guest.greeting ?? guest.displayName}
              </p>
            )}

            {showInvocation && (
              <p
                dir="auto"
                className="mb-1.5 font-arabic text-xl font-normal tracking-wide text-gold-dark sm:text-2xl"
              >
                {invocationText}
              </p>
            )}

            <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-ink-muted">
              {wedding.texts.hero.eyebrow}
            </p>

            {/* Photo des mariés en cadre arche dorée (object-top : aucun visage coupé) */}
            <div className="relative mt-5 w-full max-w-[238px] sm:max-w-[264px]">
              {usingPlaceholder && (
                <div className="mb-2 text-center">
                  <span className="inline-flex items-center rounded-full border border-gold/50 bg-ivory px-3 py-1 text-[11px] font-medium text-gold-dark">
                    {wedding.texts.hero.photoTodoBadge}
                  </span>
                </div>
              )}

              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-t-full rounded-b-2xl border-2 border-gold/70 bg-surface-alt p-1 shadow-gold">
                <div className="relative h-full w-full overflow-hidden rounded-t-full rounded-b-xl bg-ivory">
                  <Image
                    src={imgSrc}
                    alt={wedding.couple.photoAlt}
                    fill
                    priority
                    sizes="(max-width: 640px) 240px, 264px"
                    unoptimized
                    onError={handlePhotoError}
                    className="object-cover object-top"
                  />
                </div>
              </div>
            </div>

            {/* Prénoms en serif beige cachemire avec filets latéraux autour du « & » */}
            <h1 className="mt-6 w-full font-serif text-[42px] font-medium leading-[1.06] tracking-[0.04em] text-accent sm:text-5xl">
              <span className="block">{wedding.couple.partner1}</span>
              <span className="my-1.5 flex items-center justify-center gap-4">
                <span className="h-px w-14 bg-gold/45 sm:w-16" aria-hidden="true" />
                <span className="font-serif text-2xl font-normal italic text-gold-dark sm:text-3xl">
                  &amp;
                </span>
                <span className="h-px w-14 bg-gold/45 sm:w-16" aria-hidden="true" />
              </span>
              <span className="block">{wedding.couple.partner2}</span>
            </h1>

            <DelicateFlourish className="my-3.5 text-gold/80" />

            {showFormula && (
              <p className="max-w-sm whitespace-pre-line text-[13.5px] leading-[1.75] tracking-[0.03em] text-ink/85 sm:text-sm">
                {wedding.couple.invitationFormula}
              </p>
            )}

            <HeartGoldDivider className="my-4" />

            <p className="font-serif text-lg font-semibold tracking-wide text-accent">
              {formattedDate.fullDate}
            </p>
            <p className="mt-0.5 text-xs font-medium uppercase tracking-[0.16em] text-ink-muted">
              {wedding.venue.name} · {wedding.venue.city}
            </p>
            {showLandmark && (
              <p className="mt-1.5 inline-flex items-center rounded-full border border-gold/35 bg-ivory px-3 py-0.5 text-[11px] text-gold-dark">
                {wedding.texts.venue.landmarkLabel} : {wedding.venue.landmark}
              </p>
            )}

            {/* CTA principal + lien programme */}
            <a
              href="#rsvp"
              className="mt-6 inline-flex min-h-[48px] w-full max-w-[270px] items-center justify-center gap-2 rounded-full border border-gold/80 bg-accent px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-ivory shadow-card transition hover:bg-accent-dark focus:outline-none focus:ring-2 focus:ring-gold focus:ring-offset-2 focus:ring-offset-surface active:scale-[0.99]"
            >
              <Heart className="h-4 w-4 text-gold-light" aria-hidden="true" />
              <span>{wedding.texts.hero.ctaRsvp}</span>
            </a>

            <a
              href="#date-heure"
              aria-label={wedding.texts.hero.scrollHint}
              className="mt-2 inline-flex min-h-[44px] items-center gap-1.5 px-3 text-[11px] font-medium uppercase tracking-[0.2em] text-ink-muted transition hover:text-accent"
            >
              <span>{wedding.texts.hero.scrollHint}</span>
              <ChevronDown className="h-3.5 w-3.5 text-gold-dark" aria-hidden="true" />
            </a>
          </div>

          {/* Illustration aquarelle originale adoucie en tons Blanc & Beige */}
          <div className="relative -mt-3 w-full select-none overflow-hidden px-1 pb-1">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/decor/hero-bottom-art.jpg"
              alt=""
              aria-hidden="true"
              loading="lazy"
              decoding="async"
              className="watercolor-blend h-auto w-full object-cover object-bottom saturate-[0.45] brightness-[1.03]"
            />
          </div>
        </div>
      </header>
    );
  }

  /* --------------------------------------------------------------------------
   * Thèmes classiques (Vert profond / Bordeaux) : préservés à l'identique
   * -------------------------------------------------------------------------- */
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
              onError={handlePhotoError}
              className="object-cover object-top"
            />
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
                    className="font-arabic text-xl font-normal tracking-wide text-gold-light sm:text-2xl"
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

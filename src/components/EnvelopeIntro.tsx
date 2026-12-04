'use client';

import React, { useEffect, useState } from 'react';
import { getCoupleDisplayNames, getWaxSealMonogram, isIvoryRoyalTheme } from '@/lib/wedding-helpers';
import { useWeddingConfig } from '@/components/WeddingConfigContext';

/**
 * Sceau de cire organique réaliste avec monogramme doré dynamique (ex. B&A).
 */
function WaxSealBadge({
  monogram,
  glowing,
  isIvory,
}: {
  monogram: string;
  glowing: boolean;
  isIvory: boolean;
}) {
  const gradPrimary = isIvory ? '#C62835' : '#A91E2D';
  const gradDeep = isIvory ? '#6F0E19' : '#580D17';
  const gradMid = isIvory ? '#A61B29' : '#851623';

  return (
    <span className="relative flex h-[102px] w-[102px] items-center justify-center sm:h-[112px] sm:w-[112px]">
      {/* Halo doré chaleureux au repos et intense à l'ouverture */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -inset-4 rounded-full transition-all duration-500 ${
          glowing
            ? 'scale-125 bg-amber-300/75 opacity-100 blur-2xl'
            : 'scale-100 bg-amber-300/40 opacity-85 blur-xl'
        }`}
      />

      <svg
        viewBox="0 0 140 140"
        className={`relative h-full w-full drop-shadow-[0_10px_18px_rgba(95,18,26,0.45)] transition-transform duration-500 ${
          glowing ? 'scale-110' : 'group-hover:scale-105 group-active:scale-95'
        }`}
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="waxOuterGrad" cx="38%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#E14652" />
            <stop offset="35%" stopColor={gradPrimary} />
            <stop offset="78%" stopColor={gradMid} />
            <stop offset="100%" stopColor={gradDeep} />
          </radialGradient>
          <radialGradient id="waxInnerGrad" cx="42%" cy="36%" r="65%">
            <stop offset="0%" stopColor="#D12D3B" />
            <stop offset="55%" stopColor="#9D1725" />
            <stop offset="100%" stopColor="#6D0E18" />
          </radialGradient>
          <linearGradient id="goldEmbossedGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFF2C2" />
            <stop offset="45%" stopColor="#E6BE68" />
            <stop offset="100%" stopColor="#B88934" />
          </linearGradient>
        </defs>

        {/* Bordure de cire organique moulée à la main */}
        <path
          d="M70 10 C84 8, 95 16, 107 20 C119 24, 126 36, 128 49 C130 62, 134 73, 128 86 C122 99, 118 112, 105 119 C92 126, 82 131, 68 129 C54 127, 42 130, 31 121 C20 112, 14 100, 12 86 C10 72, 8 60, 14 47 C20 34, 24 22, 37 16 C50 10, 56 12, 70 10 Z"
          fill="url(#waxOuterGrad)"
        />

        {/* Reflet brillant de cire en haut à gauche */}
        <path
          d="M28 46 C34 28, 52 18, 72 19 C56 23, 41 34, 34 50 Z"
          fill="#FFFFFF"
          fillOpacity="0.22"
        />

        {/* Rebord circulaire pressé */}
        <circle
          cx="70"
          cy="70"
          r="44"
          fill="url(#waxInnerGrad)"
          stroke="url(#goldEmbossedGrad)"
          strokeWidth="2.2"
          strokeOpacity="0.72"
        />
        <circle
          cx="70"
          cy="70"
          r="39"
          fill="none"
          stroke="#590A13"
          strokeWidth="1.2"
          strokeOpacity="0.6"
        />
      </svg>

      {/* Monogramme doré calligraphié dynamique (ex. B&A) */}
      <span
        className="pointer-events-none absolute inset-0 flex -rotate-6 items-center justify-center font-script text-[32px] font-normal leading-none tracking-tight text-[#F6D98B] drop-shadow-[0_1px_2px_rgba(68,8,14,0.85)] sm:text-[36px]"
        style={{ textShadow: '0 1px 0 rgba(255,244,205,0.45), 0 2px 4px rgba(72,10,16,0.75)' }}
      >
        {monogram}
      </span>
    </span>
  );
}

export function EnvelopeIntro() {
  const wedding = useWeddingConfig();
  const [hydrated, setHydrated] = useState(false);
  const [phase, setPhase] = useState<'closed' | 'opening' | 'opened'>(() =>
    wedding.experience.envelopeEnabled ? 'closed' : 'opened'
  );

  useEffect(() => {
    setHydrated(true);
  }, []);

  const monogram = getWaxSealMonogram(wedding);
  const coupleNames = getCoupleDisplayNames(wedding);
  const isIvory = isIvoryRoyalTheme(wedding);

  useEffect(() => {
    if (!wedding.experience.envelopeEnabled) {
      setPhase('opened');
    }
  }, [wedding.experience.envelopeEnabled]);

  useEffect(() => {
    if (phase === 'opened') {
      document.body.style.overflow = '';
      return;
    }
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [phase]);

  const handleOpen = () => {
    if (phase !== 'closed') return;
    setPhase('opening');

    // Permet au lecteur audio flottant de démarrer en douceur sur ce geste utilisateur
    window.dispatchEvent(new CustomEvent('wedding:envelope-opened'));

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    window.setTimeout(
      () => {
        setPhase('opened');
      },
      prefersReduced ? 100 : 780
    );
  };

  if (phase === 'opened') {
    return null;
  }

  const isOpening = phase === 'opening';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={wedding.texts.envelope.sealAriaLabel}
      data-testid="envelope-overlay"
      data-hydrated={hydrated ? 'true' : 'false'}
      className={`fixed inset-0 z-40 flex flex-col items-center justify-start overflow-hidden bg-[#F7F2E9] transition-opacity duration-700 ${
        isOpening ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      {/* Texture papier coton chaleureuse */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_38%,rgba(255,253,248,0.88)_0%,rgba(244,236,223,0.95)_75%,rgba(235,224,206,1)_100%)]"
      />

      {/* Conteneur de l'enveloppe centré (plein écran sur mobile, écrin élégant sur desktop) */}
      <div className="relative flex h-full w-full max-w-[480px] flex-col items-center justify-between bg-[#F9F5EC] shadow-[0_0_80px_rgba(120,96,60,0.14)]">
        {/* Rabat gaufré ivoire descendant du haut + sceau de cire */}
        <div
          className={`relative w-full transition-all duration-700 ease-out ${
            isOpening ? '-translate-y-24 scale-[1.03] opacity-0' : 'translate-y-0 opacity-100'
          }`}
        >
          <div className="relative aspect-square w-full overflow-hidden">
            {/* Illustration gaufrée originale (papier coton ivoire embossé) */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/decor/envelope-flap.jpg"
              alt=""
              aria-hidden="true"
              className="h-full w-full select-none object-cover object-top"
            />

            {/* Dégradé inférieur imperceptible pour fondre parfaitement l'enveloppe dans le bas */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#F9F5EC] to-transparent"
            />

            {/* Bouton sceau de cire positionné sur la pointe du rabat */}
            <button
              type="button"
              onClick={handleOpen}
              data-testid="envelope-seal"
              aria-label={wedding.texts.envelope.sealAriaLabel}
              className="group absolute left-1/2 top-[73%] -translate-x-1/2 -translate-y-1/2 rounded-full focus:outline-none focus:ring-4 focus:ring-gold/60"
            >
              <span className="block rounded-full animate-seal-pulse">
                <WaxSealBadge
                  monogram={monogram}
                  glowing={isOpening}
                  isIvory={isIvory}
                />
              </span>
            </button>
          </div>
        </div>

        {/* Zone basse épurée avec invitation tactile discrète */}
        <div
          className={`relative z-10 flex flex-1 flex-col items-center justify-center px-6 pb-12 pt-2 text-center transition-all duration-500 ${
            isOpening ? 'translate-y-6 opacity-0' : 'translate-y-0 opacity-100'
          }`}
        >
          <p className="font-serif text-xl tracking-[0.16em] text-gold-dark sm:text-2xl">
            {coupleNames}
          </p>
          <button
            type="button"
            onClick={handleOpen}
            className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-full border border-gold/45 bg-surface/85 px-6 py-2 text-xs font-medium uppercase tracking-[0.2em] text-accent shadow-sm backdrop-blur-sm transition hover:border-gold hover:bg-surface focus:outline-none focus:ring-2 focus:ring-gold"
          >
            {wedding.texts.envelope.openHint}
          </button>
        </div>
      </div>
    </div>
  );
}

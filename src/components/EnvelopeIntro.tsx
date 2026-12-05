'use client';

import React, { useEffect, useState } from 'react';
import {
  formatWeddingDate,
  getCoupleDisplayNames,
  getVenueCityCountry,
  getWaxSealMonogram,
  isTodoValue,
} from '@/lib/wedding-helpers';
import { useWeddingConfig } from '@/components/WeddingConfigContext';

/** Particules dorées subtiles qui flottent doucement au-dessus du papier coton */
const AMBIENT_DUST = [
  { top: '12%', left: '14%', size: 4, delay: '0s', duration: '5.6s' },
  { top: '24%', left: '84%', size: 5, delay: '1.1s', duration: '6.2s' },
  { top: '42%', left: '10%', size: 3.5, delay: '2.0s', duration: '5.1s' },
  { top: '54%', left: '88%', size: 4.5, delay: '0.6s', duration: '6.6s' },
  { top: '68%', left: '18%', size: 3.5, delay: '1.8s', duration: '5.8s' },
  { top: '76%', left: '80%', size: 4, delay: '2.6s', duration: '6.0s' },
  { top: '86%', left: '28%', size: 3, delay: '0.9s', duration: '5.4s' },
  { top: '88%', left: '70%', size: 3.5, delay: '1.5s', duration: '6.3s' },
];

/** Éclats d'étoiles dorées qui rayonnent au moment où le sceau se brise */
const SEAL_BURST_SPARKLES = [
  { tx: '-68px', ty: '-48px', size: 6 },
  { tx: '70px', ty: '-42px', size: 5 },
  { tx: '-82px', ty: '8px', size: 4.5 },
  { tx: '84px', ty: '14px', size: 5.5 },
  { tx: '-56px', ty: '64px', size: 5 },
  { tx: '60px', ty: '60px', size: 4.5 },
  { tx: '0px', ty: '-82px', size: 6 },
  { tx: '4px', ty: '82px', size: 5 },
  { tx: '-38px', ty: '-74px', size: 4 },
  { tx: '42px', ty: '-72px', size: 4 },
];

/**
 * Rameau botanique doré délicatement glissé sous le sceau de cire (style haute papeterie).
 */
function PressedGoldSprig({ released }: { released: boolean }) {
  return (
    <svg
      viewBox="0 0 220 120"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none absolute left-1/2 top-1/2 h-[126px] w-[230px] -translate-x-1/2 -translate-y-1/2 transition-all duration-700 ${
        released ? 'scale-110 opacity-0' : 'opacity-95'
      }`}
    >
      <defs>
        <linearGradient id="sprigGold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#EBD295" />
          <stop offset="50%" stopColor="#C89F4B" />
          <stop offset="100%" stopColor="#946D26" />
        </linearGradient>
      </defs>

      {/* Branche gauche délicate */}
      <g stroke="url(#sprigGold)" strokeLinecap="round" strokeLinejoin="round">
        <path d="M98 62 C76 58, 48 48, 22 28" strokeWidth="1.25" />
        <path
          d="M66 53 C56 42, 48 39, 41 42 C46 50, 54 55, 66 53 Z"
          fill="#E5C67E"
          fillOpacity="0.28"
          strokeWidth="1"
        />
        <path
          d="M52 46 C46 33, 38 26, 30 27 C32 37, 40 44, 52 46 Z"
          fill="#E5C67E"
          fillOpacity="0.22"
          strokeWidth="1"
        />
        <path
          d="M72 56 C61 63, 52 67, 44 65 C51 57, 60 54, 72 56 Z"
          fill="#D5AF5C"
          fillOpacity="0.22"
          strokeWidth="1"
        />
        <path
          d="M40 39 C31 44, 24 46, 17 44 C23 37, 31 35, 40 39 Z"
          fill="#E5C67E"
          fillOpacity="0.2"
          strokeWidth="0.95"
        />
        <circle cx="22" cy="28" r="2.2" fill="#E3C174" stroke="none" />
      </g>

      {/* Branche droite délicate */}
      <g stroke="url(#sprigGold)" strokeLinecap="round" strokeLinejoin="round">
        <path d="M122 60 C145 64, 174 74, 198 93" strokeWidth="1.25" />
        <path
          d="M154 68 C164 59, 174 56, 182 58 C176 66, 166 70, 154 68 Z"
          fill="#E5C67E"
          fillOpacity="0.26"
          strokeWidth="1"
        />
        <path
          d="M168 75 C177 69, 186 67, 194 70 C188 77, 178 79, 168 75 Z"
          fill="#E5C67E"
          fillOpacity="0.22"
          strokeWidth="0.95"
        />
        <path
          d="M150 67 C157 79, 165 86, 173 87 C171 77, 162 70, 150 67 Z"
          fill="#D5AF5C"
          fillOpacity="0.24"
          strokeWidth="1"
        />
        <path
          d="M178 81 C182 91, 188 97, 195 98 C194 89, 187 83, 178 81 Z"
          fill="#E5C67E"
          fillOpacity="0.2"
          strokeWidth="0.95"
        />
        <circle cx="198" cy="93" r="2.2" fill="#E3C174" stroke="none" />
      </g>
    </svg>
  );
}

/**
 * Sceau de cire royale sculpté en relief 3D, sans artefact circulaire,
 * avec monogramme doré parfaitement centré et proportionné dans l'anneau gravé.
 */
function RoyalWaxSeal({
  monogram,
  breaking,
}: {
  monogram: string;
  breaking: boolean;
}) {
  return (
    <span className="relative flex h-[112px] w-[112px] items-center justify-center sm:h-[124px] sm:w-[124px]">
      {/* Aura dorée diffuse derrière le sceau (aucun contour circulaire dur) */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -inset-6 rounded-full transition-all duration-500 ${
          breaking
            ? 'scale-150 bg-amber-300/80 opacity-100 blur-2xl'
            : 'animate-envelope-aura bg-[radial-gradient(circle,rgba(229,185,92,0.52)_0%,rgba(229,185,92,0.16)_48%,transparent_74%)] blur-xl'
        }`}
      />

      {/* Éclats d'étoiles dorées lors du clic */}
      {breaking &&
        SEAL_BURST_SPARKLES.map((s, idx) => (
          <span
            key={idx}
            aria-hidden="true"
            className="animate-seal-sparkle pointer-events-none absolute left-1/2 top-1/2 rounded-full bg-[#F8DE94] shadow-[0_0_8px_#F2C96B]"
            style={
              {
                width: `${s.size}px`,
                height: `${s.size}px`,
                '--tx': s.tx,
                '--ty': s.ty,
              } as React.CSSProperties
            }
          />
        ))}

      <svg
        viewBox="0 0 180 180"
        className={`relative h-full w-full overflow-visible transition-all duration-500 ${
          breaking
            ? 'scale-115 opacity-0'
            : 'drop-shadow-[0_14px_20px_rgba(88,16,24,0.42)] group-hover:scale-[1.045] group-active:scale-95'
        }`}
        aria-hidden="true"
      >
        <defs>
          {/* Cire carmin royale coulée à la main */}
          <radialGradient id="royalWaxBody" cx="35%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#E64A55" />
            <stop offset="28%" stopColor="#C11F30" />
            <stop offset="68%" stopColor="#8F1120" />
            <stop offset="92%" stopColor="#650914" />
            <stop offset="100%" stopColor="#4A050D" />
          </radialGradient>

          {/* Cuve centrale pressée par le tampon */}
          <radialGradient id="royalWaxRecess" cx="62%" cy="66%" r="70%">
            <stop offset="0%" stopColor="#B81B2B" />
            <stop offset="55%" stopColor="#8F101E" />
            <stop offset="100%" stopColor="#5D0711" />
          </radialGradient>

          {/* Or métallique embossé haute brillance */}
          <linearGradient id="royalGoldFoil" x1="15%" y1="10%" x2="85%" y2="90%">
            <stop offset="0%" stopColor="#FFF7D6" />
            <stop offset="28%" stopColor="#F0CE7A" />
            <stop offset="58%" stopColor="#D1A144" />
            <stop offset="82%" stopColor="#F4DA91" />
            <stop offset="100%" stopColor="#9C6E1E" />
          </linearGradient>

          {/* Filtre de relief fin sur le monogramme */}
          <filter id="goldEmbossShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="1.4" stdDeviation="1.3" floodColor="#3D040B" floodOpacity="0.85" />
          </filter>

          {/* Masque pour le reflet lumineux glissant */}
          <clipPath id="waxInnerClip">
            <circle cx="90" cy="90" r="56" />
          </clipPath>
        </defs>

        {/* Silhouette de cire organique moulée (rebord épais irrégulier) */}
        <path
          d="M92 12 C110 10, 124 19, 139 26 C153 33, 164 46, 166 64 C168 81, 174 96, 165 113 C156 130, 151 146, 134 156 C117 166, 102 171, 83 168 C65 165, 49 167, 35 155 C21 143, 15 127, 13 108 C11 89, 8 73, 17 56 C26 39, 32 25, 50 18 C67 11, 75 14, 92 12 Z"
          fill="url(#royalWaxBody)"
        />

        {/* Rebord épais de cire en relief autour du tampon */}
        <path
          d="M91 20 C107 19, 120 27, 132 33 C144 39, 154 50, 156 66 C158 80, 162 94, 154 109 C146 123, 141 138, 126 146 C112 154, 99 158, 84 156 C69 154, 55 155, 43 145 C31 135, 25 121, 23 105 C21 89, 20 75, 27 60 C34 45, 41 34, 56 28 C71 22, 77 22, 91 20 Z"
          fill="none"
          stroke="#F47A82"
          strokeWidth="1.6"
          strokeOpacity="0.24"
        />

        {/* Reflet brillant de cire vernie (haut gauche) */}
        <path
          d="M34 59 C43 35, 67 21, 95 22 C73 28, 52 43, 41 66 Z"
          fill="#FFFFFF"
          fillOpacity="0.28"
        />
        <ellipse
          cx="52"
          cy="38"
          rx="10"
          ry="4.5"
          transform="rotate(-34 52 38)"
          fill="#FFFFFF"
          fillOpacity="0.26"
        />

        {/* Éclats subtils de feuille d'or dans la cire extérieure */}
        <circle cx="38" cy="116" r="1.8" fill="#F6DC93" fillOpacity="0.7" />
        <circle cx="144" cy="54" r="1.6" fill="#F6DC93" fillOpacity="0.65" />
        <circle cx="136" cy="134" r="2" fill="#E8BF67" fillOpacity="0.55" />
        <circle cx="52" cy="144" r="1.4" fill="#F6DC93" fillOpacity="0.6" />

        {/* Cuve circulaire centrale pressée */}
        <circle cx="90" cy="90" r="57" fill="url(#royalWaxRecess)" />

        {/* Ombre interne d'enfoncement du tampon */}
        <circle
          cx="90"
          cy="90"
          r="56.5"
          fill="none"
          stroke="#3D040A"
          strokeWidth="2.8"
          strokeOpacity="0.72"
        />

        {/* Anneau d'or extérieur gravé */}
        <circle
          cx="90"
          cy="90"
          r="52"
          fill="none"
          stroke="url(#royalGoldFoil)"
          strokeWidth="2.1"
          strokeOpacity="0.9"
        />

        {/* Couronne perlée intérieure fine */}
        <circle
          cx="90"
          cy="90"
          r="46.5"
          fill="none"
          stroke="url(#royalGoldFoil)"
          strokeWidth="1.15"
          strokeDasharray="1.8 4.4"
          strokeLinecap="round"
          strokeOpacity="0.78"
        />

        {/* Petits ornements étoilés à midi et 6h */}
        <path
          d="M90 36 L91.8 40 L90 44 L88.2 40 Z"
          fill="url(#royalGoldFoil)"
          fillOpacity="0.9"
        />
        <path
          d="M90 136 L91.8 140 L90 144 L88.2 140 Z"
          fill="url(#royalGoldFoil)"
          fillOpacity="0.9"
        />

        {/* Monogramme doré calligraphié, centré avec marge de sécurité dans l'anneau */}
        <g filter="url(#goldEmbossShadow)">
          <text
            x="88"
            y="93"
            textAnchor="middle"
            dominantBaseline="middle"
            fill="url(#royalGoldFoil)"
            style={{
              fontFamily: 'var(--font-script), "Great Vibes", Georgia, serif',
              fontSize: monogram.length > 3 ? '26px' : '31px',
              letterSpacing: '0.5px',
            }}
          >
            {monogram}
          </text>
        </g>

        {/* Reflet lumineux glissant périodiquement sur le tampon */}
        <g clipPath="url(#waxInnerClip)">
          <rect
            x="20"
            y="20"
            width="42"
            height="140"
            fill="#FFF7DA"
            fillOpacity="0.22"
            className="animate-gold-sheen"
          />
        </g>
      </svg>
    </span>
  );
}

export function EnvelopeIntro() {
  const wedding = useWeddingConfig();
  const [hydrated, setHydrated] = useState(false);
  const [phase, setPhase] = useState<'closed' | 'breaking' | 'opening' | 'opened'>(() =>
    wedding.experience.envelopeEnabled ? 'closed' : 'opened'
  );

  useEffect(() => {
    setHydrated(true);
  }, []);

  const monogram = getWaxSealMonogram(wedding);
  const coupleNames = getCoupleDisplayNames(wedding);
  const formattedDate = formatWeddingDate(wedding);
  const cityLabel = getVenueCityCountry(wedding);
  const invocationText = wedding.couple.invocation?.trim() ?? '';
  const showInvocation = Boolean(invocationText) && !isTodoValue(invocationText);
  const showDateLine = formattedDate.isValid && !isTodoValue(cityLabel);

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

    // Permet au lecteur audio flottant de démarrer en douceur sur ce geste utilisateur
    window.dispatchEvent(new CustomEvent('wedding:envelope-opened'));

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setPhase('opening');
      window.setTimeout(() => setPhase('opened'), 120);
      return;
    }

    // Étape 1 : éclat doré et rupture du sceau de cire
    setPhase('breaking');

    // Étape 2 : ouverture 3D du rabat gaufré + glissement de la carte vers le haut
    window.setTimeout(() => {
      setPhase('opening');
    }, 240);

    // Étape 3 : disparition fluide pour dévoiler le faire-part
    window.setTimeout(() => {
      setPhase('opened');
    }, 1120);
  };

  if (phase === 'opened') {
    return null;
  }

  const isBreaking = phase === 'breaking' || phase === 'opening';
  const isOpening = phase === 'opening';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={wedding.texts.envelope.sealAriaLabel}
      data-testid="envelope-overlay"
      data-hydrated={hydrated ? 'true' : 'false'}
      className={`fixed inset-0 z-40 flex items-center justify-center overflow-hidden bg-[#EFE6D7] transition-opacity duration-500 ${
        isOpening ? 'pointer-events-none opacity-0 delay-[420ms]' : 'opacity-100'
      }`}
    >
      {/* Éclairage studio champagne chaleureux (surtout visible sur grand écran autour de l'enveloppe) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_28%,rgba(255,252,246,0.92)_0%,rgba(239,229,211,0.96)_62%,rgba(222,208,185,1)_100%)]"
      />

      {/* Écrin Enveloppe 3D plein écran sur mobile, papier luxe centré sur desktop */}
      <div
        className={`relative flex h-full w-full max-w-[460px] flex-col justify-between overflow-hidden bg-[#FAF6EE] shadow-[0_30px_90px_-20px_rgba(95,72,38,0.28)] transition-transform duration-700 ease-out sm:h-[94svh] sm:max-h-[860px] sm:rounded-[28px] sm:border sm:border-gold/35 ${
          isOpening ? 'translate-y-8 scale-[1.02]' : 'translate-y-0 scale-100'
        }`}
      >
        {/* Grain papier coton unifié (supprime toute démarcation visuelle) */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 h-full w-full opacity-[0.045] mix-blend-multiply"
        >
          <filter id="cottonPaperGrain">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.82"
              numOctaves="3"
              stitchTiles="stitch"
            />
          </filter>
          <rect width="100%" height="100%" filter="url(#cottonPaperGrain)" />
        </svg>

        {/* Plis latéraux et pli inférieur sculptés de la pochette papier */}
        <svg
          aria-hidden="true"
          viewBox="0 0 100 180"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 z-0 h-full w-full"
        >
          <defs>
            <linearGradient id="sideFoldL" x1="0%" y1="50%" x2="100%" y2="50%">
              <stop offset="0%" stopColor="#E6DAC5" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#FAF6EE" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="sideFoldR" x1="100%" y1="50%" x2="0%" y2="50%">
              <stop offset="0%" stopColor="#E6DAC5" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#FAF6EE" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="bottomPocketGrad" x1="50%" y1="0%" x2="50%" y2="100%">
              <stop offset="0%" stopColor="#F5EEE1" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#FAF6EE" stopOpacity="0.2" />
            </linearGradient>
          </defs>
          {/* Pli latéral gauche */}
          <polygon points="0,30 34,96 0,166" fill="url(#sideFoldL)" />
          {/* Pli latéral droit */}
          <polygon points="100,30 66,96 100,166" fill="url(#sideFoldR)" />
          {/* Pochette basse discrète bien en dessous de la calligraphie */}
          <polygon points="0,180 38,154 62,154 100,180" fill="url(#bottomPocketGrad)" />
          <path
            d="M0 179 L38 154 L62 154 L100 179"
            fill="none"
            stroke="#C9A353"
            strokeOpacity="0.16"
            strokeWidth="0.35"
          />
        </svg>

        {/* Fine bordure dorée périmétrique (style carton de luxe) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-3 z-20 rounded-[18px] border border-gold/25"
        />

        {/* Particules dorées flottantes */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
          {AMBIENT_DUST.map((dot, idx) => (
            <span
              key={idx}
              className="animate-gold-dust absolute rounded-full bg-[radial-gradient(circle,#F5D98B_0%,rgba(208,166,78,0.4)_55%,transparent_100%)]"
              style={{
                top: dot.top,
                left: dot.left,
                width: `${dot.size}px`,
                height: `${dot.size}px`,
                animationDelay: dot.delay,
                animationDuration: dot.duration,
              }}
            />
          ))}
        </div>

        {/* === ZONE SUPÉRIEURE : Doublure dorée + Carte glissante + Rabat 3D gaufré === */}
        <div className="envelope-3d-stage relative z-20 w-full">
          <div className="relative aspect-[1/0.86] w-full">
            {/* 1. Doublure intérieure soie champagne-or (révélée lorsque le rabat 3D se lève) */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-x-0 top-0 h-[85%] overflow-hidden transition-opacity duration-500 ${
                isOpening ? 'opacity-100' : 'opacity-0'
              }`}
              style={{
                clipPath: 'polygon(0 0, 100% 0, 100% 19%, 50% 85%, 0 19%)',
              }}
            >
              <div className="h-full w-full bg-[linear-gradient(155deg,#EED79E_0%,#C99F49_48%,#F3E1B2_75%,#B88A32_100%)] opacity-90" />
            </div>

            {/* 2. Sommet épuré de la carte dorée qui glisse hors de la pochette à l'ouverture (sans texte redondant) */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-x-8 top-6 z-10 flex h-36 flex-col items-center justify-start rounded-t-[160px] border border-gold/55 bg-[#FFFDF9] pt-6 shadow-lg transition-all duration-700 ease-out ${
                isOpening
                  ? '-translate-y-8 scale-[1.02] opacity-100'
                  : 'translate-y-8 scale-95 opacity-0'
              }`}
            >
              <div className="h-1.5 w-1.5 rotate-45 bg-gold/75" />
              <div className="mt-2 h-px w-14 bg-gold/45" />
            </div>

            {/* 3. Rabat gaufré 3D découpé exactement sur la pointe en V (zéro raccord carré !) */}
            <div
              className={`envelope-flap-3d relative z-20 h-full w-full ${
                isOpening ? 'envelope-flap-open' : ''
              }`}
              style={{
                filter:
                  'drop-shadow(0 16px 22px rgba(102, 74, 34, 0.22)) drop-shadow(0 4px 8px rgba(102, 74, 34, 0.12))',
              }}
            >
              {/* Face avant gaufrée : découpée exactement sur le V du rabat */}
              <button
                type="button"
                onClick={handleOpen}
                tabIndex={-1}
                aria-hidden="true"
                className="relative block h-full w-full cursor-pointer overflow-hidden border-0 bg-transparent p-0 focus:outline-none"
                style={{
                  clipPath: 'polygon(0 0, 100% 0, 100% 19.6%, 50% 85.0%, 0 19.6%)',
                  backfaceVisibility: 'hidden',
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/decor/envelope-flap.jpg"
                  alt=""
                  className="h-[116.3%] w-full select-none object-cover object-top brightness-[1.015] contrast-[1.03]"
                />

                {/* Fin liseré d'or métallique le long du bord du rabat en V */}
                <svg
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-0 h-full w-full"
                >
                  <defs>
                    <linearGradient id="flapGoldTrim" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#D7B261" stopOpacity="0.4" />
                      <stop offset="35%" stopColor="#F0D48C" stopOpacity="0.88" />
                      <stop offset="50%" stopColor="#C3943A" stopOpacity="0.98" />
                      <stop offset="65%" stopColor="#F0D48C" stopOpacity="0.88" />
                      <stop offset="100%" stopColor="#D7B261" stopOpacity="0.4" />
                    </linearGradient>
                  </defs>
                  {/* Bordure or principale */}
                  <polyline
                    points="0,19.4 50,84.6 100,19.4"
                    fill="none"
                    stroke="url(#flapGoldTrim)"
                    strokeWidth="0.65"
                  />
                  {/* Double filet intérieur ultra-fin */}
                  <polyline
                    points="2.8,19.4 50,80.6 97.2,19.4"
                    fill="none"
                    stroke="#C59C48"
                    strokeOpacity="0.34"
                    strokeWidth="0.3"
                  />
                </svg>
              </button>
            </div>

            {/* 4. Rameau botanique doré + Sceau de cire royal posé sur la pointe du rabat */}
            <div className="absolute left-1/2 top-[84.2%] z-30 -translate-x-1/2 -translate-y-1/2">
              <PressedGoldSprig released={isBreaking} />

              <button
                type="button"
                onClick={handleOpen}
                data-testid="envelope-seal"
                aria-label={wedding.texts.envelope.sealAriaLabel}
                className="group relative flex min-h-[112px] min-w-[112px] items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-4 focus-visible:ring-offset-[#FAF6EE]"
              >
                <RoyalWaxSeal monogram={monogram} breaking={isBreaking} />
              </button>
            </div>
          </div>
        </div>

        {/* === ZONE INFÉRIEURE : Calligraphie royale haute papeterie (sans pilule blanche) === */}
        <div
          className={`relative z-20 flex flex-1 flex-col items-center justify-center px-7 pb-10 pt-10 text-center transition-all duration-500 ${
            isBreaking ? 'translate-y-4 opacity-0' : 'translate-y-0 opacity-100'
          }`}
        >
          {showInvocation && (
            <p
              dir="auto"
              className="mb-2 font-arabic text-base font-normal tracking-wide text-gold-dark/75 sm:text-lg"
            >
              {invocationText}
            </p>
          )}

          {/* Filet doré minimaliste */}
          <div className="mb-3 flex items-center gap-3" aria-hidden="true">
            <span className="h-px w-10 bg-gradient-to-r from-transparent to-gold/60" />
            <span className="h-1.5 w-1.5 rotate-45 bg-gold/80" />
            <span className="h-px w-10 bg-gradient-to-l from-transparent to-gold/60" />
          </div>

          <p className="font-serif text-[26px] font-medium tracking-[0.2em] text-[#9A7430] sm:text-[28px]">
            {coupleNames}
          </p>

          {showDateLine && (
            <p className="mt-1.5 text-xs font-normal tracking-[0.18em] text-ink-muted/90">
              {formattedDate.shortDate} · {cityLabel.split(',')[0]}
            </p>
          )}

          {/* Invitation tactile raffinée sur une seule ligne (cliquable, ≥ 44px) */}
          <button
            type="button"
            onClick={handleOpen}
            className="group relative mt-6 inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap px-4 py-2 text-[10.5px] font-medium uppercase tracking-[0.18em] text-accent/85 transition hover:text-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            <span
              aria-hidden="true"
              className="text-[9px] text-gold transition-transform duration-300 group-hover:scale-125"
            >
              ✦
            </span>
            <span className="border-b border-gold/45 pb-0.5 transition-colors group-hover:border-gold">
              {wedding.texts.envelope.openHint}
            </span>
            <span
              aria-hidden="true"
              className="text-[9px] text-gold transition-transform duration-300 group-hover:scale-125"
            >
              ✦
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

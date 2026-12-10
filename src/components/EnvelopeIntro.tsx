'use client';

import React, { useEffect, useState } from 'react';
import {
  formatWeddingDate,
  getCoupleDisplayNames,
  getVenueCityCountry,
  getWaxSealMonogram,
  isEditorialDuskTheme,
  isTodoValue,
} from '@/lib/wedding-helpers';
import { useWeddingConfig } from '@/components/WeddingConfigContext';

/** Particules beige-nacre subtiles qui flottent doucement au-dessus du papier coton */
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

/** Éclats nacrés beige-blanc qui rayonnent au moment où le sceau se brise */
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
 * Rameau botanique beige sable délicatement glissé sous le sceau de cire.
 */
function PressedBeigeSprig({ released }: { released: boolean }) {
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
        <linearGradient id="sprigBeige" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#DDD0BE" />
          <stop offset="50%" stopColor="#BFA98E" />
          <stop offset="100%" stopColor="#8E7960" />
        </linearGradient>
      </defs>

      {/* Branche gauche délicate */}
      <g stroke="url(#sprigBeige)" strokeLinecap="round" strokeLinejoin="round">
        <path d="M98 62 C76 58, 48 48, 22 28" strokeWidth="1.25" />
        <path
          d="M66 53 C56 42, 48 39, 41 42 C46 50, 54 55, 66 53 Z"
          fill="#E5D9C8"
          fillOpacity="0.4"
          strokeWidth="1"
        />
        <path
          d="M52 46 C46 33, 38 26, 30 27 C32 37, 40 44, 52 46 Z"
          fill="#E5D9C8"
          fillOpacity="0.32"
          strokeWidth="1"
        />
        <path
          d="M72 56 C61 63, 52 67, 44 65 C51 57, 60 54, 72 56 Z"
          fill="#D4C2AB"
          fillOpacity="0.32"
          strokeWidth="1"
        />
        <path
          d="M40 39 C31 44, 24 46, 17 44 C23 37, 31 35, 40 39 Z"
          fill="#E5D9C8"
          fillOpacity="0.28"
          strokeWidth="0.95"
        />
        <circle cx="22" cy="28" r="2.2" fill="#C7B299" stroke="none" />
      </g>

      {/* Branche droite délicate */}
      <g stroke="url(#sprigBeige)" strokeLinecap="round" strokeLinejoin="round">
        <path d="M122 60 C145 64, 174 74, 198 93" strokeWidth="1.25" />
        <path
          d="M154 68 C164 59, 174 56, 182 58 C176 66, 166 70, 154 68 Z"
          fill="#E5D9C8"
          fillOpacity="0.38"
          strokeWidth="1"
        />
        <path
          d="M168 75 C177 69, 186 67, 194 70 C188 77, 178 79, 168 75 Z"
          fill="#E5D9C8"
          fillOpacity="0.32"
          strokeWidth="0.95"
        />
        <path
          d="M150 67 C157 79, 165 86, 173 87 C171 77, 162 70, 150 67 Z"
          fill="#D4C2AB"
          fillOpacity="0.34"
          strokeWidth="1"
        />
        <path
          d="M178 81 C182 91, 188 97, 195 98 C194 89, 187 83, 178 81 Z"
          fill="#E5D9C8"
          fillOpacity="0.28"
          strokeWidth="0.95"
        />
        <circle cx="198" cy="93" r="2.2" fill="#C7B299" stroke="none" />
      </g>
    </svg>
  );
}

/**
 * Sceau de cire satinée beige cachemire sculpté en relief 3D,
 * avec monogramme blanc nacré parfaitement centré dans le double anneau gravé.
 */
function BeigeWaxSeal({
  monogram,
  breaking,
  variant = 'beige',
}: {
  monogram: string;
  breaking: boolean;
  variant?: 'beige' | 'burgundy';
}) {
  const isBurgundy = variant === 'burgundy';
  return (
    <span className="relative flex h-[112px] w-[112px] items-center justify-center sm:h-[124px] sm:w-[124px]">
      {/* Aura douce derrière le sceau */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -inset-6 rounded-full transition-all duration-500 ${
          breaking
            ? isBurgundy
              ? 'scale-150 bg-[#E5C98E]/75 opacity-100 blur-2xl'
              : 'scale-150 bg-[#E6D9C6]/85 opacity-100 blur-2xl'
            : isBurgundy
              ? 'animate-envelope-aura bg-[radial-gradient(circle,rgba(164,66,86,0.38)_0%,rgba(214,179,112,0.18)_48%,transparent_74%)] blur-xl'
              : 'animate-envelope-aura bg-[radial-gradient(circle,rgba(205,186,162,0.52)_0%,rgba(205,186,162,0.16)_48%,transparent_74%)] blur-xl'
        }`}
      />

      {/* Éclats lumineux lors du clic */}
      {breaking &&
        SEAL_BURST_SPARKLES.map((s, idx) => (
          <span
            key={idx}
            aria-hidden="true"
            className={`animate-seal-sparkle pointer-events-none absolute left-1/2 top-1/2 rounded-full ${
              isBurgundy
                ? 'bg-[#F5E0B5] shadow-[0_0_8px_#D6B370]'
                : 'bg-[#F5EDE2] shadow-[0_0_8px_#C7B299]'
            }`}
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
            : isBurgundy
              ? 'drop-shadow-[0_14px_22px_rgba(68,14,26,0.42)] group-hover:scale-[1.045] group-active:scale-95'
              : 'drop-shadow-[0_14px_20px_rgba(92,76,58,0.34)] group-hover:scale-[1.045] group-active:scale-95'
        }`}
        aria-hidden="true"
      >
        <defs>
          {/* Cire satinée : bordeaux velours (Aube & Velours) ou beige cachemire */}
          <radialGradient id="beigeWaxBody" cx="35%" cy="28%" r="72%">
            <stop offset="0%" stopColor={isBurgundy ? '#A93A52' : '#DFD2C0'} />
            <stop offset="30%" stopColor={isBurgundy ? '#842339' : '#C1AC93'} />
            <stop offset="70%" stopColor={isBurgundy ? '#5F1627' : '#9C866C'} />
            <stop offset="93%" stopColor={isBurgundy ? '#440D1B' : '#7B6750'} />
            <stop offset="100%" stopColor={isBurgundy ? '#2F0812' : '#63523E'} />
          </radialGradient>

          {/* Cuve centrale pressée par le tampon */}
          <radialGradient id="beigeWaxRecess" cx="62%" cy="66%" r="70%">
            <stop offset="0%" stopColor={isBurgundy ? '#771E32' : '#B8A287'} />
            <stop offset="58%" stopColor={isBurgundy ? '#581323' : '#957F66'} />
            <stop offset="100%" stopColor={isBurgundy ? '#390A15' : '#725F4A'} />
          </radialGradient>

          {/* Dorure champagne ou blanc nacré embossé */}
          <linearGradient id="pearlWhiteFoil" x1="15%" y1="10%" x2="85%" y2="90%">
            <stop offset="0%" stopColor={isBurgundy ? '#FFF4D8' : '#FFFFFF'} />
            <stop offset="35%" stopColor={isBurgundy ? '#F0D49B' : '#FBF7F1'} />
            <stop offset="68%" stopColor={isBurgundy ? '#D4B06B' : '#EDE2D3'} />
            <stop offset="100%" stopColor={isBurgundy ? '#FFF4D8' : '#FFFFFF'} />
          </linearGradient>

          {/* Filtre de relief fin sur le monogramme */}
          <filter id="pearlEmbossShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow
              dx="0"
              dy="1.3"
              stdDeviation="1.2"
              floodColor={isBurgundy ? '#26050D' : '#4E3F2E'}
              floodOpacity="0.68"
            />
          </filter>

          {/* Masque pour le reflet lumineux glissant */}
          <clipPath id="waxInnerClip">
            <circle cx="90" cy="90" r="56" />
          </clipPath>
        </defs>

        {/* Silhouette de cire organique moulée (rebord épais irrégulier) */}
        <path
          d="M92 12 C110 10, 124 19, 139 26 C153 33, 164 46, 166 64 C168 81, 174 96, 165 113 C156 130, 151 146, 134 156 C117 166, 102 171, 83 168 C65 165, 49 167, 35 155 C21 143, 15 127, 13 108 C11 89, 8 73, 17 56 C26 39, 32 25, 50 18 C67 11, 75 14, 92 12 Z"
          fill="url(#beigeWaxBody)"
        />

        {/* Rebord épais de cire en relief autour du tampon */}
        <path
          d="M91 20 C107 19, 120 27, 132 33 C144 39, 154 50, 156 66 C158 80, 162 94, 154 109 C146 123, 141 138, 126 146 C112 154, 99 158, 84 156 C69 154, 55 155, 43 145 C31 135, 25 121, 23 105 C21 89, 20 75, 27 60 C34 45, 41 34, 56 28 C71 22, 77 22, 91 20 Z"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="1.6"
          strokeOpacity="0.34"
        />

        {/* Reflet brillant de cire satinée (haut gauche) */}
        <path
          d="M34 59 C43 35, 67 21, 95 22 C73 28, 52 43, 41 66 Z"
          fill="#FFFFFF"
          fillOpacity="0.34"
        />
        <ellipse
          cx="52"
          cy="38"
          rx="10"
          ry="4.5"
          transform="rotate(-34 52 38)"
          fill="#FFFFFF"
          fillOpacity="0.32"
        />

        {/* Éclats subtils nacrés dans la cire extérieure */}
        <circle cx="38" cy="116" r="1.8" fill="#FFFDF9" fillOpacity="0.7" />
        <circle cx="144" cy="54" r="1.6" fill="#FFFDF9" fillOpacity="0.65" />
        <circle cx="136" cy="134" r="2" fill="#F2E8DA" fillOpacity="0.55" />
        <circle cx="52" cy="144" r="1.4" fill="#FFFDF9" fillOpacity="0.6" />

        {/* Cuve circulaire centrale pressée */}
        <circle cx="90" cy="90" r="57" fill="url(#beigeWaxRecess)" />

        {/* Ombre interne d'enfoncement du tampon */}
        <circle
          cx="90"
          cy="90"
          r="56.5"
          fill="none"
          stroke="#544433"
          strokeWidth="2.6"
          strokeOpacity="0.58"
        />

        {/* Anneau blanc nacré extérieur gravé */}
        <circle
          cx="90"
          cy="90"
          r="52"
          fill="none"
          stroke="url(#pearlWhiteFoil)"
          strokeWidth="2.1"
          strokeOpacity="0.92"
        />

        {/* Couronne perlée intérieure fine */}
        <circle
          cx="90"
          cy="90"
          r="46.5"
          fill="none"
          stroke="url(#pearlWhiteFoil)"
          strokeWidth="1.15"
          strokeDasharray="1.8 4.4"
          strokeLinecap="round"
          strokeOpacity="0.8"
        />

        {/* Petits ornements étoilés à midi et 6h */}
        <path
          d="M90 36 L91.8 40 L90 44 L88.2 40 Z"
          fill="url(#pearlWhiteFoil)"
          fillOpacity="0.92"
        />
        <path
          d="M90 136 L91.8 140 L90 144 L88.2 140 Z"
          fill="url(#pearlWhiteFoil)"
          fillOpacity="0.92"
        />

        {/* Monogramme blanc nacré calligraphié, centré avec marge de sécurité */}
        <g filter="url(#pearlEmbossShadow)">
          <text
            x="88"
            y="93"
            textAnchor="middle"
            dominantBaseline="middle"
            fill="url(#pearlWhiteFoil)"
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
            fill="#FFFFFF"
            fillOpacity="0.24"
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

  const isEditorialDusk = isEditorialDuskTheme(wedding);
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

    window.dispatchEvent(new CustomEvent('wedding:envelope-opened'));

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setPhase('opening');
      window.setTimeout(() => setPhase('opened'), 120);
      return;
    }

    setPhase('breaking');

    window.setTimeout(() => {
      setPhase('opening');
    }, 240);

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
      className={`fixed inset-0 z-40 flex items-center justify-center overflow-hidden bg-[#F2ECE3] transition-opacity duration-500 ${
        isOpening ? 'pointer-events-none opacity-0 delay-[420ms]' : 'opacity-100'
      }`}
    >
      {/* Éclairage studio blanc-beige doux */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_28%,rgba(255,255,255,0.96)_0%,rgba(244,238,229,0.96)_62%,rgba(233,223,209,1)_100%)]"
      />

      {/* Écrin Enveloppe 3D Blanc & Beige plein écran sur mobile, centré sur desktop */}
      <div
        className={`relative flex h-full w-full max-w-[460px] flex-col justify-between overflow-hidden bg-[#FDFBF8] shadow-[0_30px_90px_-20px_rgba(110,94,74,0.22)] transition-transform duration-700 ease-out sm:h-[94svh] sm:max-h-[860px] sm:rounded-[28px] sm:border sm:border-gold/40 ${
          isOpening ? 'translate-y-8 scale-[1.02]' : 'translate-y-0 scale-100'
        }`}
      >
        {/* Texture papier coton légère en CSS pur (60 FPS fluides sur mobile) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(rgba(155,137,114,0.045)_1px,transparent_0)] [background-size:16px_16px]"
        />

        {/* Plis latéraux et pli inférieur beige sable de la pochette papier */}
        <svg
          aria-hidden="true"
          viewBox="0 0 100 180"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 z-0 h-full w-full"
        >
          <defs>
            <linearGradient id="sideFoldL" x1="0%" y1="50%" x2="100%" y2="50%">
              <stop offset="0%" stopColor="#E6DDD0" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#FDFBF8" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="sideFoldR" x1="100%" y1="50%" x2="0%" y2="50%">
              <stop offset="0%" stopColor="#E6DDD0" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#FDFBF8" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="bottomPocketGrad" x1="50%" y1="0%" x2="50%" y2="100%">
              <stop offset="0%" stopColor="#F3ECE1" stopOpacity="0.78" />
              <stop offset="100%" stopColor="#FDFBF8" stopOpacity="0.25" />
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
            stroke="#C7B299"
            strokeOpacity="0.28"
            strokeWidth="0.35"
          />
        </svg>

        {/* Fine bordure beige sable périmétrique */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-3 z-20 rounded-[18px] border border-gold/35"
        />

        {/* Particules nacrées beige-blanc flottantes */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
          {AMBIENT_DUST.map((dot, idx) => (
            <span
              key={idx}
              className="animate-gold-dust absolute rounded-full bg-[radial-gradient(circle,#E6D9C7_0%,rgba(199,178,153,0.45)_55%,transparent_100%)]"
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

        {/* === ZONE SUPÉRIEURE : Doublure beige satinée + Carte glissante + Rabat 3D gaufré blanc === */}
        <div className="envelope-3d-stage relative z-20 w-full">
          <div className="relative aspect-[1/0.86] w-full">
            {/* 1. Doublure intérieure soie beige sable (révélée lorsque le rabat 3D se lève) */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-x-0 top-0 h-[85%] overflow-hidden transition-opacity duration-500 ${
                isOpening ? 'opacity-100' : 'opacity-0'
              }`}
              style={{
                clipPath: 'polygon(0 0, 100% 0, 100% 19%, 50% 85%, 0 19%)',
              }}
            >
              <div className="h-full w-full bg-[linear-gradient(155deg,#EFE7DC_0%,#D3C1AA_48%,#F5EFE6_76%,#BCA68B_100%)] opacity-95" />
            </div>

            {/* 2. Sommet épuré de la carte blanche qui glisse hors de la pochette à l'ouverture */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-x-8 top-6 z-10 flex h-36 flex-col items-center justify-start rounded-t-[160px] border border-gold/55 bg-white pt-6 shadow-lg transition-all duration-700 ease-out ${
                isOpening
                  ? '-translate-y-8 scale-[1.02] opacity-100'
                  : 'translate-y-8 scale-95 opacity-0'
              }`}
            >
              <div className="h-1.5 w-1.5 rotate-45 bg-gold/80" />
              <div className="mt-2 h-px w-14 bg-gold/50" />
            </div>

            {/* 3. Rabat gaufré 3D blanc coton découpé exactement sur la pointe en V */}
            <div
              className={`envelope-flap-3d relative z-20 h-full w-full ${
                isOpening ? 'envelope-flap-open' : ''
              }`}
              style={{
                filter:
                  'drop-shadow(0 16px 22px rgba(114, 96, 74, 0.2)) drop-shadow(0 4px 8px rgba(114, 96, 74, 0.11))',
              }}
            >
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
                  fetchPriority="high"
                  decoding="sync"
                  className="h-[116.3%] w-full select-none object-cover object-top brightness-[1.03] contrast-[1.02] saturate-[0.6]"
                />

                {/* Fin liseré beige satiné le long du bord du rabat en V */}
                <svg
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-0 h-full w-full"
                >
                  <defs>
                    <linearGradient id="flapBeigeTrim" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#D8C8B4" stopOpacity="0.45" />
                      <stop offset="35%" stopColor="#E9DFD1" stopOpacity="0.9" />
                      <stop offset="50%" stopColor="#BCA68B" stopOpacity="0.95" />
                      <stop offset="65%" stopColor="#E9DFD1" stopOpacity="0.9" />
                      <stop offset="100%" stopColor="#D8C8B4" stopOpacity="0.45" />
                    </linearGradient>
                  </defs>
                  <polyline
                    points="0,19.4 50,84.6 100,19.4"
                    fill="none"
                    stroke="url(#flapBeigeTrim)"
                    strokeWidth="0.65"
                  />
                  <polyline
                    points="2.8,19.4 50,80.6 97.2,19.4"
                    fill="none"
                    stroke="#BFA98E"
                    strokeOpacity="0.38"
                    strokeWidth="0.3"
                  />
                </svg>
              </button>
            </div>

            {/* 4. Rameau botanique beige + Sceau de cire satinée beige posé sur la pointe */}
            <div className="absolute left-1/2 top-[84.2%] z-30 -translate-x-1/2 -translate-y-1/2">
              <PressedBeigeSprig released={isBreaking} />

              <button
                type="button"
                onClick={handleOpen}
                data-testid="envelope-seal"
                aria-label={wedding.texts.envelope.sealAriaLabel}
                className="group relative flex min-h-[112px] min-w-[112px] items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-4 focus-visible:ring-offset-[#FDFBF8]"
              >
                <BeigeWaxSeal
                  monogram={monogram}
                  breaking={isBreaking}
                  variant={isEditorialDusk ? 'burgundy' : 'beige'}
                />
              </button>
            </div>
          </div>
        </div>

        {/* === ZONE INFÉRIEURE : Calligraphie Blanc & Beige épurée === */}
        <div
          className={`relative z-20 flex flex-1 flex-col items-center justify-center px-7 pb-10 pt-10 text-center transition-all duration-500 ${
            isBreaking ? 'translate-y-4 opacity-0' : 'translate-y-0 opacity-100'
          }`}
        >
          {showInvocation && (
            <p
              dir="auto"
              className="mb-2 font-arabic text-base font-normal tracking-wide text-gold-dark/85 sm:text-lg"
            >
              {invocationText}
            </p>
          )}

          {/* Filet beige minimaliste */}
          <div className="mb-3 flex items-center gap-3" aria-hidden="true">
            <span className="h-px w-10 bg-gradient-to-r from-transparent to-gold/70" />
            <span className="h-1.5 w-1.5 rotate-45 bg-gold/90" />
            <span className="h-px w-10 bg-gradient-to-l from-transparent to-gold/70" />
          </div>

          <p
            className={`font-serif font-medium text-accent ${
              coupleNames.length > 24
                ? 'text-[20px] leading-snug tracking-[0.15em] sm:text-[23px]'
                : 'text-[26px] tracking-[0.2em] sm:text-[28px]'
            }`}
          >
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
            className="group relative mt-6 inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap px-4 py-2 text-[10.5px] font-medium uppercase tracking-[0.18em] text-accent/90 transition hover:text-accent-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            <span
              aria-hidden="true"
              className="text-[9px] text-gold-dark transition-transform duration-300 group-hover:scale-125"
            >
              ✦
            </span>
            <span className="border-b border-gold/60 pb-0.5 transition-colors group-hover:border-accent">
              {wedding.texts.envelope.openHint}
            </span>
            <span
              aria-hidden="true"
              className="text-[9px] text-gold-dark transition-transform duration-300 group-hover:scale-125"
            >
              ✦
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

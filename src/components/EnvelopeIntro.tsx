'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  formatScriptName,
  formatWeddingDate,
  getCoupleDisplayNames,
  getVenueCityCountry,
  getWaxSealMonogram,
  isEditorialDuskTheme,
  isTodoValue,
} from '@/lib/wedding-helpers';
import { useWeddingConfig } from '@/components/WeddingConfigContext';

type EnvelopePhase = 'closed' | 'igniting' | 'opening' | 'revealing' | 'opened';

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

/** Petites étoiles scintillantes autour du sceau au repos */
const SEAL_IDLE_STARS = [
  { top: '-12%', left: '12%', size: 10, delay: '0s' },
  { top: '6%', left: '96%', size: 9, delay: '1.2s' },
  { top: '88%', left: '8%', size: 8, delay: '2.1s' },
  { top: '92%', left: '88%', size: 10, delay: '0.7s' },
];

/** Éclats et étincelles d'or qui rayonnent au moment où le sceau s'illumine */
const SEAL_BURST_SPARKLES: Array<{
  tx: string;
  ty: string;
  size: number;
  delay: string;
  star?: boolean;
}> = [
  { tx: '-88px', ty: '-62px', size: 11, delay: '0ms', star: true },
  { tx: '92px', ty: '-54px', size: 10, delay: '20ms', star: true },
  { tx: '-110px', ty: '6px', size: 6, delay: '35ms' },
  { tx: '112px', ty: '14px', size: 7, delay: '15ms' },
  { tx: '-76px', ty: '84px', size: 10, delay: '45ms', star: true },
  { tx: '82px', ty: '78px', size: 9, delay: '25ms', star: true },
  { tx: '0px', ty: '-104px', size: 12, delay: '10ms', star: true },
  { tx: '4px', ty: '104px', size: 6.5, delay: '40ms' },
  { tx: '-48px', ty: '-94px', size: 5.5, delay: '60ms' },
  { tx: '54px', ty: '-90px', size: 5, delay: '50ms' },
  { tx: '-102px', ty: '-26px', size: 5, delay: '70ms' },
  { tx: '104px', ty: '-20px', size: 5.5, delay: '80ms' },
  { tx: '-96px', ty: '48px', size: 4.5, delay: '55ms' },
  { tx: '98px', ty: '44px', size: 5, delay: '65ms' },
  { tx: '-34px', ty: '96px', size: 5, delay: '90ms' },
  { tx: '38px', ty: '94px', size: 4.5, delay: '75ms' },
  { tx: '-60px', ty: '-14px', size: 8, delay: '30ms', star: true },
  { tx: '64px', ty: '-10px', size: 8, delay: '35ms', star: true },
];

/** Braises et étincelles d'or qui s'élèvent de l'enveloppe ouverte */
const RISING_GOLDEN_EMBERS: Array<{
  left: string;
  top: string;
  ex: string;
  ey: string;
  size: number;
  delay: string;
  star?: boolean;
}> = [
  { left: '18%', top: '34%', ex: '-18px', ey: '-120px', size: 10, delay: '40ms', star: true },
  { left: '28%', top: '48%', ex: '-10px', ey: '-145px', size: 5.5, delay: '110ms' },
  { left: '36%', top: '62%', ex: '-14px', ey: '-160px', size: 9, delay: '60ms', star: true },
  { left: '44%', top: '72%', ex: '-6px', ey: '-175px', size: 6, delay: '0ms' },
  { left: '50%', top: '78%', ex: '0px', ey: '-190px', size: 12, delay: '30ms', star: true },
  { left: '56%', top: '72%', ex: '8px', ey: '-170px', size: 5.5, delay: '90ms' },
  { left: '64%', top: '60%', ex: '14px', ey: '-155px', size: 10, delay: '70ms', star: true },
  { left: '72%', top: '48%', ex: '12px', ey: '-140px', size: 5, delay: '140ms' },
  { left: '82%', top: '34%', ex: '18px', ey: '-118px', size: 9, delay: '50ms', star: true },
  { left: '24%', top: '40%', ex: '-8px', ey: '-110px', size: 4.5, delay: '200ms' },
  { left: '48%', top: '58%', ex: '-12px', ey: '-145px', size: 5, delay: '180ms' },
  { left: '53%', top: '64%', ex: '10px', ey: '-155px', size: 4.5, delay: '230ms' },
  { left: '76%', top: '40%', ex: '8px', ey: '-112px', size: 5, delay: '190ms' },
  { left: '40%', top: '44%', ex: '-6px', ey: '-130px', size: 8, delay: '160ms', star: true },
];

/**
 * Arabesque dorée raffinée pour les quatre angles du cadre de l'enveloppe.
 */
function EnvelopeCornerFiligree({ position }: { position: 'tl' | 'tr' | 'bl' | 'br' }) {
  const posClass: Record<'tl' | 'tr' | 'bl' | 'br', string> = {
    tl: 'left-[13px] top-[13px]',
    tr: 'right-[13px] top-[13px] -scale-x-100',
    bl: 'bottom-[13px] left-[13px] -scale-y-100',
    br: 'bottom-[13px] right-[13px] -scale-x-100 -scale-y-100',
  };

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none absolute z-20 h-12 w-12 text-[#C89F57]/80 ${posClass[position]}`}
    >
      <path
        d="M3 58 V18 C3 9.5 9.5 3 18 3 H58"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
      <path
        d="M9 44 V19 C9 13.5 13.5 9 19 9 H44"
        stroke="currentColor"
        strokeWidth="0.75"
        strokeOpacity="0.65"
      />
      <path
        d="M15 15 C15 10.5 20 8.5 24 9.5 C23 14 19.5 16.5 15 15 Z"
        fill="currentColor"
        fillOpacity="0.34"
      />
      <path
        d="M15 15 C10.5 15 8.5 20 9.5 24 C14 23 16.5 19.5 15 15 Z"
        fill="currentColor"
        fillOpacity="0.28"
      />
      <circle cx="11.5" cy="11.5" r="1.9" fill="currentColor" />
      <circle cx="29" cy="9" r="1.1" fill="currentColor" fillOpacity="0.7" />
      <circle cx="9" cy="29" r="1.1" fill="currentColor" fillOpacity="0.7" />
    </svg>
  );
}

/**
 * Rameau d'olivier doré brossé & délicat ruban de soie champagne glissés sous le sceau de cire.
 */
function RoyalGoldSprigAndRibbon({ released }: { released: boolean }) {
  return (
    <svg
      viewBox="0 0 280 140"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none absolute left-1/2 top-1/2 h-[clamp(112px,17svh,146px)] w-[clamp(220px,33svh,288px)] -translate-x-1/2 -translate-y-1/2 transition-all duration-700 ${
        released ? 'scale-110 opacity-0' : 'opacity-100'
      }`}
    >
      <defs>
        <linearGradient id="royalGoldLeaf" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F8E4B2" />
          <stop offset="42%" stopColor="#D6AE62" />
          <stop offset="78%" stopColor="#A67E3B" />
          <stop offset="100%" stopColor="#E6C47E" />
        </linearGradient>
        <linearGradient id="silkCord" x1="0%" y1="50%" x2="100%" y2="50%">
          <stop offset="0%" stopColor="#E7D4B5" stopOpacity="0.2" />
          <stop offset="28%" stopColor="#F4E4C4" stopOpacity="0.92" />
          <stop offset="50%" stopColor="#D2AE6D" stopOpacity="0.96" />
          <stop offset="72%" stopColor="#F4E4C4" stopOpacity="0.92" />
          <stop offset="100%" stopColor="#E7D4B5" stopOpacity="0.2" />
        </linearGradient>
        <filter id="sprigSoftShadow" x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow dx="0" dy="2.5" stdDeviation="2.2" floodColor="#785A34" floodOpacity="0.22" />
        </filter>
      </defs>

      <g filter="url(#sprigSoftShadow)">
        {/* Fins liens de soie champagne noués sous le sceau */}
        <path
          d="M126 74 C98 86, 66 94, 24 88"
          stroke="url(#silkCord)"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <path
          d="M154 74 C182 86, 214 94, 256 88"
          stroke="url(#silkCord)"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <path
          d="M128 78 C108 98, 86 112, 62 122"
          stroke="url(#silkCord)"
          strokeWidth="1.25"
          strokeOpacity="0.72"
          strokeLinecap="round"
        />
        <path
          d="M152 78 C172 98, 194 112, 218 122"
          stroke="url(#silkCord)"
          strokeWidth="1.25"
          strokeOpacity="0.72"
          strokeLinecap="round"
        />

        {/* Rameau gauche doré brossé */}
        <g stroke="url(#royalGoldLeaf)" strokeLinecap="round" strokeLinejoin="round">
          <path d="M122 68 C94 64, 58 50, 24 24" strokeWidth="1.4" />
          <path
            d="M84 57 C72 44, 62 40, 53 43 C60 53, 70 59, 84 57 Z"
            fill="url(#royalGoldLeaf)"
            fillOpacity="0.42"
            strokeWidth="1.05"
          />
          <path
            d="M66 49 C58 34, 48 26, 38 27 C41 39, 51 47, 66 49 Z"
            fill="url(#royalGoldLeaf)"
            fillOpacity="0.34"
            strokeWidth="1"
          />
          <path
            d="M90 61 C77 70, 66 74, 56 72 C65 62, 76 58, 90 61 Z"
            fill="url(#royalGoldLeaf)"
            fillOpacity="0.36"
            strokeWidth="1.05"
          />
          <path
            d="M50 40 C39 46, 30 48, 22 46 C29 38, 39 36, 50 40 Z"
            fill="url(#royalGoldLeaf)"
            fillOpacity="0.32"
            strokeWidth="0.95"
          />
          <path
            d="M72 55 C60 66, 50 71, 40 70 C47 60, 58 55, 72 55 Z"
            fill="url(#royalGoldLeaf)"
            fillOpacity="0.28"
            strokeWidth="0.95"
          />
          {/* Petites perles dorées */}
          <circle cx="24" cy="24" r="2.6" fill="#E6C37A" stroke="none" />
          <circle cx="46" cy="22" r="1.9" fill="#F4DC9E" stroke="none" />
          <circle cx="78" cy="44" r="1.8" fill="#E6C37A" stroke="none" />
        </g>

        {/* Rameau droit doré brossé */}
        <g stroke="url(#royalGoldLeaf)" strokeLinecap="round" strokeLinejoin="round">
          <path d="M158 68 C186 64, 222 50, 256 24" strokeWidth="1.4" />
          <path
            d="M196 57 C208 44, 218 40, 227 43 C220 53, 210 59, 196 57 Z"
            fill="url(#royalGoldLeaf)"
            fillOpacity="0.42"
            strokeWidth="1.05"
          />
          <path
            d="M214 49 C222 34, 232 26, 242 27 C239 39, 229 47, 214 49 Z"
            fill="url(#royalGoldLeaf)"
            fillOpacity="0.34"
            strokeWidth="1"
          />
          <path
            d="M190 61 C203 70, 214 74, 224 72 C215 62, 204 58, 190 61 Z"
            fill="url(#royalGoldLeaf)"
            fillOpacity="0.36"
            strokeWidth="1.05"
          />
          <path
            d="M230 40 C241 46, 250 48, 258 46 C251 38, 241 36, 230 40 Z"
            fill="url(#royalGoldLeaf)"
            fillOpacity="0.32"
            strokeWidth="0.95"
          />
          <path
            d="M208 55 C220 66, 230 71, 240 70 C233 60, 222 55, 208 55 Z"
            fill="url(#royalGoldLeaf)"
            fillOpacity="0.28"
            strokeWidth="0.95"
          />
          {/* Petites perles dorées */}
          <circle cx="256" cy="24" r="2.6" fill="#E6C37A" stroke="none" />
          <circle cx="234" cy="22" r="1.9" fill="#F4DC9E" stroke="none" />
          <circle cx="202" cy="44" r="1.8" fill="#E6C37A" stroke="none" />
        </g>
      </g>
    </svg>
  );
}

/**
 * Halo de lumière dorée en fusion qui jaillit tout le long du pli en V
 * et rayonne vers le bas depuis la pointe de l'enveloppe au moment de l'ouverture.
 */
function GoldenVSeamLight({
  phase,
  warmAmber,
}: {
  phase: EnvelopePhase;
  warmAmber: boolean;
}) {
  const isClosed = phase === 'closed';
  const isIgniting = phase === 'igniting';
  const isOpening = phase === 'opening';
  const isRevealing = phase === 'revealing';

  const outerColor = warmAmber ? '#F29A1B' : '#DFB15B';
  const midColor = warmAmber ? '#FFD35C' : '#F6DA8E';
  const coreColor = '#FFFDF5';

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 135"
      preserveAspectRatio="none"
      className={`pointer-events-none absolute inset-x-0 top-0 z-[19] h-[135%] w-full overflow-visible transition-opacity duration-500 ${
        isClosed
          ? 'animate-seam-breathe'
          : isIgniting
            ? 'animate-seam-erupt opacity-100'
            : isOpening
              ? 'opacity-90'
              : isRevealing
                ? 'opacity-30'
                : 'opacity-0'
      }`}
    >
      <defs>
        <filter id="vSeamOuterBlur" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="4.6" />
        </filter>
        <filter id="vSeamMidBlur" x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="2.1" />
        </filter>
        <filter id="vSeamCoreBlur" x="-15%" y="-15%" width="130%" height="130%">
          <feGaussianBlur stdDeviation="0.65" />
        </filter>
        <radialGradient id="vApexSunFlare" cx="50%" cy="48%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
          <stop offset="20%" stopColor="#FFF0B8" stopOpacity="0.92" />
          <stop offset="46%" stopColor={outerColor} stopOpacity="0.54" />
          <stop offset="72%" stopColor={outerColor} stopOpacity="0.14" />
          <stop offset="100%" stopColor={outerColor} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="vApexDownRay" x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor="#FFF7D6" stopOpacity="0.92" />
          <stop offset="38%" stopColor={midColor} stopOpacity="0.52" />
          <stop offset="100%" stopColor={outerColor} stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Halo ambré large qui se diffuse sur le papier ivoire de chaque côté du V */}
      <polyline
        points="0,19.6 50,85.0 100,19.6"
        fill="none"
        stroke={outerColor}
        strokeWidth={isClosed ? '6.5' : '13.5'}
        strokeLinecap="round"
        strokeLinejoin="round"
        filter="url(#vSeamOuterBlur)"
        opacity={isClosed ? '0.62' : '0.88'}
      />

      {/* Faisceau doré solaire le long de la couture en V */}
      <polyline
        points="0,19.6 50,85.0 100,19.6"
        fill="none"
        stroke={midColor}
        strokeWidth={isClosed ? '2.8' : '6.2'}
        strokeLinecap="round"
        strokeLinejoin="round"
        filter="url(#vSeamMidBlur)"
        opacity={isClosed ? '0.78' : '0.98'}
      />

      {/* Liseré incandescent blanc-or au cœur de la fente en V */}
      <polyline
        points="0,19.6 50,85.0 100,19.6"
        fill="none"
        stroke={coreColor}
        strokeWidth={isClosed ? '0.9' : '2.3'}
        strokeLinecap="round"
        strokeLinejoin="round"
        filter="url(#vSeamCoreBlur)"
        opacity={isClosed ? '0.68' : '1'}
      />

      {/* Éclat solaire à la pointe du V + rayons descendants sur le papier crème */}
      {!isClosed && (
        <g>
          {/* Faisceaux lumineux qui glissent sous la pointe en V */}
          <polygon
            points="40,81 60,81 69,117 50,127 31,117"
            fill="url(#vApexDownRay)"
            filter="url(#vSeamOuterBlur)"
            opacity={isIgniting ? '0.98' : '0.68'}
          />
          <polygon
            points="45.5,82 54.5,82 58,116 50,123 42,116"
            fill="#FFFDF2"
            filter="url(#vSeamMidBlur)"
            opacity={isIgniting ? '0.96' : '0.52'}
          />
          {/* Halo solaire circulaire centré sur la pointe du V (fondu soyeux sans bord visible) */}
          <ellipse
            cx="50"
            cy="86"
            rx={isIgniting ? '42' : '34'}
            ry={isIgniting ? '38' : '30'}
            fill="url(#vApexSunFlare)"
            opacity={isIgniting ? '1' : '0.78'}
          />
          {/* Étoile lumineuse à la pointe du V */}
          <path
            d="M50 73 L52.2 83 L62 85.2 L52.2 87.4 L50 97.5 L47.8 87.4 L38 85.2 L47.8 83 Z"
            fill="#FFFFFF"
            filter="url(#vSeamCoreBlur)"
            opacity={isIgniting ? '1' : '0.58'}
          />
        </g>
      )}
    </svg>
  );
}

/**
 * Sceau de cire royal sculpté en relief 3D (bordeaux grenat & dorure 24 carats, ou beige cachemire),
 * avec éclats de feuilles d'or, couronne de lauriers gravée, monogramme centré et ondes de choc.
 */
function RoyalWaxSeal({
  monogram,
  stage,
  variant = 'beige',
}: {
  monogram: string;
  stage: 'closed' | 'igniting' | 'dissolving';
  variant?: 'beige' | 'burgundy';
}) {
  const isBurgundy = variant === 'burgundy';
  const isClosed = stage === 'closed';
  const isIgniting = stage === 'igniting';
  const isDissolving = stage === 'dissolving';

  return (
    <span className="relative flex h-[clamp(96px,14.5svh,126px)] w-[clamp(96px,14.5svh,126px)] items-center justify-center">
      {/* Petites étoiles d'or scintillantes autour du sceau au repos */}
      {isClosed &&
        SEAL_IDLE_STARS.map((star, idx) => (
          <span
            key={idx}
            aria-hidden="true"
            className="animate-star-twinkle pointer-events-none absolute leading-none text-[#D6AE62] drop-shadow-[0_0_6px_rgba(214,174,98,0.65)]"
            style={{
              top: star.top,
              left: star.left,
              fontSize: `${star.size}px`,
              animationDelay: star.delay,
            }}
          >
            ✦
          </span>
        ))}

      {/* Anneau d'invitation doré subtil au repos */}
      {isClosed && (
        <span
          aria-hidden="true"
          className={`animate-seal-ring-pulse pointer-events-none absolute -inset-2.5 rounded-full border ${
            isBurgundy ? 'border-[#E6C275]/75' : 'border-[#D4B88B]/75'
          }`}
        />
      )}

      {/* Aura lumineuse derrière le sceau (explose en or pur lors de l'ignition) */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -inset-8 rounded-full transition-all duration-500 ${
          isIgniting
            ? 'scale-[1.65] bg-[radial-gradient(circle,rgba(255,250,224,0.96)_0%,rgba(255,204,76,0.82)_42%,rgba(242,150,24,0.34)_70%,transparent_100%)] opacity-100 blur-xl'
            : isDissolving
              ? 'scale-[1.9] bg-[radial-gradient(circle,rgba(255,244,200,0.6)_0%,rgba(245,176,56,0.22)_55%,transparent_80%)] opacity-0 blur-2xl'
              : isBurgundy
                ? 'animate-envelope-aura bg-[radial-gradient(circle,rgba(229,190,112,0.44)_0%,rgba(148,42,64,0.28)_44%,transparent_74%)] blur-xl'
                : 'animate-envelope-aura bg-[radial-gradient(circle,rgba(214,185,134,0.52)_0%,rgba(205,186,162,0.18)_48%,transparent_74%)] blur-xl'
        }`}
      />

      {/* Double onde de choc dorée au toucher */}
      {!isClosed && (
        <>
          <span
            aria-hidden="true"
            className="animate-seal-shockwave pointer-events-none absolute left-1/2 top-1/2 h-[122px] w-[122px] rounded-full border-[2px] border-[#FFE49A] shadow-[0_0_20px_rgba(255,205,82,0.9)]"
          />
          <span
            aria-hidden="true"
            className="animate-seal-shockwave-delayed pointer-events-none absolute left-1/2 top-1/2 h-[122px] w-[122px] rounded-full border border-[#FFF8DF]/90 shadow-[0_0_16px_rgba(246,174,48,0.75)]"
          />
        </>
      )}

      {/* Éclats et étoiles d'or qui jaillissent radialement */}
      {!isClosed &&
        SEAL_BURST_SPARKLES.map((s, idx) =>
          s.star ? (
            <span
              key={idx}
              aria-hidden="true"
              className="animate-seal-sparkle pointer-events-none absolute left-1/2 top-1/2 leading-none text-[#FFF3C4] drop-shadow-[0_0_8px_rgba(245,172,38,0.95)]"
              style={
                {
                  fontSize: `${s.size}px`,
                  animationDelay: s.delay,
                  '--tx': s.tx,
                  '--ty': s.ty,
                } as React.CSSProperties
              }
            >
              ✦
            </span>
          ) : (
            <span
              key={idx}
              aria-hidden="true"
              className="animate-seal-sparkle pointer-events-none absolute left-1/2 top-1/2 rounded-full bg-[#FFF2C2] shadow-[0_0_10px_#F5AE2E]"
              style={
                {
                  width: `${s.size}px`,
                  height: `${s.size}px`,
                  animationDelay: s.delay,
                  '--tx': s.tx,
                  '--ty': s.ty,
                } as React.CSSProperties
              }
            />
          )
        )}

      <svg
        viewBox="0 0 180 180"
        className={`relative h-full w-full overflow-visible transition-all ${
          isDissolving
            ? '-translate-y-7 scale-[1.24] opacity-0 duration-300 ease-out'
            : isIgniting
              ? '-translate-y-1.5 scale-[1.09] opacity-100 drop-shadow-[0_0_24px_rgba(255,212,92,0.95)] duration-300 ease-out'
              : isBurgundy
                ? 'duration-500 drop-shadow-[0_16px_26px_rgba(62,10,22,0.46)] group-hover:scale-[1.055] group-active:scale-95'
                : 'duration-500 drop-shadow-[0_14px_22px_rgba(92,76,58,0.36)] group-hover:scale-[1.055] group-active:scale-95'
        }`}
        aria-hidden="true"
      >
        <defs>
          {/* Cire satinée grenat-bordeaux royal ou beige cachemire */}
          <radialGradient id="beigeWaxBody" cx="34%" cy="26%" r="74%">
            <stop offset="0%" stopColor={isBurgundy ? '#C63D5B' : '#E2D4C0'} />
            <stop offset="28%" stopColor={isBurgundy ? '#92213B' : '#C3AD92'} />
            <stop offset="68%" stopColor={isBurgundy ? '#621023' : '#9C866C'} />
            <stop offset="92%" stopColor={isBurgundy ? '#410816' : '#7B6750'} />
            <stop offset="100%" stopColor={isBurgundy ? '#28040D' : '#63523E'} />
          </radialGradient>

          {/* Cuve centrale pressée par le tampon */}
          <radialGradient id="beigeWaxRecess" cx="62%" cy="66%" r="72%">
            <stop offset="0%" stopColor={isBurgundy ? '#821D34' : '#B8A287'} />
            <stop offset="56%" stopColor={isBurgundy ? '#5B0F21' : '#957F66'} />
            <stop offset="100%" stopColor={isBurgundy ? '#360712' : '#725F4A'} />
          </radialGradient>

          {/* Dorure 24 carats champagne ou blanc nacré embossé */}
          <linearGradient id="pearlWhiteFoil" x1="12%" y1="8%" x2="88%" y2="92%">
            <stop offset="0%" stopColor={isBurgundy ? '#FFF9E2' : '#FFFFFF'} />
            <stop offset="34%" stopColor={isBurgundy ? '#F7DA96' : '#FBF7F1'} />
            <stop offset="68%" stopColor={isBurgundy ? '#D4AA56' : '#EDE2D3'} />
            <stop offset="100%" stopColor={isBurgundy ? '#FFF6D6' : '#FFFFFF'} />
          </linearGradient>

          {/* Filtre de relief fin sur le monogramme */}
          <filter id="pearlEmbossShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow
              dx="0"
              dy="1.5"
              stdDeviation="1.3"
              floodColor={isBurgundy ? '#22030A' : '#4E3F2E'}
              floodOpacity="0.72"
            />
          </filter>

          {/* Masque pour le reflet lumineux glissant */}
          <clipPath id="waxInnerClip">
            <circle cx="90" cy="90" r="56" />
          </clipPath>
        </defs>

        {/* Silhouette de cire organique moulée (rebord épais irrégulier artisanal) */}
        <path
          d="M92 10 C111 8, 126 17, 141 24 C156 32, 166 46, 168 64 C170 82, 176 97, 166 115 C157 132, 152 148, 134 158 C117 168, 102 173, 83 170 C64 167, 48 168, 33 156 C19 144, 13 127, 11 108 C9 89, 6 72, 16 54 C25 37, 32 23, 50 16 C67 9, 75 12, 92 10 Z"
          fill="url(#beigeWaxBody)"
        />

        {/* Rebord épais de cire en relief autour du tampon */}
        <path
          d="M91 19 C108 18, 121 26, 134 32 C146 39, 156 50, 158 66 C160 80, 164 94, 156 110 C148 124, 142 139, 127 148 C112 156, 99 160, 84 158 C69 156, 54 157, 42 146 C30 136, 23 122, 21 105 C19 89, 18 75, 25 60 C33 44, 40 33, 55 27 C70 21, 77 21, 91 19 Z"
          fill="none"
          stroke={isIgniting ? '#FFE9A8' : isBurgundy ? '#F3D28B' : '#FFFFFF'}
          strokeWidth={isIgniting ? '2.2' : '1.4'}
          strokeOpacity={isIgniting ? '0.82' : isBurgundy ? '0.42' : '0.34'}
        />

        {/* Reflet brillant de cire satinée (haut gauche) */}
        <path
          d="M32 58 C42 33, 67 19, 96 20 C73 26, 51 42, 40 65 Z"
          fill="#FFFFFF"
          fillOpacity="0.34"
        />
        <ellipse
          cx="51"
          cy="36"
          rx="11"
          ry="4.8"
          transform="rotate(-34 51 36)"
          fill="#FFFFFF"
          fillOpacity="0.34"
        />

        {/* Éclats de feuilles d'or 24 carats incrustés dans la cire extérieure */}
        <polygon points="34,114 39,111 41,117 36,119" fill="#F9DF9B" fillOpacity="0.82" />
        <polygon points="142,48 148,46 146,52 141,53" fill="#F6D587" fillOpacity="0.8" />
        <polygon points="138,132 144,130 142,137 136,136" fill="#F9DF9B" fillOpacity="0.72" />
        <polygon points="48,144 53,142 54,147 49,148" fill="#FFEAB0" fillOpacity="0.76" />
        <circle cx="151" cy="96" r="1.8" fill="#F7DC9A" fillOpacity="0.75" />
        <circle cx="29" cy="84" r="1.6" fill="#FFEAB0" fillOpacity="0.72" />

        {/* Cuve circulaire centrale pressée */}
        <circle cx="90" cy="90" r="57.5" fill="url(#beigeWaxRecess)" />

        {/* Ombre interne d'enfoncement du tampon */}
        <circle
          cx="90"
          cy="90"
          r="57"
          fill="none"
          stroke={isBurgundy ? '#26030C' : '#544433'}
          strokeWidth="2.8"
          strokeOpacity="0.62"
        />

        {/* Double anneau doré extérieur gravé */}
        <circle
          cx="90"
          cy="90"
          r="52.5"
          fill="none"
          stroke="url(#pearlWhiteFoil)"
          strokeWidth="2.2"
          strokeOpacity="0.96"
        />
        <circle
          cx="90"
          cy="90"
          r="48.5"
          fill="none"
          stroke="url(#pearlWhiteFoil)"
          strokeWidth="0.85"
          strokeOpacity="0.58"
        />

        {/* Couronne perlée intérieure fine */}
        <circle
          cx="90"
          cy="90"
          r="44.5"
          fill="none"
          stroke="url(#pearlWhiteFoil)"
          strokeWidth="1.25"
          strokeDasharray="1.5 4.3"
          strokeLinecap="round"
          strokeOpacity="0.86"
        />

        {/* Petits ornements losanges à 12h, 6h, 3h et 9h */}
        <path d="M90 35 L92 39.2 L90 43.4 L88 39.2 Z" fill="url(#pearlWhiteFoil)" fillOpacity="0.96" />
        <path d="M90 136.6 L92 140.8 L90 145 L88 140.8 Z" fill="url(#pearlWhiteFoil)" fillOpacity="0.96" />
        <circle cx="40.5" cy="90" r="1.7" fill="url(#pearlWhiteFoil)" fillOpacity="0.88" />
        <circle cx="139.5" cy="90" r="1.7" fill="url(#pearlWhiteFoil)" fillOpacity="0.88" />

        {/* Monogramme doré/nacré calligraphié, centré avec marge de sécurité */}
        <g filter="url(#pearlEmbossShadow)">
          <text
            x="88"
            y="93"
            textAnchor="middle"
            dominantBaseline="middle"
            fill="url(#pearlWhiteFoil)"
            style={{
              fontFamily: 'var(--font-script), "Great Vibes", Georgia, serif',
              fontSize: monogram.length > 3 ? '26px' : '32px',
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
            fillOpacity={isIgniting ? '0.48' : '0.26'}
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
  const [phase, setPhase] = useState<EnvelopePhase>(() =>
    wedding.experience.envelopeEnabled ? 'closed' : 'opened'
  );
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    setHydrated(true);
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  const isEditorialDusk = isEditorialDuskTheme(wedding);
  const monogram = getWaxSealMonogram(wedding);
  const coupleNames = getCoupleDisplayNames(wedding);
  const scriptPartner1 = formatScriptName(wedding.couple.partner1);
  const scriptPartner2 = formatScriptName(wedding.couple.partner2);
  const hasRealPartnerNames =
    !isTodoValue(wedding.couple.partner1) && !isTodoValue(wedding.couple.partner2);
  const isCompactCoupleNames =
    hasRealPartnerNames && scriptPartner1.length + scriptPartner2.length <= 20;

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

    // Démarre la musique de façon synchrone dans le geste tactile
    window.dispatchEvent(new CustomEvent('wedding:envelope-opened'));

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setPhase('revealing');
      timersRef.current.push(window.setTimeout(() => setPhase('opened'), 140));
      return;
    }

    // Étape 1 (0–620 ms) : Éruption de lumière dorée sous le pli en V + soulèvement du rabat + onde de choc du sceau
    setPhase('igniting');

    // Étape 2 (620–1680 ms) : Ouverture 3D complète du rabat + rayons dorés + glissement de la carte d'invitation + braises dorées
    timersRef.current.push(
      window.setTimeout(() => {
        setPhase('opening');
      }, 620)
    );

    // Étape 3 (1680–2300 ms) : Voile lumineux d'aube dorée qui dévoile le faire-part
    timersRef.current.push(
      window.setTimeout(() => {
        setPhase('revealing');
      }, 1680)
    );

    // Fin (2300 ms) : Démontage propre
    timersRef.current.push(
      window.setTimeout(() => {
        setPhase('opened');
      }, 2300)
    );
  };

  if (phase === 'opened') {
    return null;
  }

  const isClosed = phase === 'closed';
  const isIgniting = phase === 'igniting';
  const isOpening = phase === 'opening';
  const isRevealing = phase === 'revealing';
  const isTriggered = !isClosed;
  const isFlapWideOpen = isOpening || isRevealing;

  const sealStage: 'closed' | 'igniting' | 'dissolving' = isClosed
    ? 'closed'
    : isIgniting
      ? 'igniting'
      : 'dissolving';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={wedding.texts.envelope.sealAriaLabel}
      data-testid="envelope-overlay"
      data-hydrated={hydrated ? 'true' : 'false'}
      className={`fixed inset-0 z-40 flex items-center justify-center overflow-hidden bg-[#EFE6D8] transition-opacity duration-[560ms] ease-out ${
        isRevealing ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      {/* Éclairage studio champagne chaud + éclat doré ambiant à l'ouverture */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${
          isTriggered
            ? 'bg-[radial-gradient(ellipse_at_50%_30%,rgba(255,244,208,0.98)_0%,rgba(246,232,210,0.96)_58%,rgba(227,211,188,1)_100%)]'
            : 'bg-[radial-gradient(ellipse_at_50%_28%,rgba(255,252,246,0.98)_0%,rgba(243,234,221,0.96)_60%,rgba(226,212,193,1)_100%)]'
        }`}
      />

      {/* Écrin Enveloppe 3D Haute-Couture plein écran sur mobile, proportionné à la hauteur sur ordinateur */}
      <div
        className={`relative flex h-full w-full max-w-[460px] flex-col justify-between overflow-hidden bg-[#FDF9F2] shadow-[0_38px_100px_-24px_rgba(68,18,30,0.28),0_12px_34px_-12px_rgba(168,132,74,0.22)] transition-transform duration-700 ease-out sm:h-[94svh] sm:max-h-[860px] sm:max-w-[min(450px,57svh)] sm:rounded-[30px] sm:border sm:border-[#D4AF6A]/55 ${
          isRevealing
            ? 'translate-y-7 scale-[1.04]'
            : isOpening
              ? 'translate-y-1.5 scale-[1.01]'
              : 'translate-y-0 scale-100'
        }`}
      >
        {/* Halo solaire champagne très doux sur le papier coton + vignettage noble */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(ellipse_85%_60%_at_50%_42%,rgba(255,253,248,0.95)_0%,rgba(251,244,232,0.72)_54%,rgba(238,225,206,0.52)_100%)]"
        />

        {/* Texture papier coton fine en CSS pur (60 FPS fluides sur mobile) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(rgba(155,130,96,0.05)_1px,transparent_0)] [background-size:14px_14px]"
        />

        {/* Plis latéraux doux de la pochette papier (sans trapèze bas artificiel) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 100 180"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 z-0 h-full w-full"
        >
          <defs>
            <linearGradient id="sideFoldL" x1="0%" y1="50%" x2="100%" y2="50%">
              <stop offset="0%" stopColor="#DFD0BA" stopOpacity="0.6" />
              <stop offset="55%" stopColor="#EFE5D6" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#FDF9F2" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="sideFoldR" x1="100%" y1="50%" x2="0%" y2="50%">
              <stop offset="0%" stopColor="#DFD0BA" stopOpacity="0.6" />
              <stop offset="55%" stopColor="#EFE5D6" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#FDF9F2" stopOpacity="0" />
            </linearGradient>
          </defs>
          <polygon points="0,24 38,94 0,174" fill="url(#sideFoldL)" />
          <polygon points="100,24 62,94 100,174" fill="url(#sideFoldR)" />
        </svg>

        {/* Délicats bouquets floraux aquarelle dans les coins bas (fondu transparent multiply sur le papier crème) */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/decor/hero-floral-corner.jpg"
          alt=""
          aria-hidden="true"
          loading="eager"
          decoding="async"
          className={`watercolor-blend pointer-events-none absolute -bottom-4 -left-4 z-[6] w-[clamp(108px,17svh,168px)] rotate-180 select-none transition-opacity duration-500 ${
            isTriggered ? 'opacity-0' : 'opacity-100'
          }`}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/decor/hero-floral-corner.jpg"
          alt=""
          aria-hidden="true"
          loading="eager"
          decoding="async"
          className={`watercolor-blend pointer-events-none absolute -bottom-4 -right-4 z-[6] w-[clamp(108px,17svh,168px)] -scale-x-100 rotate-180 select-none transition-opacity duration-500 ${
            isTriggered ? 'opacity-0' : 'opacity-100'
          }`}
        />

        {/* Double cadre architectural doré + 4 arabesques d'angles royales */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-3 z-20 rounded-[20px] border border-[#CFA968]/55"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[18px] z-20 rounded-[15px] border border-[#CFA968]/25"
        />
        <EnvelopeCornerFiligree position="tl" />
        <EnvelopeCornerFiligree position="tr" />
        <EnvelopeCornerFiligree position="bl" />
        <EnvelopeCornerFiligree position="br" />

        {/* Particules dorées flottantes en arrière-plan */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
          {AMBIENT_DUST.map((dot, idx) => (
            <span
              key={idx}
              className="animate-gold-dust absolute rounded-full bg-[radial-gradient(circle,#F5DC9E_0%,rgba(212,175,106,0.48)_55%,transparent_100%)]"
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

        {/* === ZONE SUPÉRIEURE : Doublure velours/or + Lumière en fusion + Carte glissante + Rabat 3D === */}
        <div className="relative z-20 w-full shrink-0">
          <div className="relative aspect-[1/0.80] w-full">
            {/* 1. INTÉRIEUR DE LA POCHETTE EN V (découpé exactement sur la gueule de l'enveloppe) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
              style={{
                clipPath: 'polygon(0% 0%, 100% 0%, 100% 19.6%, 50% 85.0%, 0% 19.6%)',
              }}
            >
              {/* 1a. Doublure luxueuse : velours bordeaux poudré d'or (Aube & Velours) ou soie champagne */}
              <div
                className={`absolute inset-0 transition-opacity duration-500 ${
                  isTriggered ? 'opacity-100' : 'opacity-0'
                }`}
                style={{
                  background: isEditorialDusk
                    ? 'radial-gradient(ellipse 90% 85% at 50% 88%, #8F2B44 0%, #551427 52%, #2F0815 100%)'
                    : 'linear-gradient(155deg, #F5EBDD 0%, #D9C09D 48%, #F8F0E3 76%, #C4A57B 100%)',
                }}
              >
                {isEditorialDusk && (
                  <div
                    className="absolute inset-0 opacity-35"
                    style={{
                      backgroundImage:
                        'radial-gradient(rgba(246,216,152,0.85) 1px, transparent 1px)',
                      backgroundSize: '18px 18px',
                    }}
                  />
                )}
              </div>

              {/* 1b. Bain de lumière dorée en fusion qui jaillit sous le rabat dès le clic */}
              <div
                className={`absolute inset-0 transition-opacity duration-500 ${
                  isIgniting
                    ? 'opacity-100'
                    : isFlapWideOpen
                      ? 'opacity-82'
                      : 'opacity-0'
                }`}
                style={{
                  background: isIgniting
                    ? 'radial-gradient(ellipse 98% 84% at 50% 74%, #FFFDF4 0%, #FFEC9E 26%, #FFC23D 56%, #F39B1D 82%, #E88B14 100%)'
                    : 'radial-gradient(ellipse 88% 72% at 50% 86%, rgba(255,248,220,0.92) 0%, rgba(255,204,88,0.58) 38%, rgba(235,146,32,0.18) 68%, transparent 100%)',
                }}
              />

              {/* 1c. Rayons solaires volumétriques qui jaillissent hors de l'enveloppe ouverte */}
              {isFlapWideOpen && (
                <svg
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  className="animate-sun-ray-bloom absolute inset-0 h-full w-full origin-bottom"
                >
                  <defs>
                    <linearGradient id="interiorSunBeam" x1="50%" y1="100%" x2="50%" y2="0%">
                      <stop offset="0%" stopColor="#FFF7D6" stopOpacity="0.88" />
                      <stop offset="55%" stopColor="#FFD468" stopOpacity="0.34" />
                      <stop offset="100%" stopColor="#FFD468" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <polygon points="50,86 6,0 24,0" fill="url(#interiorSunBeam)" />
                  <polygon points="50,86 30,0 44,0" fill="url(#interiorSunBeam)" />
                  <polygon points="50,86 56,0 70,0" fill="url(#interiorSunBeam)" />
                  <polygon points="50,86 76,0 94,0" fill="url(#interiorSunBeam)" />
                </svg>
              )}

              {/* 1d. Miniature lumineuse du faire-part qui glisse hors de la pochette en V */}
              <div
                className={`absolute inset-x-[11%] top-[6%] z-10 flex h-[76%] flex-col items-center justify-start rounded-t-[135px] border border-[#DFBE7B]/85 bg-[linear-gradient(180deg,#FFFDF9_0%,#FDF5E6_100%)] px-8 pt-7 text-center shadow-[0_-10px_38px_rgba(255,212,102,0.55),0_12px_30px_rgba(68,14,26,0.28)] transition-all duration-[780ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  isFlapWideOpen
                    ? 'translate-y-0 scale-100 opacity-100'
                    : 'translate-y-[62%] scale-[0.9] opacity-0'
                }`}
              >
                {/* Double filet doré intérieur en arche */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-1.5 rounded-t-[128px] border border-[#D4AF6A]/45"
                />
                <span className="text-[11px] leading-none text-[#C89A46]">✦</span>
                {showInvocation && (
                  <p
                    dir="auto"
                    className="mt-1.5 max-w-[88%] font-arabic text-[10.5px] tracking-wide text-[#9A7434]"
                  >
                    {invocationText}
                  </p>
                )}
                {hasRealPartnerNames ? (
                  <p className="mt-1.5 max-w-[90%] font-script text-[24px] font-normal leading-tight text-[#4E1424] sm:text-[26px]">
                    {scriptPartner1}{' '}
                    <span className="text-[#C59B4B]">&amp;</span>{' '}
                    {scriptPartner2}
                  </p>
                ) : (
                  <p className="mt-2 max-w-[88%] font-serif text-[11px] font-medium uppercase leading-snug tracking-[0.12em] text-[#5B1829] sm:text-[12px]">
                    {coupleNames}
                  </p>
                )}
                <div className="mt-2 flex items-center gap-2" aria-hidden="true">
                  <span className="h-px w-7 bg-gradient-to-r from-transparent to-[#C89A46]/70" />
                  <span className="h-1 w-1 rotate-45 bg-[#C89A46]" />
                  <span className="h-px w-7 bg-gradient-to-l from-transparent to-[#C89A46]/70" />
                </div>
                {showDateLine && (
                  <p className="mt-1.5 text-[10px] tracking-[0.18em] text-[#8E6A4A]">
                    {formattedDate.shortDate}
                  </p>
                )}
              </div>
            </div>

            {/* 2. RAYONNEMENT DORÉ DU PLI EN V (éclate sous le rabat + glisse sur le papier crème) */}
            <GoldenVSeamLight phase={phase} warmAmber={isEditorialDusk} />

            {/* 3. RABAT GAUFRÉ 3D IVOIRE & FILIGRANE OR 24K (isolé dans sa scène 3D z-20) */}
            <div
              className={`envelope-3d-stage absolute inset-0 z-20 ${
                isClosed ? 'pointer-events-auto' : 'pointer-events-none'
              }`}
            >
              <div
                className={`envelope-flap-3d relative h-full w-full ${
                  isFlapWideOpen
                    ? 'envelope-flap-open'
                    : isIgniting
                      ? 'envelope-flap-ignite'
                      : ''
                }`}
                style={{
                  filter: isIgniting
                    ? 'drop-shadow(0 6px 18px rgba(255, 198, 66, 0.72)) drop-shadow(0 2px 8px rgba(255, 240, 180, 0.65))'
                    : 'drop-shadow(0 18px 26px rgba(108, 84, 54, 0.22)) drop-shadow(0 4px 10px rgba(154, 120, 64, 0.14))',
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
                    className="h-[116.3%] w-full select-none object-cover object-top brightness-[1.01] contrast-[1.04] saturate-[0.75] sepia-[0.07]"
                  />

                  {/* Voile satiné champagne très doux + reflet nacré glissant sur le rabat gaufré */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(255,250,240,0.22)_0%,rgba(244,225,188,0.1)_65%,rgba(218,182,118,0.22)_100%)]"
                  />

                  {/* Double liseré royal en or brossé + perles dorées le long du rabat en V */}
                  <svg
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute inset-0 h-full w-full"
                  >
                    <defs>
                      <linearGradient id="flapRoyalGoldTrim" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#D8BC86" stopOpacity="0.65" />
                        <stop offset="28%" stopColor="#F5DC9F" stopOpacity="0.98" />
                        <stop offset="50%" stopColor="#C89B48" stopOpacity="1" />
                        <stop offset="72%" stopColor="#F5DC9F" stopOpacity="0.98" />
                        <stop offset="100%" stopColor="#D8BC86" stopOpacity="0.65" />
                      </linearGradient>
                    </defs>
                    {/* Bordure principale en or brossé */}
                    <polyline
                      points="0,19.3 50,84.5 100,19.3"
                      fill="none"
                      stroke="url(#flapRoyalGoldTrim)"
                      strokeWidth="0.95"
                    />
                    {/* Fine ligne intérieure */}
                    <polyline
                      points="2.8,19.4 50,80.4 97.2,19.4"
                      fill="none"
                      stroke="#C99E4E"
                      strokeOpacity="0.52"
                      strokeWidth="0.35"
                    />
                    {/* Rangée perlée dorée délicate */}
                    <polyline
                      points="4.8,19.4 50,77.6 95.2,19.4"
                      fill="none"
                      stroke="#D8B064"
                      strokeOpacity="0.65"
                      strokeWidth="0.45"
                      strokeDasharray="0.7 2.4"
                      strokeLinecap="round"
                    />
                  </svg>
                </button>
              </div>
            </div>

            {/* 4. RAMEAU D'OLIVIER DORÉ + RUBAN DE SOIE + SCEAU ROYAL A&B POSÉ SUR LA POINTE EN V */}
            <div className="absolute left-1/2 top-[84.2%] z-30 -translate-x-1/2 -translate-y-1/2">
              <RoyalGoldSprigAndRibbon released={isTriggered} />

              <button
                type="button"
                onClick={handleOpen}
                data-testid="envelope-seal"
                aria-label={wedding.texts.envelope.sealAriaLabel}
                className="group relative flex min-h-[96px] min-w-[96px] items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-4 focus-visible:ring-offset-[#FDF9F2]"
              >
                <RoyalWaxSeal
                  monogram={monogram}
                  stage={sealStage}
                  variant={isEditorialDusk ? 'burgundy' : 'beige'}
                />
              </button>
            </div>

            {/* 5. BRAISES ET ÉTINCELLES D'OR ASCENDANTES (lors de l'ouverture complète) */}
            {isFlapWideOpen && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-[35] overflow-visible"
              >
                {RISING_GOLDEN_EMBERS.map((ember, idx) =>
                  ember.star ? (
                    <span
                      key={idx}
                      className="animate-ember-rise absolute leading-none text-[#FFF4CA] drop-shadow-[0_0_8px_rgba(244,174,40,0.95)]"
                      style={
                        {
                          left: ember.left,
                          top: ember.top,
                          fontSize: `${ember.size}px`,
                          animationDelay: ember.delay,
                          '--ex': ember.ex,
                          '--ey': ember.ey,
                        } as React.CSSProperties
                      }
                    >
                      ✦
                    </span>
                  ) : (
                    <span
                      key={idx}
                      className="animate-ember-rise absolute rounded-full bg-[#FFE89C] shadow-[0_0_10px_rgba(246,178,44,0.95)]"
                      style={
                        {
                          left: ember.left,
                          top: ember.top,
                          width: `${ember.size}px`,
                          height: `${ember.size}px`,
                          animationDelay: ember.delay,
                          '--ex': ember.ex,
                          '--ey': ember.ey,
                        } as React.CSSProperties
                      }
                    />
                  )
                )}
              </div>
            )}
          </div>
        </div>

        {/* === ZONE INFÉRIEURE : Calligraphie Haute-Couture & Écrin tactile doré === */}
        <div
          className={`relative z-20 flex min-h-0 flex-1 flex-col items-center justify-center px-6 pb-[clamp(22px,3.6svh,44px)] pt-[clamp(28px,4.4svh,46px)] text-center transition-all duration-300 ${
            isTriggered ? 'translate-y-4 opacity-0' : 'translate-y-0 opacity-100'
          }`}
        >
          {/* Surtitre royal discret */}
          <div className="mb-[clamp(4px,1svh,10px)] flex items-center gap-2.5">
            <span className="h-px w-8 bg-gradient-to-r from-transparent to-[#CFA968]/80" aria-hidden="true" />
            <span className="font-serif text-[clamp(9px,1.25svh,10.5px)] font-semibold uppercase tracking-[0.26em] text-[#9B7538]">
              {wedding.texts.hero.eyebrow}
            </span>
            <span className="h-px w-8 bg-gradient-to-l from-transparent to-[#CFA968]/80" aria-hidden="true" />
          </div>

          {showInvocation && (
            <p
              dir="auto"
              className="mb-[clamp(4px,0.8svh,8px)] font-arabic text-[clamp(14px,2.2svh,19px)] font-normal tracking-wide text-[#8F6930]"
            >
              {invocationText}
            </p>
          )}

          {/* Noms des mariés en calligraphie majestueuse */}
          {hasRealPartnerNames ? (
            isCompactCoupleNames ? (
              <p className="font-script text-[clamp(36px,5.8svh,54px)] font-normal leading-[1.06] text-[#431221] drop-shadow-[0_2px_10px_rgba(168,128,68,0.14)]">
                {scriptPartner1}{' '}
                <span className="px-0.5 text-[clamp(28px,4.4svh,42px)] text-[#C49A4B]">&amp;</span>{' '}
                {scriptPartner2}
              </p>
            ) : (
              <p className="font-script text-[clamp(30px,4.6svh,42px)] font-normal leading-[1.06] text-[#431221]">
                <span className="block">{scriptPartner1}</span>
                <span className="my-0.5 block font-serif text-base italic text-[#B88F45]">et</span>
                <span className="block">{scriptPartner2}</span>
              </p>
            )
          ) : (
            <p
              className={`font-serif font-medium text-accent ${
                coupleNames.length > 24
                  ? 'text-[clamp(18px,2.6svh,23px)] leading-snug tracking-[0.15em]'
                  : 'text-[clamp(22px,3.2svh,28px)] tracking-[0.2em]'
              }`}
            >
              {coupleNames}
            </p>
          )}

          {/* Fine vague dorée calligraphique */}
          <svg
            viewBox="0 0 180 12"
            fill="none"
            aria-hidden="true"
            className="mt-[clamp(4px,1svh,10px)] h-2.5 w-32 text-[#CFA968] sm:h-3 sm:w-36"
          >
            <path
              d="M4 6 C32 2, 58 10, 90 6 C122 2, 148 10, 176 6"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
            <circle cx="90" cy="6" r="2" fill="currentColor" />
          </svg>

          {showDateLine && (
            <p className="mt-[clamp(4px,1svh,10px)] flex items-center justify-center gap-2 font-serif text-[clamp(10.5px,1.5svh,12px)] font-medium uppercase tracking-[0.22em] text-[#7A5940]">
              <span>{formattedDate.shortDate}</span>
              <span aria-hidden="true" className="text-[9px] text-[#C89F54]">
                ✦
              </span>
              <span>{cityLabel.split(',')[0]}</span>
            </p>
          )}

          {/* Bouton pilule luxe or-ivoire (cliquable, ≥ 44px, toujours 100 % visible) */}
          <button
            type="button"
            onClick={handleOpen}
            className="group relative mt-[clamp(10px,2.4svh,26px)] inline-flex min-h-[44px] items-center justify-center gap-2 overflow-hidden whitespace-nowrap rounded-full border border-[#CFA968]/80 bg-[linear-gradient(180deg,rgba(255,253,248,0.95)_0%,rgba(248,237,216,0.9)_100%)] px-5 py-2 text-[clamp(9.5px,1.35svh,10.5px)] font-semibold uppercase tracking-[0.18em] text-[#4A1424] shadow-[0_12px_28px_-10px_rgba(142,102,42,0.34),inset_0_1px_0_rgba(255,255,255,0.95)] transition duration-300 hover:-translate-y-0.5 hover:border-[#C29547] hover:shadow-[0_16px_32px_-10px_rgba(168,120,42,0.45)] focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            <span
              aria-hidden="true"
              className="animate-gold-sheen pointer-events-none absolute inset-y-0 left-0 w-16 bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.72),transparent)]"
            />
            <span
              aria-hidden="true"
              className="relative z-10 text-[9px] text-[#C29648] transition-transform duration-300 group-hover:scale-125"
            >
              ✦
            </span>
            <span className="relative z-10">{wedding.texts.envelope.openHint}</span>
            <span
              aria-hidden="true"
              className="relative z-10 text-[9px] text-[#C29648] transition-transform duration-300 group-hover:scale-125"
            >
              ✦
            </span>
          </button>
        </div>

        {/* === VOILE LUMINEUX D'AUBE DORÉE (transition douce vers le faire-part) === */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-40 transition-opacity duration-500 ease-out ${
            isRevealing ? 'opacity-90' : 'opacity-0'
          }`}
          style={{
            background:
              'radial-gradient(ellipse 90% 75% at 50% 34%, rgba(255,253,245,0.96) 0%, rgba(255,232,168,0.72) 45%, rgba(252,247,238,0.94) 100%)',
          }}
        />
      </div>
    </div>
  );
}

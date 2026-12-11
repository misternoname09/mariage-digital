'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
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
          {/* Faisceaux lumineux qui glissent sous la pointe en V (effet rayonnement photo) */}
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
 * Sceau de cire satinée sculpté en relief 3D,
 * avec monogramme centré, ondes de choc dorées et étincelles à l'ouverture.
 */
function BeigeWaxSeal({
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
    <span className="relative flex h-[112px] w-[112px] items-center justify-center sm:h-[124px] sm:w-[124px]">
      {/* Anneau d'invitation doré subtil au repos */}
      {isClosed && (
        <span
          aria-hidden="true"
          className={`animate-seal-ring-pulse pointer-events-none absolute -inset-2 rounded-full border ${
            isBurgundy ? 'border-[#E8C57B]/70' : 'border-[#D4B88B]/70'
          }`}
        />
      )}

      {/* Aura lumineuse derrière le sceau (explose en or pur lors de l'ignition) */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -inset-7 rounded-full transition-all duration-500 ${
          isIgniting
            ? 'scale-[1.65] bg-[radial-gradient(circle,rgba(255,250,224,0.96)_0%,rgba(255,204,76,0.82)_42%,rgba(242,150,24,0.34)_70%,transparent_100%)] opacity-100 blur-xl'
            : isDissolving
              ? 'scale-[1.9] bg-[radial-gradient(circle,rgba(255,244,200,0.6)_0%,rgba(245,176,56,0.22)_55%,transparent_80%)] opacity-0 blur-2xl'
              : isBurgundy
                ? 'animate-envelope-aura bg-[radial-gradient(circle,rgba(164,66,86,0.38)_0%,rgba(214,179,112,0.24)_48%,transparent_74%)] blur-xl'
                : 'animate-envelope-aura bg-[radial-gradient(circle,rgba(214,185,134,0.52)_0%,rgba(205,186,162,0.18)_48%,transparent_74%)] blur-xl'
        }`}
      />

      {/* Double onde de choc dorée au toucher */}
      {!isClosed && (
        <>
          <span
            aria-hidden="true"
            className="animate-seal-shockwave pointer-events-none absolute left-1/2 top-1/2 h-[116px] w-[116px] rounded-full border-[2px] border-[#FFE49A] shadow-[0_0_20px_rgba(255,205,82,0.9)]"
          />
          <span
            aria-hidden="true"
            className="animate-seal-shockwave-delayed pointer-events-none absolute left-1/2 top-1/2 h-[116px] w-[116px] rounded-full border border-[#FFF8DF]/90 shadow-[0_0_16px_rgba(246,174,48,0.75)]"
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
                ? 'duration-500 drop-shadow-[0_14px_22px_rgba(68,14,26,0.42)] group-hover:scale-[1.05] group-active:scale-95'
                : 'duration-500 drop-shadow-[0_14px_20px_rgba(92,76,58,0.34)] group-hover:scale-[1.05] group-active:scale-95'
        }`}
        aria-hidden="true"
      >
        <defs>
          {/* Cire satinée : bordeaux velours (Aube & Velours) ou beige cachemire */}
          <radialGradient id="beigeWaxBody" cx="35%" cy="28%" r="72%">
            <stop offset="0%" stopColor={isBurgundy ? '#B33F58' : '#DFD2C0'} />
            <stop offset="30%" stopColor={isBurgundy ? '#8A253C' : '#C1AC93'} />
            <stop offset="70%" stopColor={isBurgundy ? '#611628' : '#9C866C'} />
            <stop offset="93%" stopColor={isBurgundy ? '#440D1B' : '#7B6750'} />
            <stop offset="100%" stopColor={isBurgundy ? '#2F0812' : '#63523E'} />
          </radialGradient>

          {/* Cuve centrale pressée par le tampon */}
          <radialGradient id="beigeWaxRecess" cx="62%" cy="66%" r="70%">
            <stop offset="0%" stopColor={isBurgundy ? '#7B1F34' : '#B8A287'} />
            <stop offset="58%" stopColor={isBurgundy ? '#591324' : '#957F66'} />
            <stop offset="100%" stopColor={isBurgundy ? '#390A15' : '#725F4A'} />
          </radialGradient>

          {/* Dorure champagne ou blanc nacré embossé */}
          <linearGradient id="pearlWhiteFoil" x1="15%" y1="10%" x2="85%" y2="90%">
            <stop offset="0%" stopColor={isBurgundy ? '#FFF7DC' : '#FFFFFF'} />
            <stop offset="35%" stopColor={isBurgundy ? '#F6DA9C' : '#FBF7F1'} />
            <stop offset="68%" stopColor={isBurgundy ? '#D8B36A' : '#EDE2D3'} />
            <stop offset="100%" stopColor={isBurgundy ? '#FFF7DC' : '#FFFFFF'} />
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
          stroke={isIgniting ? '#FFE9A8' : '#FFFFFF'}
          strokeWidth={isIgniting ? '2.2' : '1.6'}
          strokeOpacity={isIgniting ? '0.75' : '0.34'}
        />

        {/* Reflet brillant de cire satinée (haut gauche) */}
        <path
          d="M34 59 C43 35, 67 21, 95 22 C73 28, 52 43, 41 66 Z"
          fill="#FFFFFF"
          fillOpacity="0.36"
        />
        <ellipse
          cx="52"
          cy="38"
          rx="10"
          ry="4.5"
          transform="rotate(-34 52 38)"
          fill="#FFFFFF"
          fillOpacity="0.34"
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

        {/* Anneau doré/nacré extérieur gravé */}
        <circle
          cx="90"
          cy="90"
          r="52"
          fill="none"
          stroke="url(#pearlWhiteFoil)"
          strokeWidth="2.1"
          strokeOpacity="0.95"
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
          strokeOpacity="0.82"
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
            fillOpacity={isIgniting ? '0.45' : '0.24'}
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
      className={`fixed inset-0 z-40 flex items-center justify-center overflow-hidden bg-[#F2ECE3] transition-opacity duration-[560ms] ease-out ${
        isRevealing ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      {/* Éclairage studio blanc-beige doux + éclat doré ambiant à l'ouverture */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${
          isTriggered
            ? 'bg-[radial-gradient(ellipse_at_50%_30%,rgba(255,244,210,0.98)_0%,rgba(248,236,216,0.96)_58%,rgba(233,221,203,1)_100%)]'
            : 'bg-[radial-gradient(ellipse_at_50%_28%,rgba(255,255,255,0.96)_0%,rgba(244,238,229,0.96)_62%,rgba(233,223,209,1)_100%)]'
        }`}
      />

      {/* Écrin Enveloppe 3D Blanc & Beige plein écran sur mobile, centré sur desktop */}
      <div
        className={`relative flex h-full w-full max-w-[460px] flex-col justify-between overflow-hidden bg-[#FDFBF8] shadow-[0_30px_90px_-20px_rgba(110,94,74,0.24)] transition-transform duration-700 ease-out sm:h-[94svh] sm:max-h-[860px] sm:rounded-[28px] sm:border sm:border-gold/40 ${
          isRevealing
            ? 'translate-y-7 scale-[1.04]'
            : isOpening
              ? 'translate-y-1.5 scale-[1.01]'
              : 'translate-y-0 scale-100'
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

        {/* Particules nacrées/dorées flottantes en arrière-plan */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
          {AMBIENT_DUST.map((dot, idx) => (
            <span
              key={idx}
              className="animate-gold-dust absolute rounded-full bg-[radial-gradient(circle,#F2DCAC_0%,rgba(212,175,106,0.45)_55%,transparent_100%)]"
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
        <div className="relative z-20 w-full">
          <div className="relative aspect-[1/0.86] w-full">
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
                className={`absolute inset-x-[11%] top-[6%] z-10 flex h-[76%] flex-col items-center justify-start rounded-t-[135px] border border-[#DFBE7B]/85 bg-[linear-gradient(180deg,#FFFDF9_0%,#FDF5E6_100%)] px-8 pt-8 text-center shadow-[0_-10px_38px_rgba(255,212,102,0.55),0_12px_30px_rgba(68,14,26,0.28)] transition-all duration-[780ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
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
                <p className="mt-2 max-w-[88%] font-serif text-[11px] font-medium uppercase leading-snug tracking-[0.12em] text-[#5B1829] sm:text-[12px]">
                  {coupleNames}
                </p>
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

            {/* 3. RABAT GAUFRÉ 3D BLANC COTON (isolé dans sa propre scène 3D z-20 pour ne jamais couper le sceau z-30) */}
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
                    : 'drop-shadow(0 16px 22px rgba(114, 96, 74, 0.2)) drop-shadow(0 4px 8px rgba(114, 96, 74, 0.11))',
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

                  {/* Fin liseré doré/beige satiné le long du bord du rabat en V */}
                  <svg
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute inset-0 h-full w-full"
                  >
                    <defs>
                      <linearGradient id="flapBeigeTrim" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#D8C8B4" stopOpacity="0.45" />
                        <stop offset="35%" stopColor="#F2DFBA" stopOpacity="0.95" />
                        <stop offset="50%" stopColor="#D4AF6A" stopOpacity="1" />
                        <stop offset="65%" stopColor="#F2DFBA" stopOpacity="0.95" />
                        <stop offset="100%" stopColor="#D8C8B4" stopOpacity="0.45" />
                      </linearGradient>
                    </defs>
                    <polyline
                      points="0,19.4 50,84.6 100,19.4"
                      fill="none"
                      stroke="url(#flapBeigeTrim)"
                      strokeWidth="0.7"
                    />
                    <polyline
                      points="2.8,19.4 50,80.6 97.2,19.4"
                      fill="none"
                      stroke="#C9AD7E"
                      strokeOpacity="0.4"
                      strokeWidth="0.3"
                    />
                  </svg>
                </button>
              </div>
            </div>

            {/* 4. RAMEAU BOTANIQUE + SCEAU DE CIRE A&B POSÉ SUR LA POINTE EN V */}
            <div className="absolute left-1/2 top-[84.2%] z-30 -translate-x-1/2 -translate-y-1/2">
              <PressedBeigeSprig released={isTriggered} />

              <button
                type="button"
                onClick={handleOpen}
                data-testid="envelope-seal"
                aria-label={wedding.texts.envelope.sealAriaLabel}
                className="group relative flex min-h-[112px] min-w-[112px] items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-4 focus-visible:ring-offset-[#FDFBF8]"
              >
                <BeigeWaxSeal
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

        {/* === ZONE INFÉRIEURE : Calligraphie Blanc & Beige épurée === */}
        <div
          className={`relative z-20 flex flex-1 flex-col items-center justify-center px-7 pb-10 pt-10 text-center transition-all duration-300 ${
            isTriggered ? 'translate-y-4 opacity-0' : 'translate-y-0 opacity-100'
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

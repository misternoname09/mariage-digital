import React from 'react';

export function GoldDivider({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`flex items-center justify-center gap-3 ${className}`}
    >
      <svg
        viewBox="0 0 220 24"
        className="h-5 w-44 text-gold"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <line
          x1="4"
          y1="12"
          x2="82"
          y2="12"
          stroke="currentColor"
          strokeWidth="1"
          strokeOpacity="0.65"
        />
        <path
          d="M110 3C107 8 102 10.5 96 12C102 13.5 107 16 110 21C113 16 118 13.5 124 12C118 10.5 113 8 110 3Z"
          stroke="currentColor"
          strokeWidth="1.25"
          fill="currentColor"
          fillOpacity="0.16"
        />
        <circle cx="88" cy="12" r="2" fill="currentColor" fillOpacity="0.7" />
        <circle cx="132" cy="12" r="2" fill="currentColor" fillOpacity="0.7" />
        <line
          x1="138"
          y1="12"
          x2="216"
          y2="12"
          stroke="currentColor"
          strokeWidth="1"
          strokeOpacity="0.65"
        />
      </svg>
    </div>
  );
}

export function CornerFlourish({
  position,
}: {
  position: 'tl' | 'tr' | 'bl' | 'br';
}) {
  const transforms: Record<'tl' | 'tr' | 'bl' | 'br', string> = {
    tl: 'top-3 left-3',
    tr: 'top-3 right-3 -scale-x-100',
    bl: 'bottom-3 left-3 -scale-y-100',
    br: 'bottom-3 right-3 -scale-x-100 -scale-y-100',
  };

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`pointer-events-none absolute h-10 w-10 text-gold/80 ${transforms[position]}`}
    >
      <path
        d="M4 44V16C4 9.373 9.373 4 16 4H44"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M10 32V18C10 13.582 13.582 10 18 10H32"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeOpacity="0.65"
      />
      <path
        d="M15 15C15 11.5 18.5 9.5 22 10C21.5 13.5 19 16 15 15Z"
        fill="currentColor"
        fillOpacity="0.32"
      />
      <circle cx="11" cy="11" r="1.8" fill="currentColor" />
    </svg>
  );
}

export function BotanicalCrest({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 42"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`h-8 w-24 text-gold ${className}`}
    >
      <path
        d="M60 6C56 14 48 18 38 21C48 24 56 28 60 36C64 28 72 24 82 21C72 18 64 14 60 6Z"
        stroke="currentColor"
        strokeWidth="1.3"
        fill="currentColor"
        fillOpacity="0.14"
      />
      <path
        d="M34 21C26 16 18 16 10 21C18 26 26 26 34 21Z"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeOpacity="0.7"
      />
      <path
        d="M86 21C94 16 102 16 110 21C102 26 94 26 86 21Z"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeOpacity="0.7"
      />
      <circle cx="60" cy="21" r="3" fill="currentColor" />
    </svg>
  );
}

/** Fin séparateur doré avec petit cœur doré central (style papeterie luxe) */
export function HeartGoldDivider({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`flex items-center justify-center gap-3 ${className}`}
    >
      <span className="h-px w-12 bg-gold/45" />
      <svg
        viewBox="0 0 24 22"
        className="h-3.5 w-3.5 text-gold"
        fill="currentColor"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M12 20.4C11.7 20.4 11.4 20.3 11.1 20.1C4.5 15.1 1.5 11.4 1.5 7.2C1.5 3.8 4.1 1.2 7.4 1.2C9.3 1.2 11 2.1 12 3.5C13 2.1 14.7 1.2 16.6 1.2C19.9 1.2 22.5 3.8 22.5 7.2C22.5 11.4 19.5 15.1 12.9 20.1C12.6 20.3 12.3 20.4 12 20.4Z" />
      </svg>
      <span className="h-px w-12 bg-gold/45" />
    </div>
  );
}

/** Nœud floral géométrique délicat pour la timeline centrée */
export function FloralTimelineNode({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`h-6 w-6 text-gold-dark ${className}`}
    >
      <circle cx="14" cy="14" r="12" fill="rgb(var(--wedding-bg))" />
      <g stroke="currentColor" strokeWidth="0.95" strokeOpacity="0.8">
        <ellipse cx="14" cy="14" rx="8.2" ry="3.2" />
        <ellipse cx="14" cy="14" rx="8.2" ry="3.2" transform="rotate(60 14 14)" />
        <ellipse cx="14" cy="14" rx="8.2" ry="3.2" transform="rotate(120 14 14)" />
      </g>
      <circle cx="14" cy="14" r="1.8" fill="currentColor" fillOpacity="0.75" />
    </svg>
  );
}

/** Arabesque horizontale fine pour séparer les prénoms de la formule */
export function DelicateFlourish({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 180 22"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`h-5 w-36 text-gold ${className}`}
    >
      <path
        d="M8 11H64C72 11 76 5 84 5C88 5 90 8 90 11C90 8 92 5 96 5C104 5 108 11 116 11H172"
        stroke="currentColor"
        strokeWidth="0.95"
        strokeOpacity="0.7"
        strokeLinecap="round"
      />
      <path
        d="M72 11C78 11 82 17 90 17C98 17 102 11 108 11"
        stroke="currentColor"
        strokeWidth="0.85"
        strokeOpacity="0.55"
        strokeLinecap="round"
      />
      <circle cx="90" cy="11" r="2.1" fill="currentColor" fillOpacity="0.85" />
    </svg>
  );
}

/** Transition en ogive marocaine / orientale discrète entre les sections */
export function ArchTransitionOrnament({ className = '' }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`flex justify-center ${className}`}>
      <svg
        viewBox="0 0 220 44"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-9 w-48 text-gold"
      >
        <path
          d="M12 40H58C76 40 94 24 110 8C126 24 144 40 162 40H208"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeOpacity="0.6"
        />
        <path
          d="M34 40H64C80 40 96 27 110 14C124 27 140 40 156 40H186"
          stroke="currentColor"
          strokeWidth="0.8"
          strokeOpacity="0.35"
        />
        <circle cx="110" cy="6" r="2.2" fill="currentColor" fillOpacity="0.75" />
      </svg>
    </div>
  );
}

/** Fin filet ondulé doré sous les prénoms calligraphiés (modèle Aube & Velours) */
export function EditorialGoldWave({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 180 14"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`h-3.5 w-36 text-[#C4A265] ${className}`}
    >
      <path
        d="M8 8.5C28 2.5 52 12.5 82 7C112 1.5 142 11.5 172 6"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeOpacity="0.82"
      />
    </svg>
  );
}

/** Enveloppe ouverte décorative crème, lettre dorée & sceau bordeaux étoilé (section RSVP / Messages) */
export function EditorialOpenEnvelopeIcon({ className = '' }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`relative inline-flex items-center justify-center ${className}`}>
      {/* Halo doré et bordeaux velours rayonnant derrière l'enveloppe ouverte */}
      <div className="pointer-events-none absolute -inset-8 rounded-full bg-[radial-gradient(circle,rgba(246,204,120,0.38)_0%,rgba(166,64,86,0.28)_45%,transparent_74%)] blur-xl" />
      <svg
        viewBox="0 0 180 148"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative h-32 w-40 drop-shadow-[0_18px_28px_rgba(8,1,4,0.72)] sm:h-36 sm:w-44"
      >
        <defs>
          <linearGradient id="envCreamL" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FDF6E8" />
            <stop offset="100%" stopColor="#E6CFA9" />
          </linearGradient>
          <linearGradient id="envCreamR" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#F8EBD2" />
            <stop offset="100%" stopColor="#DDC299" />
          </linearGradient>
          <linearGradient id="envCreamB" x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="#FAF0DC" />
            <stop offset="100%" stopColor="#E7D0AA" />
          </linearGradient>
          <linearGradient id="envBurgundyLiner" x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="#86283E" />
            <stop offset="55%" stopColor="#5D1627" />
            <stop offset="100%" stopColor="#3B0B17" />
          </linearGradient>
          <linearGradient id="envLetterPaper" x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="#FFFDF9" />
            <stop offset="100%" stopColor="#F7ECD6" />
          </linearGradient>
          <radialGradient id="envMiniSeal" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#B83B56" />
            <stop offset="65%" stopColor="#7A1A30" />
            <stop offset="100%" stopColor="#460B19" />
          </radialGradient>
          <pattern
            id="envGoldDots"
            x="0"
            y="0"
            width="9"
            height="9"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="4.5" cy="4.5" r="0.85" fill="#F2D79A" fillOpacity="0.54" />
          </pattern>
        </defs>

        {/* Petites étoiles dorées de part et d'autre de l'enveloppe */}
        <path
          d="M16 44 L17.6 48 L21.6 49.6 L17.6 51.2 L16 55.2 L14.4 51.2 L10.4 49.6 L14.4 48 Z"
          fill="#F5DA9A"
          fillOpacity="0.85"
        />
        <path
          d="M164 38 L165.4 41.4 L168.8 42.8 L165.4 44.2 L164 47.6 L162.6 44.2 L159.2 42.8 L162.6 41.4 Z"
          fill="#F5DA9A"
          fillOpacity="0.8"
        />

        {/* Rabat supérieur ouvert avec doublure bordeaux velours à pois dorés */}
        <path d="M18 62 L90 12 L162 62 L90 108 Z" fill="url(#envBurgundyLiner)" />
        <path d="M18 62 L90 12 L162 62 L90 108 Z" fill="url(#envGoldDots)" />
        <path
          d="M20 62 L90 14 L160 62"
          stroke="#F0D397"
          strokeOpacity="0.52"
          strokeWidth="1.15"
        />

        {/* Carte de vœux ivoire bordée d'or qui sort gracieusement de l'enveloppe */}
        <g>
          <rect
            x="38"
            y="24"
            width="104"
            height="72"
            rx="6"
            fill="url(#envLetterPaper)"
            stroke="#DFBE7B"
            strokeWidth="1"
          />
          <rect
            x="42"
            y="28"
            width="96"
            height="64"
            rx="4"
            fill="none"
            stroke="#D6B16A"
            strokeOpacity="0.4"
            strokeWidth="0.7"
          />
          {/* Petit losange doré en tête de lettre */}
          <path d="M90 34 L92.6 38 L90 42 L87.4 38 Z" fill="#C99D4E" />
          {/* Lignes calligraphiques suggérant le mot des invités */}
          <line x1="60" y1="49" x2="120" y2="49" stroke="#C59D56" strokeOpacity="0.45" strokeWidth="1.2" strokeLinecap="round" />
          <line x1="54" y1="57" x2="126" y2="57" stroke="#A68250" strokeOpacity="0.32" strokeWidth="1.1" strokeLinecap="round" />
          <line x1="64" y1="65" x2="116" y2="65" stroke="#A68250" strokeOpacity="0.28" strokeWidth="1.1" strokeLinecap="round" />
        </g>

        {/* Corps crème de la pochette par-dessus le bas de la carte */}
        <path d="M18 62 L90 102 L162 62 L162 134 C162 136.2 160.2 138 158 138 L22 138 C19.8 138 18 136.2 18 134 Z" fill="#EFE0C4" />
        {/* Pli latéral gauche */}
        <polygon points="18,62 90,103 18,136" fill="url(#envCreamL)" />
        {/* Pli latéral droit */}
        <polygon points="162,62 90,103 162,136" fill="url(#envCreamR)" />
        {/* Pli inférieur */}
        <polygon points="18,137 90,92 162,137" fill="url(#envCreamB)" />

        {/* Liserés dorés fins des plis */}
        <path
          d="M18 62 L90 103 L162 62"
          stroke="#CFA968"
          strokeOpacity="0.6"
          strokeWidth="1"
        />
        <path
          d="M19 136 L90 92 L161 136"
          stroke="#CFA968"
          strokeOpacity="0.52"
          strokeWidth="0.95"
        />

        {/* Miniature sceau de cire bordeaux & or au point central */}
        <circle cx="90" cy="98" r="10.5" fill="url(#envMiniSeal)" stroke="#EED091" strokeWidth="1.1" />
        <circle cx="90" cy="98" r="7.2" fill="none" stroke="#F4DA9D" strokeOpacity="0.7" strokeWidth="0.65" />
        <path
          d="M90 94.8 C89 93.6 86.8 93.8 86.8 95.8 C86.8 97.6 90 100.2 90 100.2 C90 100.2 93.2 97.6 93.2 95.8 C93.2 93.8 91 93.6 90 94.8 Z"
          fill="#F9E5B2"
        />
      </svg>
    </div>
  );
}

const SKY_LANTERNS = [
  { top: '6%', left: '12%', width: 15, height: 19, delay: '0s', duration: '8.2s', blur: '' },
  { top: '14%', left: '87%', width: 14, height: 18, delay: '2.2s', duration: '9.4s', blur: 'blur-[0.5px]' },
  { top: '26%', left: '82%', width: 19, height: 24, delay: '1.3s', duration: '8.8s', blur: '' },
  { top: '32%', left: '7%', width: 12, height: 15, delay: '3.1s', duration: '10.0s', blur: 'blur-[0.8px]' },
  { top: '46%', left: '84%', width: 23, height: 29, delay: '0.7s', duration: '7.4s', blur: '' },
  { top: '53%', left: '11%', width: 17, height: 21, delay: '2.4s', duration: '9.2s', blur: '' },
  { top: '68%', left: '88%', width: 15, height: 19, delay: '1.1s', duration: '8.0s', blur: 'blur-[0.4px]' },
  { top: '76%', left: '15%', width: 21, height: 26, delay: '2.8s', duration: '7.8s', blur: '' },
  { top: '87%', left: '80%', width: 14, height: 18, delay: '1.9s', duration: '9.8s', blur: 'blur-[0.6px]' },
  { top: '92%', left: '26%', width: 12, height: 15, delay: '0.4s', duration: '10.4s', blur: 'blur-[0.8px]' },
];

/** Lanternes célestes ambrées flottantes dans la nuit velours (Pied de page) */
export function FloatingSkyLanterns() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {SKY_LANTERNS.map((lantern, idx) => (
        <span
          key={idx}
          className={`animate-lantern-float absolute ${lantern.blur}`}
          style={{
            top: lantern.top,
            left: lantern.left,
            width: `${lantern.width}px`,
            height: `${lantern.height}px`,
            animationDelay: lantern.delay,
            animationDuration: lantern.duration,
          }}
        >
          {/* Halo lumineux ambré */}
          <span className="absolute -inset-4 rounded-full bg-[radial-gradient(circle,rgba(244,185,96,0.45)_0%,rgba(218,132,46,0.14)_52%,transparent_76%)] blur-md" />
          {/* Corps de lanterne papier éclairé de l'intérieur */}
          <span
            className="relative block h-full w-full rounded-t-[45%] rounded-b-[28%] border border-[#FFE5A8]/45"
            style={{
              background:
                'radial-gradient(circle at 50% 62%, #FFF7DC 0%, #F7C773 48%, #C9762D 92%)',
              boxShadow: '0 0 18px rgba(246, 186, 92, 0.65)',
            }}
          />
        </span>
      ))}
    </div>
  );
}

const CONSTELLATION_STARS = [
  { x: 102, y: 88, r: 7.5, delay: '0s' },
  { x: 128, y: 36, r: 8.5, delay: '0.7s' },
  { x: 148, y: 74, r: 6, delay: '1.3s' },
  { x: 164, y: 94, r: 5.5, delay: '2.1s' },
  { x: 226, y: 50, r: 6.5, delay: '0.4s' },
  { x: 244, y: 92, r: 7, delay: '1.8s' },
  { x: 318, y: 42, r: 8, delay: '1.0s' },
  { x: 356, y: 48, r: 6, delay: '2.4s' },
  { x: 352, y: 76, r: 7.5, delay: '0.6s' },
  { x: 326, y: 94, r: 6, delay: '1.5s' },
];

/**
 * Monogramme calligraphique en constellation d'étoiles dorées (Image 9).
 * Affiche dynamiquement les initiales réelles des mariés (ex. « C & N » ou « B & A »).
 */
export function ConstellationMonogram({
  initial1,
  initial2,
  className = '',
}: {
  initial1: string;
  initial2: string;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`relative mx-auto flex w-full max-w-[380px] items-center justify-center sm:max-w-[460px] ${className}`}
    >
      {/* Doux halo stellaire derrière les initiales */}
      <div className="pointer-events-none absolute inset-x-10 inset-y-4 rounded-full bg-[radial-gradient(circle,rgba(238,211,152,0.16)_0%,transparent_72%)] blur-xl" />
      <svg
        viewBox="0 0 460 138"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-auto w-full overflow-visible"
      >
        <defs>
          <filter id="constellationGlow" x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="2.6" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <linearGradient id="constellationStroke" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FFF5DC" stopOpacity="0.95" />
            <stop offset="50%" stopColor="#ECD092" stopOpacity="1" />
            <stop offset="100%" stopColor="#FFF5DC" stopOpacity="0.95" />
          </linearGradient>
        </defs>

        {/* Initiale 1 en tracé étoilé délicat */}
        <text
          x="120"
          y="96"
          textAnchor="middle"
          fill="rgba(255, 245, 220, 0.12)"
          stroke="url(#constellationStroke)"
          strokeWidth="1.25"
          strokeDasharray="1.8 3.2"
          strokeLinecap="round"
          filter="url(#constellationGlow)"
          style={{
            fontFamily: 'var(--font-script), "Great Vibes", Georgia, serif',
            fontSize: '96px',
          }}
        >
          {initial1}
        </text>

        {/* Esperluette centrale en tracé étoilé */}
        <text
          x="232"
          y="92"
          textAnchor="middle"
          fill="rgba(255, 245, 220, 0.1)"
          stroke="url(#constellationStroke)"
          strokeWidth="1.15"
          strokeDasharray="1.6 3.0"
          strokeLinecap="round"
          filter="url(#constellationGlow)"
          style={{
            fontFamily: 'var(--font-script), "Great Vibes", Georgia, serif',
            fontSize: '74px',
          }}
        >
          &amp;
        </text>

        {/* Initiale 2 en tracé étoilé délicat */}
        <text
          x="344"
          y="96"
          textAnchor="middle"
          fill="rgba(255, 245, 220, 0.12)"
          stroke="url(#constellationStroke)"
          strokeWidth="1.25"
          strokeDasharray="1.8 3.2"
          strokeLinecap="round"
          filter="url(#constellationGlow)"
          style={{
            fontFamily: 'var(--font-script), "Great Vibes", Georgia, serif',
            fontSize: '96px',
          }}
        >
          {initial2}
        </text>

        {/* Étoiles scintillantes à 4 branches posées le long de la constellation */}
        {CONSTELLATION_STARS.map((star, idx) => (
          <g key={idx} transform={`translate(${star.x} ${star.y})`}>
            <g
              className="animate-star-twinkle"
              style={{
                transformBox: 'fill-box',
                transformOrigin: 'center',
                animationDelay: star.delay,
              }}
            >
              <path
                d={`M0 ${-star.r} L${star.r * 0.22} ${-star.r * 0.22} L${star.r} 0 L${
                  star.r * 0.22
                } ${star.r * 0.22} L0 ${star.r} L${-star.r * 0.22} ${
                  star.r * 0.22
                } L${-star.r} 0 L${-star.r * 0.22} ${-star.r * 0.22} Z`}
                fill="#FFF9EB"
                filter="url(#constellationGlow)"
              />
            </g>
          </g>
        ))}
      </svg>
    </div>
  );
}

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

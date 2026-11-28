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

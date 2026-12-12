'use client';

import React from 'react';
import {
  formatWeddingDate,
  getCoupleMonogramParts,
  isTodoValue,
} from '@/lib/wedding-helpers';
import { Reveal } from '@/components/Reveal';
import { useWeddingConfig } from '@/components/WeddingConfigContext';

function extractShortHandle(name: string): string {
  const cleaned = name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z\s-]/g, ' ')
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  const last = parts[parts.length - 1] ?? '';
  if (!last) return '';
  return last.charAt(0).toUpperCase() + last.slice(1).toLowerCase();
}

const TWILIGHT_SPARKLES = [
  { top: '14%', left: '11%', size: 9, delay: '0.2s', star: true },
  { top: '20%', left: '88%', size: 10, delay: '1.4s', star: true },
  { top: '34%', left: '7%', size: 6, delay: '0.8s', star: false },
  { top: '42%', left: '92%', size: 6.5, delay: '2.1s', star: false },
  { top: '68%', left: '14%', size: 10, delay: '1.0s', star: true },
  { top: '72%', left: '85%', size: 9, delay: '2.5s', star: true },
  { top: '84%', left: '22%', size: 5, delay: '1.7s', star: false },
  { top: '86%', left: '78%', size: 5.5, delay: '0.5s', star: false },
];

/**
 * Interlude poétique sur horizon rosé lumineux (Image 5)
 * encadré comme un sanctuaire perle-champagne & or 24K au soleil couchant,
 * suivi du bloc « Pour vous deux » dans le ciel velours étoilé (Image 6).
 */
export function EditorialSunsetInterlude() {
  const wedding = useWeddingConfig();
  const city = !isTodoValue(wedding.venue.city) ? wedding.venue.city : 'Dakar';
  const monogram = getCoupleMonogramParts(wedding);

  return (
    <section
      aria-label="Transition poétique"
      className="editorial-sunset-horizon relative overflow-hidden px-4 py-20 text-center sm:px-8 sm:py-28"
    >
      {/* Rayons crépusculaires ascendants très doux */}
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-50"
      >
        <defs>
          <linearGradient id="sunsetBeamUp" x1="50%" y1="90%" x2="50%" y2="0%">
            <stop offset="0%" stopColor="#FFF7E2" stopOpacity="0.58" />
            <stop offset="55%" stopColor="#FCE0B8" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#FCE0B8" stopOpacity="0" />
          </linearGradient>
        </defs>
        <polygon points="50,74 14,0 32,0" fill="url(#sunsetBeamUp)" />
        <polygon points="50,74 42,0 58,0" fill="url(#sunsetBeamUp)" />
        <polygon points="50,74 68,0 86,0" fill="url(#sunsetBeamUp)" />
      </svg>

      {/* Premières étoiles du crépuscule et poussières lumineuses */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {TWILIGHT_SPARKLES.map((item, idx) =>
          item.star ? (
            <span
              key={idx}
              className="animate-star-twinkle absolute leading-none text-[#FFF4D2]/85 drop-shadow-[0_0_8px_rgba(255,232,175,0.85)]"
              style={{
                top: item.top,
                left: item.left,
                fontSize: `${item.size}px`,
                animationDelay: item.delay,
              }}
            >
              ✦
            </span>
          ) : (
            <span
              key={idx}
              className="animate-gold-dust absolute rounded-full bg-[#FFF7E6]/70 blur-[0.5px]"
              style={{
                top: item.top,
                left: item.left,
                width: `${item.size}px`,
                height: `${item.size}px`,
                animationDelay: item.delay,
              }}
            />
          )
        )}
      </div>

      {/* Écrin poétique vitré perle-champagne & or 24 carats */}
      <Reveal className="relative z-10 mx-auto max-w-[660px]">
        <div className="relative overflow-hidden rounded-[32px] border border-[#FFF7E8]/75 bg-[linear-gradient(180deg,rgba(255,252,248,0.68)_0%,rgba(255,247,239,0.52)_58%,rgba(251,233,225,0.42)_100%)] px-6 py-10 shadow-[0_30px_76px_-24px_rgba(75,19,35,0.34),inset_0_1px_0_rgba(255,255,255,0.92)] ring-1 ring-[#CFA968]/35 backdrop-blur-md sm:px-12 sm:py-12">
          {/* Double filet doré intérieur */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-2.5 rounded-[24px] border border-[#CFA968]/35"
          />

          {/* 4 fines arabesques d'angle dorées */}
          <svg
            aria-hidden="true"
            viewBox="0 0 42 42"
            fill="none"
            className="pointer-events-none absolute left-4 top-4 h-7 w-7 text-[#C49950]/75"
          >
            <path d="M3 36V13C3 7.5 7.5 3 13 3H36" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
            <circle cx="9.5" cy="9.5" r="1.5" fill="currentColor" />
          </svg>
          <svg
            aria-hidden="true"
            viewBox="0 0 42 42"
            fill="none"
            className="pointer-events-none absolute right-4 top-4 h-7 w-7 -scale-x-100 text-[#C49950]/75"
          >
            <path d="M3 36V13C3 7.5 7.5 3 13 3H36" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
            <circle cx="9.5" cy="9.5" r="1.5" fill="currentColor" />
          </svg>
          <svg
            aria-hidden="true"
            viewBox="0 0 42 42"
            fill="none"
            className="pointer-events-none absolute bottom-4 left-4 h-7 w-7 -scale-y-100 text-[#C49950]/75"
          >
            <path d="M3 36V13C3 7.5 7.5 3 13 3H36" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
            <circle cx="9.5" cy="9.5" r="1.5" fill="currentColor" />
          </svg>
          <svg
            aria-hidden="true"
            viewBox="0 0 42 42"
            fill="none"
            className="pointer-events-none absolute bottom-4 right-4 h-7 w-7 -scale-x-100 -scale-y-100 text-[#C49950]/75"
          >
            <path d="M3 36V13C3 7.5 7.5 3 13 3H36" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
            <circle cx="9.5" cy="9.5" r="1.5" fill="currentColor" />
          </svg>

          {/* Emblème des deux alliances entrelacées & étoile dorée */}
          <div className="relative z-10 flex flex-col items-center">
            <svg
              aria-hidden="true"
              viewBox="0 0 96 42"
              fill="none"
              className="h-9 w-22 text-[#B88C43]"
            >
              <circle cx="40" cy="22" r="13.5" stroke="currentColor" strokeWidth="1.4" />
              <circle cx="40" cy="22" r="10.5" stroke="currentColor" strokeOpacity="0.4" strokeWidth="0.7" />
              <circle cx="56" cy="22" r="13.5" stroke="currentColor" strokeWidth="1.4" />
              <circle cx="56" cy="22" r="10.5" stroke="currentColor" strokeOpacity="0.4" strokeWidth="0.7" />
              <path d="M48 3 L49.6 6.8 L53.4 8.4 L49.6 10 L48 13.8 L46.4 10 L42.6 8.4 L46.4 6.8 Z" fill="#C99D4E" />
            </svg>

            <div className="mt-2 flex items-center justify-center gap-2.5">
              <span
                aria-hidden="true"
                className="h-px w-8 bg-gradient-to-r from-transparent to-[#B88D48]/70"
              />
              <span className="font-serif text-[10px] font-semibold uppercase tracking-[0.28em] text-[#8E652E]">
                Entre aube &amp; crépuscule · {monogram.first} &amp; {monogram.second}
              </span>
              <span
                aria-hidden="true"
                className="h-px w-8 bg-gradient-to-l from-transparent to-[#B88D48]/70"
              />
            </div>

            <h2 className="mt-2 font-script text-[44px] font-normal leading-tight text-[#4E1626] sm:text-[52px]">
              Notre promesse
            </h2>
          </div>

          {/* Quatre versets poétiques rythmés par de fins losanges d'or */}
          <div className="relative z-10 mt-5 space-y-3.5">
            <p className="font-serif text-[21px] font-medium italic leading-relaxed text-[#3F1420] sm:text-[26px]">
              Deux cœurs réunis sous le regard d’Allah.
            </p>
            <p className="font-serif text-[19.5px] italic leading-relaxed text-[#52212E] sm:text-[23px]">
              Deux familles liées par l’affection, la paix et la prière.
            </p>

            <div className="flex items-center justify-center gap-2.5 py-0.5" aria-hidden="true">
              <span className="h-px w-12 bg-gradient-to-r from-transparent to-[#C8A055]/65" />
              <span className="text-[8px] text-[#B88D45]">◆</span>
              <span className="h-px w-12 bg-gradient-to-l from-transparent to-[#C8A055]/65" />
            </div>

            <p className="font-serif text-[19px] italic leading-relaxed text-[#5E2836] sm:text-[22px]">
              Une promesse scellée sous la lumière douce de {city}.
            </p>
            <p className="font-serif text-[19.5px] font-medium italic leading-relaxed text-[#451723] sm:text-[23px]">
              Le début d’un chemin de tendresse, de sérénité et de baraka.
            </p>
          </div>

          {/* Signature d'horizon dorée en pied d'écrin */}
          <div className="relative z-10 mt-6 flex items-center justify-center gap-2.5" aria-hidden="true">
            <span className="h-px w-10 bg-gradient-to-r from-transparent to-[#C8A055]/70" />
            <span className="text-[11px] text-[#B88D45]">✦</span>
            <span className="h-px w-10 bg-gradient-to-l from-transparent to-[#C8A055]/70" />
          </div>
        </div>
      </Reveal>
    </section>
  );
}

export function EditorialPourVousDeux() {
  const wedding = useWeddingConfig();
  const formattedDate = formatWeddingDate(wedding);

  const h1 = !isTodoValue(wedding.couple.partner1)
    ? extractShortHandle(wedding.couple.partner1)
    : '';
  const h2 = !isTodoValue(wedding.couple.partner2)
    ? extractShortHandle(wedding.couple.partner2)
    : '';
  const coupleHashtag = h1 && h2 ? `#${h1}Et${h2}` : '';
  const dateHashtag = formattedDate.isValid
    ? `#${formattedDate.dayNumber}${formattedDate.monthName
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')}${formattedDate.yearNumber}`
    : '';

  return (
    <section
      aria-label="Pour vous deux"
      className="relative px-5 pb-14 pt-16 text-center text-white sm:px-8 sm:pb-20 sm:pt-24"
    >
      <Reveal className="mx-auto max-w-2xl">
        <h2 className="font-script text-[54px] font-normal leading-none text-white drop-shadow-[0_4px_20px_rgba(12,2,6,0.45)] sm:text-[68px]">
          Pour vous deux
        </h2>

        <div className="mt-8 space-y-3.5 font-serif text-[20px] italic leading-[1.7] text-[#FAF0E2]/95 sm:text-[24px]">
          <p>Qu’Allah bénisse votre union et éclaire votre foyer,</p>
          <p>qu’Il unisse vos cœurs dans la patience et la tendresse,</p>
          <p>aujourd’hui, demain, puis tous les jours du monde.</p>
          <p>Que votre maison soit douce, et votre amour sans fin :</p>
        </div>

        <p className="mt-6 font-serif text-[24px] italic text-[#EAD098] drop-shadow-[0_2px_16px_rgba(234,208,152,0.22)] sm:text-[28px]">
          Yalna Seye Bi Barkél.
        </p>

        {(coupleHashtag || dateHashtag) && (
          <div className="mt-7 flex flex-wrap items-center justify-center gap-4 font-serif text-sm tracking-[0.08em] text-[#D8BA84]/85 sm:text-base">
            {coupleHashtag && <span>{coupleHashtag}</span>}
            {dateHashtag && <span>{dateHashtag}</span>}
          </div>
        )}
      </Reveal>
    </section>
  );
}

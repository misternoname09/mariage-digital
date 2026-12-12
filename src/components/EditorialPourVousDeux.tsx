'use client';

import React from 'react';
import {
  formatWeddingDate,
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
      className="relative px-5 pb-14 pt-20 text-center text-white sm:px-8 sm:pb-20 sm:pt-28"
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

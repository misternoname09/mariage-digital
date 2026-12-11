'use client';

import React from 'react';
import { Heart, Quote } from 'lucide-react';
import type { PublishedWish } from '@/lib/wishes';
import {
  formatScriptName,
  isEditorialDuskTheme,
  isIvoryRoyalTheme,
} from '@/lib/wedding-helpers';
import { GoldDivider, HeartGoldDivider } from '@/components/Ornaments';
import { Reveal } from '@/components/Reveal';
import { useWeddingConfig } from '@/components/WeddingConfigContext';

interface MurDeVoeuxProps {
  wishes: PublishedWish[];
}

const CARD_TILTS = ['-rotate-[1.1deg]', 'rotate-[0.8deg]', '-rotate-[0.65deg]', 'rotate-[1.05deg]'];

function splitDropCap(text: string): { first: string; rest: string } {
  const trimmed = text.trim();
  const chars = Array.from(trimmed);
  if (chars.length === 0) return { first: '', rest: '' };
  return {
    first: chars[0],
    rest: chars.slice(1).join(''),
  };
}

export function MurDeVoeux({ wishes }: MurDeVoeuxProps) {
  const wedding = useWeddingConfig();
  const isEditorialDusk = isEditorialDuskTheme(wedding);
  const isIvory = isIvoryRoyalTheme(wedding);

  const editorialGridClass =
    wishes.length === 1
      ? 'mx-auto mt-10 grid max-w-[360px] grid-cols-1 gap-6'
      : wishes.length === 2
        ? 'mx-auto mt-10 grid max-w-[720px] grid-cols-1 gap-6 sm:grid-cols-2 md:gap-7'
        : 'mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 md:gap-7';

  if (isEditorialDusk) {
    return (
      <section id="voeux" className="px-5 py-16 text-white sm:px-6 sm:py-20">
        <Reveal className="mx-auto max-w-[1060px]">
          <h2 className="text-center font-script text-[50px] font-normal leading-none text-white drop-shadow-[0_2px_14px_rgba(24,4,10,0.3)] sm:text-[58px]">
            Vos mots pour nous
          </h2>

          {wishes.length > 0 ? (
            <div className={editorialGridClass} data-testid="published-wishes-wall">
              {wishes.map((wish, idx) => {
                const { first, rest } = splitDropCap(wish.message);
                const tiltClass = CARD_TILTS[idx % CARD_TILTS.length];
                return (
                  <article
                    key={wish.id}
                    className={`wish-ruled-paper relative flex h-full w-full flex-col justify-between rounded-[6px] px-6 pb-5 pt-7 text-[#381C1A] transition-all duration-300 hover:-translate-y-1.5 hover:rotate-0 sm:px-7 ${tiltClass}`}
                  >
                    {/* Discret petit cachet doré en haut à droite de la carte manuscrite */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute right-4 top-3.5 text-[10px] text-[#B89055]/65"
                    >
                      ✦
                    </span>
                    <p className="whitespace-pre-line break-words font-serif text-[17px] italic leading-[28px] text-[#3B1E1B]">
                      {first && (
                        <span className="mr-0.5 font-script text-[38px] not-italic leading-[0.8] text-[#4E1A24]">
                          {first}
                        </span>
                      )}
                      {rest}
                    </p>
                    <p
                      className={`mt-5 break-words text-right font-script leading-tight text-[#521C26] ${
                        wish.full_name.trim().length > 22
                          ? 'text-[22px] sm:text-[24px]'
                          : 'text-[28px]'
                      }`}
                    >
                      {formatScriptName(wish.full_name)}
                    </p>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="mx-auto mt-8 max-w-[540px] rounded-2xl border border-[#F5E0C2]/22 bg-white/[0.04] px-6 py-7 text-center backdrop-blur-sm">
              <p className="font-serif text-lg italic leading-relaxed text-[#FAF0DF]/85">
                Laissez vos prières, bénédictions et mots d’affection aux mariés — les plus beaux messages apparaîtront ici sur des cartes manuscrites.
              </p>
            </div>
          )}

          {/* Bouton pilule contour fin (Page 21) */}
          <div className="mt-10 flex justify-center">
            <a
              href="#rsvp"
              className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-[#E5CB90]/55 bg-white/[0.04] px-8 py-2.5 font-serif text-[15px] tracking-wide text-[#FAF0DF] transition hover:bg-white/12 focus:outline-none focus:ring-2 focus:ring-[#E5CB90]"
            >
              Écrire un mot aux mariés
            </a>
          </div>
        </Reveal>
      </section>
    );
  }

  if (wishes.length === 0) {
    return null;
  }

  return (
    <section id="voeux" className="bg-surface-alt/70 px-4 py-14">
      <Reveal className="mx-auto max-w-5xl">
        <div className="text-center">
          {isIvory ? (
            <>
              <h2 className="font-script text-4xl font-normal text-ink/85 sm:text-5xl">
                {wedding.texts.wishes.sectionTitle}
              </h2>
              <HeartGoldDivider className="my-3" />
            </>
          ) : (
            <>
              <h2 className="font-serif text-3xl font-semibold text-accent">
                {wedding.texts.wishes.sectionTitle}
              </h2>
              <GoldDivider className="my-3" />
            </>
          )}
          <p className="mb-7 text-sm text-ink-muted">
            {wedding.texts.wishes.sectionSubtitle}
          </p>
        </div>

        <div
          className={
            wishes.length === 1
              ? 'mx-auto grid max-w-md grid-cols-1 gap-4'
              : wishes.length === 2
                ? 'mx-auto grid max-w-3xl grid-cols-1 gap-4 sm:grid-cols-2'
                : 'grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3'
          }
          data-testid="published-wishes-wall"
        >
          {wishes.map((wish) => (
            <article
              key={wish.id}
              className="relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-gold/45 bg-surface p-5 shadow-card"
            >
              <div>
                <Quote
                  aria-hidden="true"
                  className="mb-2 h-5 w-5 text-gold/75"
                />
                <p className="whitespace-pre-line text-sm leading-relaxed text-ink">
                  {wish.message}
                </p>
              </div>
              <div className="mt-3.5 flex items-center justify-between border-t border-gold/25 pt-2.5">
                <span className="inline-flex items-center gap-1.5 font-serif text-base font-semibold text-accent">
                  <Heart className="h-3.5 w-3.5 text-gold-dark" aria-hidden="true" />
                  <span>{wish.full_name}</span>
                </span>
              </div>
            </article>
          ))}
        </div>
      </Reveal>
    </section>
  );
}

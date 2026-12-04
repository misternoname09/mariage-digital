'use client';

import React from 'react';
import { Heart, Quote } from 'lucide-react';
import type { PublishedWish } from '@/lib/wishes';
import { isIvoryRoyalTheme } from '@/lib/wedding-helpers';
import { GoldDivider, HeartGoldDivider } from '@/components/Ornaments';
import { Reveal } from '@/components/Reveal';
import { useWeddingConfig } from '@/components/WeddingConfigContext';

interface MurDeVoeuxProps {
  wishes: PublishedWish[];
}

export function MurDeVoeux({ wishes }: MurDeVoeuxProps) {
  const wedding = useWeddingConfig();
  const isIvory = isIvoryRoyalTheme(wedding);

  if (wishes.length === 0) {
    return null;
  }

  return (
    <section id="voeux" className="bg-surface-alt/70 px-4 py-14">
      <Reveal className="mx-auto max-w-md">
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

        <div className="space-y-3.5" data-testid="published-wishes-wall">
          {wishes.map((wish) => (
            <article
              key={wish.id}
              className="relative overflow-hidden rounded-2xl border border-gold/45 bg-surface p-5 shadow-card"
            >
              <Quote
                aria-hidden="true"
                className="mb-2 h-5 w-5 text-gold/75"
              />
              <p className="whitespace-pre-line text-sm leading-relaxed text-ink">
                {wish.message}
              </p>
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

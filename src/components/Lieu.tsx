'use client';

import React, { useState } from 'react';
import { ChevronRight, MapPin, Navigation } from 'lucide-react';
import { getVenueFullAddress, isTodoValue } from '@/lib/wedding-helpers';
import { GoldDivider } from '@/components/Ornaments';
import { Reveal } from '@/components/Reveal';
import { LocationModal } from '@/components/LocationModal';
import { useWeddingConfig } from '@/components/WeddingConfigContext';

export function Lieu() {
  const wedding = useWeddingConfig();
  const [modalOpen, setModalOpen] = useState(false);
  const fullAddress = getVenueFullAddress(wedding);
  const addressIsMissing = isTodoValue(wedding.venue.address);
  const hasLandmark = Boolean(wedding.venue.landmark);

  return (
    <section id="lieu" className="bg-surface-alt/70 px-4 py-14">
      <Reveal className="mx-auto max-w-md text-center">
        <h2 className="font-serif text-3xl font-semibold text-accent">
          {wedding.texts.venue.sectionTitle}
        </h2>
        <GoldDivider className="my-3" />

        {/* Règle section 7 : le lieu est toujours un bouton cliquable, jamais du texte simple */}
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          data-testid="venue-trigger"
          className="group mt-6 flex min-h-[160px] w-full flex-col items-center rounded-2xl border-2 border-gold/65 bg-surface p-6 text-center shadow-card transition hover:border-gold hover:shadow-gold focus:outline-none focus:ring-2 focus:ring-gold focus:ring-offset-2 focus:ring-offset-ivory active:scale-[0.99]"
        >
          <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-accent text-gold-light transition group-hover:scale-105">
            <MapPin className="h-5 w-5" aria-hidden="true" />
          </span>

          <span className="font-serif text-2xl font-semibold text-accent">
            {wedding.venue.name}
          </span>

          {!addressIsMissing && (
            <span className="mt-1.5 text-sm text-ink-muted">{fullAddress}</span>
          )}

          {/* Si le lieu n'a pas d'adresse formelle (ou si un repère est fourni), afficher le repère */}
          {hasLandmark && (
            <span className="mt-2.5 rounded-lg border border-gold/30 bg-ivory px-3 py-1.5 text-xs text-ink">
              <strong className="font-semibold text-gold-dark">
                {wedding.texts.venue.landmarkLabel} :{' '}
              </strong>
              {wedding.venue.landmark}
            </span>
          )}

          {addressIsMissing && fullAddress && (
            <span className="mt-1.5 text-xs text-ink-muted">{fullAddress}</span>
          )}

          <span className="mt-5 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-ivory transition group-hover:bg-accent-dark">
            <Navigation className="h-4 w-4 text-gold-light" aria-hidden="true" />
            <span>{wedding.texts.venue.tapToOpenMap}</span>
            <ChevronRight className="h-4 w-4 text-gold-light" aria-hidden="true" />
          </span>
        </button>
      </Reveal>

      <LocationModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </section>
  );
}

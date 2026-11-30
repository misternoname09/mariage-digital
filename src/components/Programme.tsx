'use client';

import React, { useState } from 'react';
import { ChevronRight, Clock, MapPin, Navigation } from 'lucide-react';
import type { ScheduleStep } from '@/config/wedding';
import { formatTimeDisplay, parseCoordinate } from '@/lib/wedding-helpers';
import { GoldDivider } from '@/components/Ornaments';
import { Reveal } from '@/components/Reveal';
import {
  LocationModal,
  type LocationTarget,
} from '@/components/LocationModal';
import { useWeddingConfig } from '@/components/WeddingConfigContext';

function hasStepCoordinates(step: ScheduleStep): boolean {
  if (step.lat === undefined || step.lng === undefined) return false;
  const lat = parseCoordinate(step.lat);
  const lng = parseCoordinate(step.lng);
  return (
    lat !== null &&
    lng !== null &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

export function Programme() {
  const wedding = useWeddingConfig();
  const [selectedTarget, setSelectedTarget] = useState<LocationTarget | null>(null);

  const openStepLocation = (step: ScheduleStep) => {
    if (step.lat === undefined || step.lng === undefined) return;
    setSelectedTarget({
      name: step.location || step.title,
      subtitle: step.title,
      address: step.address || `${wedding.venue.city}, ${wedding.venue.country}`,
      landmark: step.landmark,
      lat: step.lat,
      lng: step.lng,
    });
  };

  return (
    <section id="programme" className="px-4 py-14">
      <Reveal className="mx-auto max-w-md">
        <div className="text-center">
          <h2 className="font-serif text-3xl font-semibold text-accent">
            {wedding.texts.schedule.sectionTitle}
          </h2>
          <GoldDivider className="my-3" />
          <p className="mb-8 text-sm text-ink-muted">
            {wedding.texts.schedule.sectionSubtitle}
          </p>
        </div>

        {/* Chronologie verticale avec bouton carte GPS sur chaque étape ayant un lieu distinct */}
        <ol className="relative ml-4 border-l-2 border-gold/55 pl-6">
          {wedding.schedule.map((step, index) => {
            const hasGps = hasStepCoordinates(step);
            return (
              <li
                key={`${step.time}-${step.title}-${index}`}
                className="relative mb-6 last:mb-0"
              >
                <span
                  aria-hidden="true"
                  className="absolute -left-[33px] top-4 flex h-4 w-4 items-center justify-center rounded-full border-2 border-gold bg-ivory"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                </span>

                <div className="rounded-2xl border border-gold/40 bg-surface p-4 shadow-card">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold text-accent">
                    <Clock className="h-3.5 w-3.5 text-gold-dark" aria-hidden="true" />
                    <span>{formatTimeDisplay(step.time)}</span>
                  </div>

                  <h3 className="mt-2.5 font-serif text-xl font-semibold text-accent">
                    {step.title}
                  </h3>

                  {step.location && (
                    <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-gold-dark">
                      <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{step.location}</span>
                    </p>
                  )}

                  {step.landmark && (
                    <p className="mt-1 text-xs text-ink-muted">
                      Repère : {step.landmark}
                    </p>
                  )}

                  {step.description && (
                    <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                      {step.description}
                    </p>
                  )}

                  {hasGps && (
                    <button
                      type="button"
                      onClick={() => openStepLocation(step)}
                      className="mt-3.5 inline-flex min-h-[44px] w-full items-center justify-between rounded-xl border border-gold/60 bg-ivory px-3.5 py-2 text-xs font-semibold text-accent transition hover:border-gold hover:bg-surface-alt"
                    >
                      <span className="inline-flex items-center gap-2">
                        <Navigation className="h-3.5 w-3.5 text-gold-dark" aria-hidden="true" />
                        <span>{wedding.texts.schedule.openStepMap}</span>
                      </span>
                      <ChevronRight className="h-4 w-4 text-gold-dark" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </Reveal>

      <LocationModal
        open={selectedTarget !== null}
        onClose={() => setSelectedTarget(null)}
        venueOverride={selectedTarget}
      />
    </section>
  );
}

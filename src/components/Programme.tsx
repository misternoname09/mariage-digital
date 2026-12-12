'use client';

import React, { useMemo, useState } from 'react';
import { Calendar, CalendarPlus, ChevronRight, Clock, MapPin, Navigation } from 'lucide-react';
import type { ScheduleStep } from '@/config/wedding';
import { buildGoogleCalendarUrl } from '@/lib/calendar';
import {
  formatEditorialTime,
  formatTimeDisplay,
  isEditorialDuskTheme,
  isIvoryRoyalTheme,
  parseCoordinate,
} from '@/lib/wedding-helpers';
import {
  ArchTransitionOrnament,
  FloralTimelineNode,
  GoldDivider,
} from '@/components/Ornaments';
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

type ProgrammeCalendarVariant = 'editorial' | 'light';

const PROGRAMME_CALENDAR_STYLES: Record<
  ProgrammeCalendarVariant,
  {
    wrapper: string;
    ics: string;
    icsIcon: string;
    google: string;
    googleIcon: string;
  }
> = {
  editorial: {
    wrapper: 'mt-10 flex flex-col gap-3 sm:flex-row sm:flex-wrap',
    ics: 'inline-flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#E5CB90] px-6 py-2.5 font-serif text-[14px] font-medium tracking-wide text-[#280B12] shadow-[0_10px_28px_-10px_rgba(233,205,146,0.35)] transition hover:bg-[#F2DCAB] focus:outline-none focus:ring-2 focus:ring-[#E5CB90]',
    icsIcon: 'h-4 w-4 shrink-0 text-[#280B12]',
    google: 'inline-flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap rounded-full border border-[#E5CB90]/45 bg-white/[0.06] px-6 py-2.5 font-serif text-[14px] tracking-wide text-[#FAF0DF] backdrop-blur-sm transition hover:border-[#E5CB90] hover:bg-white/15 focus:outline-none focus:ring-2 focus:ring-[#E5CB90]',
    googleIcon: 'h-4 w-4 shrink-0 text-[#E5CB90]',
  },
  light: {
    wrapper: 'mt-8 flex flex-col gap-3',
    ics: 'inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-semibold text-ivory transition hover:bg-accent-dark focus:outline-none focus:ring-2 focus:ring-gold focus:ring-offset-2 focus:ring-offset-surface',
    icsIcon: 'h-4 w-4 shrink-0 text-gold-light',
    google: 'inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-gold bg-ivory px-5 py-3 text-sm font-semibold text-accent transition hover:bg-surface-alt focus:outline-none focus:ring-2 focus:ring-gold focus:ring-offset-2 focus:ring-offset-surface',
    googleIcon: 'h-4 w-4 shrink-0 text-gold-dark',
  },
};

function ProgrammeCalendarButtons({
  googleCalendarUrl,
  icsLabel,
  googleLabel,
  variant,
}: {
  googleCalendarUrl: string;
  icsLabel: string;
  googleLabel: string;
  variant: ProgrammeCalendarVariant;
}) {
  const styles = PROGRAMME_CALENDAR_STYLES[variant];
  return (
    <div className={styles.wrapper}>
      <a
        href="/calendrier.ics"
        download="faire-part-mariage.ics"
        className={styles.ics}
      >
        <CalendarPlus className={styles.icsIcon} aria-hidden="true" />
        <span>{icsLabel}</span>
      </a>
      <a
        href={googleCalendarUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={styles.google}
      >
        <Calendar className={styles.googleIcon} aria-hidden="true" />
        <span>{googleLabel}</span>
      </a>
    </div>
  );
}

export function Programme() {
  const wedding = useWeddingConfig();
  const isEditorialDusk = isEditorialDuskTheme(wedding);
  const isIvory = isIvoryRoyalTheme(wedding);
  const [selectedTarget, setSelectedTarget] = useState<LocationTarget | null>(null);
  const googleCalendarUrl = useMemo(() => buildGoogleCalendarUrl(wedding), [wedding]);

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

  if (isEditorialDusk) {
    return (
      <section
        id="programme"
        className="px-6 pb-8 pt-14 text-white sm:px-8 lg:px-0 lg:pt-8"
      >
        <Reveal className="mx-auto max-w-[440px] lg:mx-0">
          {/* En-tête calligraphié « Le grand jour » (Image 7 du modèle) */}
          <h2 className="font-script text-[52px] font-normal leading-none text-white drop-shadow-[0_2px_16px_rgba(12,2,6,0.45)] sm:text-[62px]">
            Le grand jour
          </h2>

          {/* Chronologie éditoriale avec fil vertical doré continu traversant les losanges */}
          <ol className="relative mt-10 space-y-10 pl-1">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-3 left-[10px] top-3 w-px bg-gradient-to-b from-[#EAD098]/75 via-[#EAD098]/45 to-transparent"
            />
            {wedding.schedule.map((step, index) => {
              const hasGps = hasStepCoordinates(step);
              return (
                <li
                  key={`${step.time}-${step.title}-${index}`}
                  className="relative grid grid-cols-[18px_1fr] items-start gap-x-4"
                >
                  <span
                    aria-hidden="true"
                    className="relative z-10 mt-3 text-[11px] leading-none text-[#F2D9A2] drop-shadow-[0_0_8px_rgba(242,217,162,0.7)]"
                  >
                    ◆
                  </span>

                  <div className="min-w-0">
                    <p className="font-serif text-[32px] font-normal leading-none tracking-[0.02em] text-[#ECD29A] sm:text-[36px]">
                      {formatEditorialTime(step.time)}
                    </p>

                    <h3 className="mt-2 font-serif text-[21px] font-medium leading-snug text-white sm:text-[23px]">
                      {step.title}
                    </h3>

                    {(step.location || step.description) && (
                      <p className="mt-1 font-serif text-[16px] italic leading-relaxed text-white/85">
                        {step.description
                          ? `${step.description}${step.location ? ` · ${step.location}` : ''}`
                          : step.location}
                      </p>
                    )}

                    {step.landmark && (
                      <p className="mt-0.5 font-serif text-sm italic text-[#F4DFC0]/80">
                        Repère : {step.landmark}
                      </p>
                    )}

                    {hasGps && (
                      <button
                        type="button"
                        onClick={() => openStepLocation(step)}
                        className="mt-3 inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#F5E0C2]/45 bg-white/[0.06] px-4 py-1.5 text-xs font-medium text-white/95 backdrop-blur-sm transition hover:bg-white/15"
                      >
                        <Navigation className="h-3.5 w-3.5 text-[#ECD29A]" aria-hidden="true" />
                        <span>{wedding.texts.schedule.openStepMap}</span>
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        
          <ProgrammeCalendarButtons
            googleCalendarUrl={googleCalendarUrl}
            icsLabel={wedding.texts.dateTime.addToCalendarIcs}
            googleLabel={wedding.texts.dateTime.addToGoogleCalendar}
            variant="editorial"
          />
        </Reveal>

        {selectedTarget !== null && (
          <LocationModal
            open={selectedTarget !== null}
            onClose={() => setSelectedTarget(null)}
            venueOverride={selectedTarget}
          />
        )}
      </section>
    );
  }

  return (
    <section id="programme" className="px-4 py-14">
      <Reveal className="mx-auto max-w-md">
        <div className="text-center">
          {isIvory ? (
            <>
              <ArchTransitionOrnament className="mb-3" />
              <h2 className="font-script text-4xl font-normal text-ink/85 sm:text-5xl">
                {wedding.texts.schedule.sectionTitle}
              </h2>
              <div className="mx-auto my-3 h-px w-16 bg-gold/45" aria-hidden="true" />
              <p className="mb-9 text-sm text-ink-muted">
                {wedding.texts.schedule.sectionSubtitle}
              </p>
            </>
          ) : (
            <>
              <h2 className="font-serif text-3xl font-semibold text-accent">
                {wedding.texts.schedule.sectionTitle}
              </h2>
              <GoldDivider className="my-3" />
              <p className="mb-8 text-sm text-ink-muted">
                {wedding.texts.schedule.sectionSubtitle}
              </p>
            </>
          )}
        </div>

        {isIvory ? (
          /* Chronologie centrale minimaliste Ivoire & Or (heure | fleur centrale | étape) */
          <ol className="relative mx-auto max-w-sm py-2">
            {/* Ligne verticale centrale */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-4 left-1/2 top-4 w-px -translate-x-1/2 bg-gold/45"
            />

            {wedding.schedule.map((step, index) => {
              const hasGps = hasStepCoordinates(step);
              return (
                <li
                  key={`${step.time}-${step.title}-${index}`}
                  className="relative mb-9 grid grid-cols-[1fr_auto_1fr] items-start gap-4 last:mb-0"
                >
                  {/* Colonne gauche : heure alignée à droite */}
                  <div className="pt-0.5 text-right">
                    <span className="font-serif text-xl font-medium tracking-wider tabular-nums text-ink/85 sm:text-2xl">
                      {formatTimeDisplay(step.time)}
                    </span>
                  </div>

                  {/* Nœud floral central */}
                  <div className="relative z-10 flex items-center justify-center pt-0.5">
                    <FloralTimelineNode />
                  </div>

                  {/* Colonne droite : intitulé, lieu et bouton carte GPS si distinct */}
                  <div className="pt-0.5 text-left">
                    <h3 className="font-serif text-lg font-semibold leading-snug text-accent sm:text-xl">
                      {step.title}
                    </h3>

                    {step.location && (
                      <p className="mt-1 text-xs font-medium text-gold-dark">
                        {step.location}
                      </p>
                    )}

                    {step.landmark && (
                      <p className="mt-0.5 text-xs text-ink-muted">
                        Repère : {step.landmark}
                      </p>
                    )}

                    {step.description && (
                      <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                        {step.description}
                      </p>
                    )}

                    {hasGps && (
                      <button
                        type="button"
                        onClick={() => openStepLocation(step)}
                        className="mt-2.5 inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-gold/55 bg-surface px-3.5 py-1.5 text-xs font-medium text-accent transition hover:border-gold hover:bg-surface-alt"
                      >
                        <Navigation className="h-3.5 w-3.5 text-gold-dark" aria-hidden="true" />
                        <span>Itinéraire</span>
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        ) : (
          /* Chronologie classique en cartes pour Vert profond / Bordeaux */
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
        )}
      
        <ProgrammeCalendarButtons
          googleCalendarUrl={googleCalendarUrl}
          icsLabel={wedding.texts.dateTime.addToCalendarIcs}
          googleLabel={wedding.texts.dateTime.addToGoogleCalendar}
          variant="light"
        />
      </Reveal>

      {selectedTarget !== null && (
        <LocationModal
          open={selectedTarget !== null}
          onClose={() => setSelectedTarget(null)}
          venueOverride={selectedTarget}
        />
      )}
    </section>
  );
}

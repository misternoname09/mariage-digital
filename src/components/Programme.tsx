'use client';

import React, { useMemo, useState } from 'react';
import { Calendar, CalendarPlus, MapPin, Navigation } from 'lucide-react';
import type { ScheduleStep } from '@/config/wedding';
import { buildGoogleCalendarUrl } from '@/lib/calendar';
import {
  formatWeddingDate,
  formatTimeDisplay,
  isEditorialDuskTheme,
  parseTimeParts,
  parseCoordinate,
} from '@/lib/wedding-helpers';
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

  return (
    <section
      id="programme"
      className={
        isEditorialDusk
          ? 'px-5 pb-10 pt-14 text-white sm:px-8 lg:px-0 lg:pt-8'
          : 'bg-surface-alt/45 px-4 py-14'
      }
    >
      <Reveal className="mx-auto max-w-[520px] lg:mx-0">
        <header className="mb-8 text-center">
          <p
            className={
              isEditorialDusk
                ? 'font-serif text-[11px] font-semibold uppercase tracking-[0.3em] text-[#E5CB90]/85'
                : 'font-serif text-[11px] font-semibold uppercase tracking-[0.3em] text-gold-dark'
            }
          >
            Le grand jour
          </p>
          <h2
            className={
              isEditorialDusk
                ? 'mt-2 font-script text-[52px] font-normal leading-tight text-[#FAF0DF] sm:text-[60px]'
                : 'mt-2 font-script text-[50px] font-normal leading-tight text-accent sm:text-[58px]'
            }
          >
            Programme
          </h2>
          <p
            className={
              isEditorialDusk
                ? 'mx-auto mt-1 max-w-xs font-serif text-sm text-white/75'
                : 'mx-auto mt-1 max-w-xs text-sm text-ink-muted'
            }
          >
            {wedding.texts.schedule.sectionSubtitle}
          </p>
        </header>

        <ol className="space-y-4">
          {wedding.schedule.map((step, index) => {
            const hasGps = hasStepCoordinates(step);
            const isClockTime = Boolean(parseTimeParts(step.time));
            const stepDate = step.date
              ? { ...wedding, event: { ...wedding.event, date: step.date } }
              : wedding;
            const formattedDate = formatWeddingDate(stepDate);
            const timeLabel = step.time.trim()
              ? isClockTime
                ? `À partir de ${formatTimeDisplay(step.time)}`
                : step.time
              : '';

            return (
              <li
                key={`${step.time}-${step.title}-${index}`}
                className="flex items-stretch gap-4 rounded-[26px] border border-gold/25 bg-surface p-3.5 shadow-[0_14px_36px_-18px_rgba(59,20,30,0.28)] sm:gap-5 sm:p-4"
              >
                <div className="flex w-[82px] shrink-0 flex-col items-center justify-center rounded-[18px] bg-accent px-2 py-3 text-center text-ivory sm:w-[94px]">
                  <span className="text-[9px] font-medium uppercase tracking-[0.2em] text-ivory/75 sm:text-[10px]">
                    {formattedDate.isValid ? formattedDate.weekday : 'Le jour'}
                  </span>
                  <span className="my-1 font-serif text-[32px] font-semibold leading-none tabular-nums sm:text-[36px]">
                    {formattedDate.isValid ? formattedDate.dayNumber : '—'}
                  </span>
                  <span className="text-[9px] font-medium uppercase tracking-[0.2em] text-ivory/75 sm:text-[10px]">
                    {formattedDate.isValid ? formattedDate.monthName : 'À venir'}
                  </span>
                </div>

                <div className="flex min-w-0 flex-1 flex-col items-start justify-center py-1">
                  <h3 className="font-serif text-[22px] font-semibold leading-tight text-accent sm:text-[25px]">
                    {step.title}
                  </h3>

                  {step.description && (
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                      {step.description}
                    </p>
                  )}

                  {step.location && (
                    <p className="mt-1.5 inline-flex items-start gap-1.5 text-xs leading-relaxed text-ink-muted">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
                      <span>{step.location}</span>
                    </p>
                  )}

                  {step.landmark && (
                    <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                      Repère : {step.landmark}
                    </p>
                  )}

                  {timeLabel && (
                    <span className="mt-3 inline-flex min-h-[34px] items-center rounded-full border border-accent/25 px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.15em] text-accent sm:text-[11px]">
                      {timeLabel}
                    </span>
                  )}

                  {hasGps && (
                    <button
                      type="button"
                      onClick={() => openStepLocation(step)}
                      className="mt-2 inline-flex min-h-[40px] items-center gap-2 rounded-full border border-gold/45 px-3.5 py-1.5 text-xs font-semibold text-accent transition hover:bg-accent-soft focus:outline-none focus:ring-2 focus:ring-gold"
                    >
                      <Navigation className="h-3.5 w-3.5 text-gold-dark" aria-hidden="true" />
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
          variant={isEditorialDusk ? 'editorial' : 'light'}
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

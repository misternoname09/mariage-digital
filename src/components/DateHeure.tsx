import React from 'react';
import { Calendar, CalendarPlus, Clock, Globe } from 'lucide-react';
import { wedding as defaultWedding, type WeddingConfig } from '@/config/wedding';
import { buildGoogleCalendarUrl } from '@/lib/calendar';
import { formatTimeDisplay, formatWeddingDate } from '@/lib/wedding-helpers';
import { GoldDivider } from '@/components/Ornaments';
import { Reveal } from '@/components/Reveal';

export function DateHeure({ config = defaultWedding }: { config?: WeddingConfig }) {
  const wedding = config;
  const formattedDate = formatWeddingDate(wedding);
  const welcomeTime = formatTimeDisplay(wedding.event.welcomeTime);
  const startTime = formatTimeDisplay(wedding.event.startTime);
  const googleCalendarUrl = buildGoogleCalendarUrl(wedding);

  return (
    <section id="date-heure" className="px-4 py-14">
      <Reveal className="mx-auto max-w-md text-center">
        <h2 className="font-serif text-3xl font-semibold text-accent">
          {wedding.texts.dateTime.sectionTitle}
        </h2>
        <GoldDivider className="my-3" />

        <div className="mt-6 rounded-2xl border border-gold/50 bg-surface p-6 shadow-card">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-accent-soft text-accent">
            <Calendar className="h-5 w-5 text-accent" aria-hidden="true" />
          </div>

          {formattedDate.isValid ? (
            <>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold-dark">
                {formattedDate.weekday}
              </p>
              <p className="mt-1 font-serif text-3xl font-semibold text-accent">
                {formattedDate.dayAndMonthYear}
              </p>
            </>
          ) : (
            <p className="mt-1 font-serif text-2xl font-semibold text-accent">
              {wedding.event.date}
            </p>
          )}

          <div className="mt-5 grid grid-cols-2 gap-3 text-left">
            <div className="rounded-xl border border-gold/30 bg-ivory p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
                <Clock className="h-3.5 w-3.5 text-gold-dark" aria-hidden="true" />
                <span>{wedding.texts.dateTime.welcomeLabel}</span>
              </div>
              <p className="mt-1 font-serif text-xl font-semibold text-accent">
                {welcomeTime}
              </p>
            </div>

            <div className="rounded-xl border border-gold/30 bg-ivory p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
                <Clock className="h-3.5 w-3.5 text-gold-dark" aria-hidden="true" />
                <span>{wedding.texts.dateTime.startLabel}</span>
              </div>
              <p className="mt-1 font-serif text-xl font-semibold text-accent">
                {startTime}
              </p>
            </div>
          </div>

          <p className="mt-4 inline-flex items-center gap-1.5 text-xs text-ink-muted">
            <Globe className="h-3.5 w-3.5 text-gold-dark" aria-hidden="true" />
            <span>
              {wedding.texts.dateTime.timezoneLabel} : {wedding.event.timezone}
            </span>
          </p>

          <div className="mt-6 flex flex-col gap-3">
            <a
              href="/calendrier.ics"
              download="faire-part-mariage.ics"
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-semibold text-ivory transition hover:bg-accent-dark focus:outline-none focus:ring-2 focus:ring-gold focus:ring-offset-2 focus:ring-offset-surface"
            >
              <CalendarPlus className="h-4 w-4 text-gold-light" aria-hidden="true" />
              <span>{wedding.texts.dateTime.addToCalendarIcs}</span>
            </a>

            <a
              href={googleCalendarUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-gold bg-ivory px-5 py-3 text-sm font-semibold text-accent transition hover:bg-surface-alt focus:outline-none focus:ring-2 focus:ring-gold focus:ring-offset-2 focus:ring-offset-surface"
            >
              <Calendar className="h-4 w-4 text-gold-dark" aria-hidden="true" />
              <span>{wedding.texts.dateTime.addToGoogleCalendar}</span>
            </a>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

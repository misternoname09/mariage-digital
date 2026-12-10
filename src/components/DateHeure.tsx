import React from 'react';
import { Calendar, CalendarPlus, Clock, Globe } from 'lucide-react';
import { wedding as defaultWedding, type WeddingConfig } from '@/config/wedding';
import { buildGoogleCalendarUrl } from '@/lib/calendar';
import {
  formatTimeDisplay,
  formatWeddingDate,
  isEditorialDuskTheme,
  isIvoryRoyalTheme,
} from '@/lib/wedding-helpers';
import { GoldDivider, HeartGoldDivider } from '@/components/Ornaments';
import { Reveal } from '@/components/Reveal';
import { ScratchDateCard } from '@/components/ScratchDateCard';

export function DateHeure({ config = defaultWedding }: { config?: WeddingConfig }) {
  const wedding = config;
  const formattedDate = formatWeddingDate(wedding);
  const welcomeTime = formatTimeDisplay(wedding.event.welcomeTime);
  const startTime = formatTimeDisplay(wedding.event.startTime);
  const googleCalendarUrl = buildGoogleCalendarUrl(wedding);
  const isEditorialDusk = isEditorialDuskTheme(wedding);
  const isIvory = isIvoryRoyalTheme(wedding);
  const showScratch = wedding.experience.scratchDateEnabled && formattedDate.isValid;

  if (isEditorialDusk) {
    return (
      <section id="date-heure" className="px-5 py-12 sm:px-6 sm:py-16">
        <Reveal className="mx-auto max-w-[420px] text-center">
          <div className="relative rounded-[28px] border border-[#C8A679]/35 bg-[#FFFDF8]/60 px-5 py-8 shadow-[0_18px_46px_-26px_rgba(92,48,38,0.18)] backdrop-blur-sm sm:px-7">
            <h2 className="font-script text-[44px] font-normal leading-none text-[#331F18] sm:text-[50px]">
              {showScratch
                ? wedding.texts.scratchDate.title
                : wedding.texts.dateTime.sectionTitle}
            </h2>

            <div className="mt-4">
              {showScratch ? (
                <ScratchDateCard wedding={wedding} />
              ) : (
                <>
                  {formattedDate.isValid ? (
                    <>
                      <p className="font-serif text-xs font-medium uppercase tracking-[0.24em] text-[#8E6D45]">
                        {formattedDate.weekday}
                      </p>
                      <p className="mt-1 font-serif text-3xl font-medium text-[#3A221A]">
                        {formattedDate.dayAndMonthYear}
                      </p>
                    </>
                  ) : (
                    <p className="mt-1 font-serif text-2xl font-medium text-[#3A221A]">
                      {wedding.event.date}
                    </p>
                  )}
                </>
              )}
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 text-center">
              <div className="rounded-2xl border border-[#CFAF82]/35 bg-[#FFFDF8]/75 px-3 py-3.5">
                <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#84695C]">
                  {wedding.texts.dateTime.welcomeLabel}
                </p>
                <p className="mt-1 font-serif text-2xl font-medium text-[#4A2029]">
                  {welcomeTime}
                </p>
              </div>
              <div className="rounded-2xl border border-[#CFAF82]/35 bg-[#FFFDF8]/75 px-3 py-3.5">
                <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#84695C]">
                  {wedding.texts.dateTime.startLabel}
                </p>
                <p className="mt-1 font-serif text-2xl font-medium text-[#4A2029]">
                  {startTime}
                </p>
              </div>
            </div>

            <p className="mt-4 inline-flex items-center gap-1.5 text-xs text-[#7D6357]">
              <Globe className="h-3.5 w-3.5 text-[#9A7840]" aria-hidden="true" />
              <span>
                {wedding.texts.dateTime.timezoneLabel} : {wedding.event.timezone}
              </span>
            </p>

            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
              <a
                href="/calendrier.ics"
                download="faire-part-mariage.ics"
                className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-full bg-[#6E2233] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#FCF6EC] shadow-[0_10px_24px_-12px_rgba(78,20,34,0.5)] transition hover:bg-[#521624] focus:outline-none focus:ring-2 focus:ring-[#D6B370]"
              >
                <CalendarPlus className="h-4 w-4 text-[#EAD098]" aria-hidden="true" />
                <span>{wedding.texts.dateTime.addToCalendarIcs}</span>
              </a>
              <a
                href={googleCalendarUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-[#B99564]/65 bg-[#FFFDF8]/80 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#5B2230] transition hover:bg-[#FFFDF8] focus:outline-none focus:ring-2 focus:ring-[#D6B370]"
              >
                <Calendar className="h-4 w-4 text-[#9A7840]" aria-hidden="true" />
                <span>{wedding.texts.dateTime.addToGoogleCalendar}</span>
              </a>
            </div>
          </div>
        </Reveal>
      </section>
    );
  }

  return (
    <section id="date-heure" className="px-4 py-14">
      <Reveal className="mx-auto max-w-md text-center">
        <div
          className={`relative rounded-2xl border bg-surface p-6 shadow-card sm:p-7 ${
            isIvory ? 'border-gold/40' : 'border-gold/50'
          }`}
        >
          {isIvory && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-2.5 rounded-xl border border-gold/25"
            />
          )}

          <div className="relative z-10">
            {isIvory ? (
              <>
                <HeartGoldDivider className="mb-3" />
                <h2 className="font-script text-4xl font-normal text-ink/85 sm:text-5xl">
                  {showScratch
                    ? wedding.texts.scratchDate.title
                    : wedding.texts.dateTime.sectionTitle}
                </h2>
              </>
            ) : (
              <>
                <h2 className="font-serif text-3xl font-semibold text-accent">
                  {wedding.texts.dateTime.sectionTitle}
                </h2>
                <GoldDivider className="my-3" />
              </>
            )}

            <div className="mt-4">
              {showScratch ? (
                <ScratchDateCard wedding={wedding} />
              ) : (
                <>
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
                </>
              )}
            </div>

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
        </div>
      </Reveal>
    </section>
  );
}

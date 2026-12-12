'use client';

import React, { useMemo, useState } from 'react';
import { Calendar, CalendarPlus, Check, Copy, Share2 } from 'lucide-react';
import { buildGoogleCalendarUrl } from '@/lib/calendar';
import { buildWhatsAppAnnouncement, buildWhatsAppShareUrl } from '@/lib/share';
import {
  formatDayAndMonthFrench,
  formatScriptName,
  getCoupleDisplayNames,
  getCoupleMonogramParts,
  isEditorialDuskTheme,
  isIvoryRoyalTheme,
  isTodoValue,
} from '@/lib/wedding-helpers';
import {
  BotanicalCrest,
  ConstellationMonogram,
  FloatingSkyLanterns,
  HeartGoldDivider,
} from '@/components/Ornaments';
import { useWeddingConfig } from '@/components/WeddingConfigContext';

type CalendarButtonsVariant = 'editorial' | 'ivory' | 'default';

const CALENDAR_STYLES: Record<
  CalendarButtonsVariant,
  {
    wrapper: string;
    ics: string;
    icsIcon: string;
    google: string;
    googleIcon: string;
  }
> = {
  editorial: {
    wrapper: 'mx-auto mt-8 flex max-w-xl flex-col items-center justify-center gap-3 sm:flex-row',
    ics: 'inline-flex min-h-[46px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#E5CB90] px-6 py-2.5 font-serif text-[14px] font-medium tracking-wide text-[#280B12] shadow-[0_10px_28px_-10px_rgba(233,205,146,0.35)] transition hover:bg-[#F2DCAB] focus:outline-none focus:ring-2 focus:ring-[#E5CB90] sm:w-auto',
    icsIcon: 'h-4 w-4 shrink-0 text-[#280B12]',
    google: 'inline-flex min-h-[46px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-full border border-[#E5CB90]/45 bg-[#2A0B14]/75 px-6 py-2.5 font-serif text-[14px] tracking-wide text-[#FAF0DF] backdrop-blur-sm transition hover:border-[#E5CB90] hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-[#E5CB90] sm:w-auto',
    googleIcon: 'h-4 w-4 shrink-0 text-[#E5CB90]',
  },
  ivory: {
    wrapper: 'mt-4 flex flex-col gap-3',
    ics: 'inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-gold/60 bg-surface px-5 py-3 text-sm font-semibold text-accent transition hover:bg-ivory focus:outline-none focus:ring-2 focus:ring-gold',
    icsIcon: 'h-4 w-4 shrink-0 text-gold-dark',
    google: 'inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-gold bg-ivory px-5 py-3 text-sm font-semibold text-accent transition hover:bg-surface-alt focus:outline-none focus:ring-2 focus:ring-gold',
    googleIcon: 'h-4 w-4 shrink-0 text-gold-dark',
  },
  default: {
    wrapper: 'mt-4 flex flex-col gap-3',
    ics: 'inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-gold/55 bg-accent-dark/50 px-5 py-3 text-sm font-semibold text-ivory transition hover:bg-accent-dark focus:outline-none focus:ring-2 focus:ring-gold-light',
    icsIcon: 'h-4 w-4 shrink-0 text-gold-light',
    google: 'inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-gold/55 bg-accent-dark/50 px-5 py-3 text-sm font-semibold text-ivory transition hover:bg-accent-dark focus:outline-none focus:ring-2 focus:ring-gold-light',
    googleIcon: 'h-4 w-4 shrink-0 text-gold-light',
  },
};

function CalendarButtons({
  googleCalendarUrl,
  icsLabel,
  googleLabel,
  variant,
}: {
  googleCalendarUrl: string;
  icsLabel: string;
  googleLabel: string;
  variant: CalendarButtonsVariant;
}) {
  const styles = CALENDAR_STYLES[variant];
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

export function Footer() {
  const wedding = useWeddingConfig();
  const isEditorialDusk = isEditorialDuskTheme(wedding);
  const isIvory = isIvoryRoyalTheme(wedding);
  const [copied, setCopied] = useState(false);

  const announcementText = useMemo(() => buildWhatsAppAnnouncement(wedding), [wedding]);
  const shareUrl = useMemo(() => buildWhatsAppShareUrl(wedding), [wedding]);
  const googleCalendarUrl = useMemo(() => buildGoogleCalendarUrl(wedding), [wedding]);

  const handleCopyAnnouncement = async () => {
    try {
      await navigator.clipboard.writeText(announcementText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  if (isEditorialDusk) {
    const dayAndMonth = formatDayAndMonthFrench(wedding);
    const hasValidDate = !isTodoValue(wedding.event.date);
    const monogramParts = getCoupleMonogramParts(wedding);
    const coupleLine = `${formatScriptName(wedding.couple.partner1)} & ${formatScriptName(
      wedding.couple.partner2
    )}`;
    const venueSummary = !isTodoValue(wedding.venue.name)
      ? `${wedding.venue.name}${!isTodoValue(wedding.venue.city) ? `, ${wedding.venue.city}` : ''}`
      : '';

    return (
      <footer className="relative overflow-hidden px-5 pb-24 pt-16 text-center text-[#FAF0DF] sm:px-6 sm:pt-24">
        {/* Lanternes célestes ambrées flottantes (Image 9 du modèle) */}
        <FloatingSkyLanterns />

        <div className="relative z-10 mx-auto max-w-[680px]">
          {/* Verset coranique Sourate Ar-Rûm (30), verset 21 */}
          <blockquote className="mx-auto max-w-md">
            <p className="font-serif text-[17px] italic leading-[1.75] text-[#F5E6D2]/90 sm:text-[18.5px]">
              « Et parmi Ses signes, Il a créé de vous, pour vous, des épouses pour que vous
              viviez en tranquillité avec elles, et Il a mis entre vous de l’affection et de la
              bonté. »
            </p>
            <cite className="mt-4 flex items-center justify-center gap-3 not-italic text-[11px] tracking-[0.14em] text-[#C8AE8A]/85">
              <span className="h-px w-8 bg-[#C8AE8A]/45" aria-hidden="true" />
              <span>Sourate Ar-Rûm (30), verset 21</span>
              <span className="h-px w-8 bg-[#C8AE8A]/45" aria-hidden="true" />
            </cite>
          </blockquote>

          {/* Constellation calligraphique scintillante d'initiales (ex. A & B) */}
          <ConstellationMonogram
            initial1={monogramParts.first}
            initial2={monogramParts.second}
            className="mt-16 sm:mt-20"
          />

          {/* Mention dynamique des mariés & grand rendez-vous calligraphié doré */}
          <div className="relative mt-4">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-32 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(233,205,146,0.16)_0%,transparent_70%)] blur-2xl"
            />
            <p className="font-serif text-[17px] italic text-[#EAD9C2]/90 sm:text-[19px]">
              {coupleLine}
              {venueSummary ? ` · ${venueSummary}` : ''}
            </p>

            <p className="mt-5 font-script text-[56px] font-normal leading-[1.06] text-[#EED398] drop-shadow-[0_6px_32px_rgba(233,205,146,0.34)] sm:text-[78px]">
              {hasValidDate ? `Rendez-vous le ${dayAndMonth}` : 'Rendez-vous très bientôt'}
            </p>

            <p className="mt-4 font-serif text-[15px] italic text-[#DEC8AC]/80 sm:text-[16px]">
              Merci de faire partie de notre histoire.
            </p>
          </div>

          {/* Ajout au calendrier (.ics & Google Agenda) */}
          <CalendarButtons
            googleCalendarUrl={googleCalendarUrl}
            icsLabel={wedding.texts.dateTime.addToCalendarIcs}
            googleLabel={wedding.texts.dateTime.addToGoogleCalendar}
            variant="editorial"
          />

          {/* Partage WhatsApp & copie d'annonce (style ovale fin sur velours étoilé) */}
          <div className="mx-auto mt-4 flex max-w-xl flex-col items-center justify-center gap-3 sm:flex-row">
            <a
              href={shareUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="whatsapp-share-button"
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-full border border-[#E5CB90]/55 bg-[#2A0B14]/75 px-7 py-3 font-serif text-[15px] tracking-wide text-[#FAF0DF] shadow-[0_10px_28px_-10px_rgba(233,205,146,0.3)] backdrop-blur-sm transition hover:border-[#E5CB90] hover:bg-[#E5CB90] hover:text-[#280B12] focus:outline-none focus:ring-2 focus:ring-[#E5CB90] sm:w-auto"
            >
              <Share2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{wedding.texts.footer.shareWhatsAppButton}</span>
            </a>

            <button
              type="button"
              onClick={handleCopyAnnouncement}
              className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-full border border-[#E5CB90]/35 bg-white/[0.04] px-6 py-2.5 font-serif text-[14px] text-[#EEDEC8] transition hover:bg-white/10 sm:w-auto"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 shrink-0 text-[#E5CB90]" aria-hidden="true" />
                  <span>{wedding.texts.footer.announcementCopied}</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 shrink-0 text-[#E5CB90]" aria-hidden="true" />
                  <span>{wedding.texts.footer.copyAnnouncementButton}</span>
                </>
              )}
            </button>
          </div>

          <p className="mt-8 text-[11px] uppercase tracking-[0.22em] text-[#C8AE8A]/55">
            {wedding.texts.footer.madeWithLove}
          </p>
        </div>
      </footer>
    );
  }

  if (isIvory) {
    return (
      <footer className="border-t border-gold/35 bg-surface-alt/80 px-4 pb-20 pt-12 text-center text-ink">
        <div className="mx-auto max-w-md">
          <HeartGoldDivider className="mb-4" />

          <h2 className="font-script text-4xl font-normal text-ink/85 sm:text-5xl">
            {wedding.texts.footer.shareTitle}
          </h2>
          <p className="mt-1.5 text-sm text-ink-muted">
            {wedding.texts.footer.shareSubtitle}
          </p>

          <div className="mt-6 flex flex-col gap-3">
            <a
              href={shareUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="whatsapp-share-button"
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-ivory shadow-card transition hover:bg-accent-dark focus:outline-none focus:ring-2 focus:ring-gold"
            >
              <Share2 className="h-4 w-4 text-gold-light" aria-hidden="true" />
              <span>{wedding.texts.footer.shareWhatsAppButton}</span>
            </a>

            <button
              type="button"
              onClick={handleCopyAnnouncement}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-gold/60 bg-surface px-5 py-2.5 text-sm font-medium text-accent transition hover:bg-ivory"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-gold-dark" aria-hidden="true" />
                  <span>{wedding.texts.footer.announcementCopied}</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 text-gold-dark" aria-hidden="true" />
                  <span>{wedding.texts.footer.copyAnnouncementButton}</span>
                </>
              )}
            </button>
          </div>
          <CalendarButtons
            googleCalendarUrl={googleCalendarUrl}
            icsLabel={wedding.texts.dateTime.addToCalendarIcs}
            googleLabel={wedding.texts.dateTime.addToGoogleCalendar}
            variant="ivory"
          />

          <div className="mx-auto my-8 h-px w-24 bg-gold/45" aria-hidden="true" />

          <p className="font-serif text-2xl font-medium tracking-wide text-accent">
            {getCoupleDisplayNames(wedding)}
          </p>
          <p className="mt-1 text-xs uppercase tracking-[0.22em] text-ink-muted">
            {wedding.texts.footer.madeWithLove}
          </p>
        </div>
      </footer>
    );
  }

  return (
    <footer className="border-t border-gold/40 bg-accent px-4 pb-20 pt-12 text-center text-ivory">
      <div className="mx-auto max-w-md">
        <BotanicalCrest className="mx-auto mb-3 text-gold-light" />

        <h2 className="font-serif text-3xl font-semibold text-white">
          {wedding.texts.footer.shareTitle}
        </h2>
        <p className="mt-1.5 text-sm text-ivory/80">
          {wedding.texts.footer.shareSubtitle}
        </p>

        <div className="mt-6 flex flex-col gap-3">
          <a
            href={shareUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="whatsapp-share-button"
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-gold px-6 py-3 text-sm font-semibold text-accent-dark shadow-gold transition hover:bg-gold-light focus:outline-none focus:ring-2 focus:ring-gold-light"
          >
            <Share2 className="h-4 w-4" aria-hidden="true" />
            <span>{wedding.texts.footer.shareWhatsAppButton}</span>
          </a>

          <button
            type="button"
            onClick={handleCopyAnnouncement}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-gold/55 bg-accent-dark/50 px-5 py-2.5 text-sm font-medium text-ivory transition hover:bg-accent-dark"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-gold-light" aria-hidden="true" />
                <span>{wedding.texts.footer.announcementCopied}</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 text-gold-light" aria-hidden="true" />
                <span>{wedding.texts.footer.copyAnnouncementButton}</span>
              </>
            )}
          </button>
        </div>
        <CalendarButtons
          googleCalendarUrl={googleCalendarUrl}
          icsLabel={wedding.texts.dateTime.addToCalendarIcs}
          googleLabel={wedding.texts.dateTime.addToGoogleCalendar}
          variant="default"
        />

        <div className="mx-auto my-8 h-px w-24 bg-gold/45" aria-hidden="true" />

        <p className="font-serif text-2xl font-semibold tracking-wide text-gold-light">
          {getCoupleDisplayNames(wedding)}
        </p>
        <p className="mt-1 text-xs uppercase tracking-[0.2em] text-ivory/75">
          {wedding.texts.footer.madeWithLove}
        </p>
      </div>
    </footer>
  );
}

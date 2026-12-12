'use client';

import React, { useEffect, useRef, useState } from 'react';
import { CalendarPlus, Check, CheckCircle2, Heart, Loader2, Users } from 'lucide-react';
import { type PersonalizedGuest } from '@/config/wedding';
import { isEditorialDuskTheme, isIvoryRoyalTheme } from '@/lib/wedding-helpers';
import {
  EditorialOpenEnvelopeIcon,
  GoldDivider,
  HeartGoldDivider,
} from '@/components/Ornaments';
import { Reveal } from '@/components/Reveal';
import { useWeddingConfig } from '@/components/WeddingConfigContext';

interface RsvpProps {
  inviteCode?: string;
  guest?: PersonalizedGuest | null;
}

interface SubmitSuccess {
  attending: boolean;
  fullName: string;
  guestsCount: number;
  mode?: string;
}

export function Rsvp({ inviteCode, guest }: RsvpProps) {
  const wedding = useWeddingConfig();
  const isEditorialDusk = isEditorialDuskTheme(wedding);
  const isIvory = isIvoryRoyalTheme(wedding);
  const maxGuests = guest?.maxGuests ?? wedding.rsvp.maxGuests;

  const [fullName, setFullName] = useState(guest?.displayName ?? '');
  const [attending, setAttending] = useState<boolean>(true);
  const [guestsCount, setGuestsCount] = useState<number>(1);
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // champ piège anti-spam (honeypot)

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<SubmitSuccess | null>(null);
  const [hydrated, setHydrated] = useState(false);

  const nameRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);

  // Préserve ce que l'invité a pu taper avant l'hydratation React (réseau lent) :
  // sans cela, React réinitialiserait les champs contrôlés à leur valeur initiale.
  useEffect(() => {
    const domName = nameRef.current?.value ?? '';
    const domPhone = phoneRef.current?.value ?? '';
    const domMessage = messageRef.current?.value ?? '';
    if (domName) setFullName(domName);
    if (domPhone) setPhone(domPhone);
    if (domMessage) setMessage(domMessage);
    setHydrated(true);
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);

    const trimmedName = fullName.trim();
    if (trimmedName.length < 2) {
      setErrorMessage('Merci d’indiquer votre nom et prénom (2 caractères minimum).');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/rsvp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: trimmedName,
          attending,
          guestsCount: attending ? guestsCount : 0,
          phone: phone.trim(),
          message: message.trim(),
          inviteCode: inviteCode ?? '',
          website,
        }),
      });

      const payload = (await response.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
        mode?: string;
      } | null;

      if (!response.ok || !payload?.ok) {
        setErrorMessage(payload?.error ?? wedding.texts.rsvp.genericError);
        return;
      }

      setSubmitted({
        attending,
        fullName: trimmedName,
        guestsCount: attending ? guestsCount : 0,
        mode: payload.mode,
      });
    } catch {
      setErrorMessage(wedding.texts.rsvp.genericError);
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setSubmitted(null);
    setErrorMessage(null);
    setFullName('');
    setAttending(true);
    setGuestsCount(1);
    setPhone('');
    setMessage('');
    setWebsite('');
  };

  if (isEditorialDusk) {
    return (
      <section
        id="rsvp"
        className="relative scroll-mt-6 overflow-hidden px-4 py-16 text-[#FAF0DF] sm:px-6 sm:py-24"
      >
        {/* Doux halo stellaire en arrière-plan de la section */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(148,44,72,0.34)_0%,rgba(214,175,102,0.08)_44%,transparent_72%)] blur-2xl"
        />

        <Reveal className="relative z-10 mx-auto max-w-[560px]">
          {/* Écrin velours nuit & or 24 carats encadrant toute la section */}
          <div className="relative overflow-hidden rounded-[32px] border border-[#DFBE7B]/45 bg-[linear-gradient(180deg,rgba(60,13,27,0.88)_0%,rgba(36,7,16,0.94)_58%,rgba(26,4,11,0.96)_100%)] px-5 pb-9 pt-10 shadow-[0_34px_90px_-24px_rgba(6,1,3,0.85),inset_0_1px_0_rgba(255,236,192,0.22)] backdrop-blur-md sm:px-10 sm:pb-11 sm:pt-12">
            {/* Double filet doré intérieur */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-2.5 rounded-[24px] border border-[#DFBE7B]/22"
            />

            {/* 4 arabesques dorées dans les angles */}
            <svg
              aria-hidden="true"
              viewBox="0 0 48 48"
              fill="none"
              className="pointer-events-none absolute left-4 top-4 h-9 w-9 text-[#DFBE7B]/65"
            >
              <path d="M4 42V15C4 8.9 8.9 4 15 4H42" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
              <circle cx="10.5" cy="10.5" r="1.6" fill="currentColor" />
            </svg>
            <svg
              aria-hidden="true"
              viewBox="0 0 48 48"
              fill="none"
              className="pointer-events-none absolute right-4 top-4 h-9 w-9 -scale-x-100 text-[#DFBE7B]/65"
            >
              <path d="M4 42V15C4 8.9 8.9 4 15 4H42" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
              <circle cx="10.5" cy="10.5" r="1.6" fill="currentColor" />
            </svg>
            <svg
              aria-hidden="true"
              viewBox="0 0 48 48"
              fill="none"
              className="pointer-events-none absolute bottom-4 left-4 h-9 w-9 -scale-y-100 text-[#DFBE7B]/65"
            >
              <path d="M4 42V15C4 8.9 8.9 4 15 4H42" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
              <circle cx="10.5" cy="10.5" r="1.6" fill="currentColor" />
            </svg>
            <svg
              aria-hidden="true"
              viewBox="0 0 48 48"
              fill="none"
              className="pointer-events-none absolute bottom-4 right-4 h-9 w-9 -scale-x-100 -scale-y-100 text-[#DFBE7B]/65"
            >
              <path d="M4 42V15C4 8.9 8.9 4 15 4H42" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
              <circle cx="10.5" cy="10.5" r="1.6" fill="currentColor" />
            </svg>

            <div className="relative z-10 text-center">
              {/* Surtitre noble */}
              <div className="mb-2.5 flex items-center justify-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="h-px w-8 bg-gradient-to-r from-transparent to-[#DFBE7B]/75"
                />
                <span className="font-serif text-[10px] font-semibold uppercase tracking-[0.28em] text-[#E5CB90]">
                  Livre d’or &amp; Bénédictions
                </span>
                <span
                  aria-hidden="true"
                  className="h-px w-8 bg-gradient-to-l from-transparent to-[#DFBE7B]/75"
                />
              </div>

              <h2 className="font-script text-[48px] font-normal leading-tight text-white drop-shadow-[0_4px_20px_rgba(12,2,6,0.45)] sm:text-[60px]">
                Un mot pour les mariés
              </h2>

              {/* Enveloppe ouverte ivoire, lettre dorée & sceau bordeaux */}
              <EditorialOpenEnvelopeIcon className="my-5" />

              <p className="mx-auto max-w-md font-serif text-[17px] italic leading-relaxed text-[#F2E2CC]/90">
                Glissez vos prières, vos bénédictions et un doux message dans l’enveloppe pour
                les mariés.
              </p>
              {wedding.rsvp.deadline && (
                <p className="mt-3 inline-block rounded-full border border-[#DFBE7B]/45 bg-[#FFFDF9]/10 px-3.5 py-1 text-xs font-medium text-[#E5CB90]">
                  {wedding.texts.rsvp.deadlinePrefix} {wedding.rsvp.deadline}
                </p>
              )}

              {/* Séparateur joaillerie */}
              <div className="mt-6 flex items-center justify-center gap-3" aria-hidden="true">
                <span className="h-px w-16 bg-gradient-to-r from-transparent to-[#DFBE7B]/55" />
                <span className="text-[10px] text-[#E5CB90]">✦</span>
                <span className="h-px w-16 bg-gradient-to-l from-transparent to-[#DFBE7B]/55" />
              </div>
            </div>

            <div className="relative z-10 mt-7">
              {submitted ? (
                <div
                  role="status"
                  aria-live="polite"
                  data-testid="rsvp-thank-you"
                  className="rounded-2xl border border-[#E5CB90]/45 bg-[#1B040B]/70 px-6 py-9 text-center shadow-[0_20px_50px_-18px_rgba(8,1,4,0.8)] backdrop-blur-sm"
                >
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#E5CB90]/60 bg-[radial-gradient(circle,rgba(229,203,144,0.22)_0%,transparent_75%)]">
                    <CheckCircle2
                      className="h-8 w-8 text-[#F2D99A]"
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="mt-4 font-script text-[40px] font-normal leading-tight text-white">
                    Merci pour votre doux message
                  </h3>
                  <p className="mt-2 font-serif text-[16.5px] italic leading-relaxed text-[#EEDEC8]/88">
                    Votre mot a bien été scellé dans l’enveloppe pour les mariés.
                  </p>

                  <p className="mt-4 inline-block rounded-full border border-[#D8B982]/45 bg-white/[0.06] px-5 py-1.5 font-serif text-sm text-[#F2D99A]">
                    {submitted.fullName}
                  </p>

                  {submitted.mode === 'demo' && (
                    <p className="mt-3 text-xs text-[#D7BEA8]">
                      {wedding.texts.rsvp.demoModeNotice}
                    </p>
                  )}

                  <div className="mt-5">
                    <button
                      type="button"
                      onClick={handleReset}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#E5CB90]/35 px-5 text-xs font-medium text-[#E5CB90]/90 transition hover:border-[#E5CB90] hover:text-white"
                    >
                      Écrire un autre mot
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  noValidate
                  data-hydrated={hydrated ? 'true' : 'false'}
                  className="space-y-5"
                >
                  {/* Honeypot anti-spam */}
                  <div aria-hidden="true" className="sr-only">
                    <label htmlFor="rsvp-website">Ne pas remplir ce champ</label>
                    <input
                      id="rsvp-website"
                      name="website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                    />
                  </div>

                  {/* Votre prénom & nom */}
                  <div>
                    <label
                      htmlFor="rsvp-full-name"
                      className="mb-2 block text-center font-serif text-[13px] font-semibold uppercase tracking-[0.2em] text-[#EAD5B3]"
                    >
                      Votre prénom &amp; nom <span className="text-[#F0CF86]">*</span>
                    </label>
                    <input
                      ref={nameRef}
                      id="rsvp-full-name"
                      name="fullName"
                      type="text"
                      required
                      minLength={2}
                      maxLength={120}
                      autoComplete="name"
                      placeholder={wedding.texts.rsvp.fullNamePlaceholder}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="min-h-[52px] w-full rounded-2xl border border-[#DFBE7B]/45 bg-[#160309]/75 px-5 py-3 text-center font-serif text-[16.5px] text-[#FAF0DF] shadow-[inset_0_2px_10px_rgba(8,1,4,0.45)] placeholder:text-[#D5BC9F]/45 transition focus:border-[#F2D593] focus:bg-[#1E050D]/90 focus:outline-none focus:ring-2 focus:ring-[#E5CB90]/30"
                    />
                  </div>

                  {/* Votre message pour les mariés avec compteur 0 / 500 */}
                  <div>
                    <label
                      htmlFor="rsvp-message"
                      className="mb-2 block text-center font-serif text-[13px] font-semibold uppercase tracking-[0.2em] text-[#EAD5B3]"
                    >
                      Votre message
                    </label>
                    <div className="relative">
                      <textarea
                        ref={messageRef}
                        id="rsvp-message"
                        name="message"
                        rows={4}
                        maxLength={500}
                        placeholder="Vos prières, bénédictions et vœux de bonheur pour les mariés…"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        className="w-full resize-none rounded-2xl border border-[#DFBE7B]/45 bg-[#160309]/75 px-5 pb-8 pt-4 font-serif text-[16px] leading-relaxed text-[#FAF0DF] shadow-[inset_0_2px_10px_rgba(8,1,4,0.45)] placeholder:text-[#D5BC9F]/45 transition focus:border-[#F2D593] focus:bg-[#1E050D]/90 focus:outline-none focus:ring-2 focus:ring-[#E5CB90]/30"
                      />
                      <span className="pointer-events-none absolute bottom-3 right-4 font-serif text-[11px] tracking-wider text-[#D8BE9B]/65">
                        {message.length} / 500
                      </span>
                    </div>
                  </div>

                  {errorMessage && (
                    <div
                      role="alert"
                      className="rounded-2xl border border-rose-400/50 bg-rose-950/70 px-4 py-3 text-sm text-rose-100"
                    >
                      {errorMessage}
                    </div>
                  )}

                  <div className="flex justify-center pt-2">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="group relative inline-flex min-h-[52px] w-full max-w-[305px] items-center justify-center gap-2 overflow-hidden whitespace-nowrap rounded-full border border-[#F6DFAA]/85 bg-[linear-gradient(135deg,#F5DDA4_0%,#DEC074_48%,#C69C48_100%)] px-6 py-3 font-serif text-[13.5px] font-semibold uppercase tracking-[0.15em] text-[#280710] shadow-[0_14px_34px_-10px_rgba(229,192,115,0.55),inset_0_1px_0_rgba(255,255,255,0.65)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_38px_-10px_rgba(245,216,144,0.65)] focus:outline-none focus:ring-2 focus:ring-[#F5DDA4] disabled:opacity-60 sm:text-[14px]"
                    >
                      <span
                        aria-hidden="true"
                        className="animate-gold-sheen pointer-events-none absolute inset-y-0 left-0 w-16 bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.55),transparent)]"
                      />
                      {submitting ? (
                        <>
                          <Loader2 className="relative z-10 h-4 w-4 animate-spin" aria-hidden="true" />
                          <span className="relative z-10">Envoi en cours…</span>
                        </>
                      ) : (
                        <>
                          <Heart className="relative z-10 h-4 w-4 fill-[#5A1224]/20 text-[#460B19]" aria-hidden="true" />
                          <span className="relative z-10">Sceller mon message</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </Reveal>
      </section>
    );
  }

  return (
    <section id="rsvp" className="scroll-mt-6 px-4 py-14">
      <Reveal className="mx-auto max-w-md">
        <div className="text-center">
          {isIvory ? (
            <>
              <h2 className="font-script text-4xl font-normal text-ink/85 sm:text-5xl">
                {wedding.texts.rsvp.sectionTitle}
              </h2>
              <HeartGoldDivider className="my-3" />
            </>
          ) : (
            <>
              <h2 className="font-serif text-3xl font-semibold text-accent">
                {wedding.texts.rsvp.sectionTitle}
              </h2>
              <GoldDivider className="my-3" />
            </>
          )}
          <p className="text-sm text-ink-muted">
            {wedding.texts.rsvp.sectionSubtitle}
          </p>
          {wedding.rsvp.deadline && (
            <p className="mt-2 inline-block rounded-full border border-gold/45 bg-surface px-3.5 py-1 text-xs font-medium text-gold-dark">
              {wedding.texts.rsvp.deadlinePrefix} {wedding.rsvp.deadline}
            </p>
          )}
        </div>

        <div className="mt-7 rounded-2xl border border-gold/55 bg-surface p-5 shadow-card sm:p-6">
          {submitted ? (
            <div
              role="status"
              aria-live="polite"
              data-testid="rsvp-thank-you"
              className="py-4 text-center"
            >
              <CheckCircle2
                className="mx-auto h-12 w-12 text-accent"
                aria-hidden="true"
              />
              <h3 className="mt-3 font-serif text-2xl font-semibold text-accent">
                {submitted.attending
                  ? wedding.texts.rsvp.thankYouAttendingTitle
                  : wedding.texts.rsvp.thankYouDeclinedTitle}
              </h3>
              <p className="mt-2 text-sm text-ink-muted">
                {submitted.attending
                  ? wedding.texts.rsvp.thankYouAttendingMessage
                  : wedding.texts.rsvp.thankYouDeclinedMessage}
              </p>

              <p className="mt-4 rounded-xl bg-ivory px-4 py-2.5 text-xs font-medium text-accent">
                {submitted.fullName}
                {submitted.attending
                  ? ` · ${submitted.guestsCount} personne${submitted.guestsCount > 1 ? 's' : ''}`
                  : ''}
              </p>

              {submitted.mode === 'demo' && (
                <p className="mt-3 text-xs text-ink-muted">
                  {wedding.texts.rsvp.demoModeNotice}
                </p>
              )}

              {submitted.attending && (
                <a
                  href="/calendrier.ics"
                  download="faire-part-mariage.ics"
                  className="mt-5 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-semibold text-ivory transition hover:bg-accent-dark"
                >
                  <CalendarPlus className="h-4 w-4 text-gold-light" aria-hidden="true" />
                  <span>{wedding.texts.dateTime.addToCalendarIcs}</span>
                </a>
              )}

              <button
                type="button"
                onClick={handleReset}
                className="mt-3 inline-flex min-h-[44px] items-center justify-center px-4 text-xs font-medium text-ink-muted underline underline-offset-4 hover:text-accent"
              >
                {wedding.texts.rsvp.newResponseAction}
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              noValidate
              data-hydrated={hydrated ? 'true' : 'false'}
              className="space-y-5"
            >
              {/* Champ piège anti-spam (honeypot) invisible pour les humains */}
              <div aria-hidden="true" className="sr-only">
                <label htmlFor="rsvp-website">Ne pas remplir ce champ</label>
                <input
                  id="rsvp-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>

              {/* Nom et prénom */}
              <div>
                <label
                  htmlFor="rsvp-full-name"
                  className="mb-1.5 block text-sm font-medium text-accent"
                >
                  {wedding.texts.rsvp.fullNameLabel}{' '}
                  <span className="text-gold-dark">*</span>
                </label>
                <input
                  ref={nameRef}
                  id="rsvp-full-name"
                  name="fullName"
                  type="text"
                  required
                  minLength={2}
                  maxLength={120}
                  autoComplete="name"
                  placeholder={wedding.texts.rsvp.fullNamePlaceholder}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="min-h-[48px] w-full rounded-xl border border-gold/50 bg-ivory px-4 py-3 text-base text-ink placeholder:text-ink-muted/65 focus:border-accent focus:outline-none focus:ring-2 focus:ring-gold/50"
                />
              </div>

              {/* Présence Oui / Non */}
              <fieldset>
                <legend className="mb-2 block text-sm font-medium text-accent">
                  {wedding.texts.rsvp.attendingLabel}{' '}
                  <span className="text-gold-dark">*</span>
                </legend>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    aria-pressed={attending}
                    onClick={() => setAttending(true)}
                    className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-semibold transition ${
                      attending
                        ? 'border-accent bg-accent text-ivory shadow-sm'
                        : 'border-gold/50 bg-ivory text-accent hover:bg-surface-alt'
                    }`}
                  >
                    {attending && <Check className="h-4 w-4 text-gold-light" aria-hidden="true" />}
                    <span>{wedding.texts.rsvp.attendingYes}</span>
                  </button>

                  <button
                    type="button"
                    aria-pressed={!attending}
                    onClick={() => setAttending(false)}
                    className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-semibold transition ${
                      !attending
                        ? 'border-accent bg-accent text-ivory shadow-sm'
                        : 'border-gold/50 bg-ivory text-accent hover:bg-surface-alt'
                    }`}
                  >
                    {!attending && <Check className="h-4 w-4 text-gold-light" aria-hidden="true" />}
                    <span>{wedding.texts.rsvp.attendingNo}</span>
                  </button>
                </div>
              </fieldset>

              {/* Nombre de personnes */}
              {attending && (
                <div>
                  <label
                    htmlFor="rsvp-guests-count"
                    className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-accent"
                  >
                    <Users className="h-4 w-4 text-gold-dark" aria-hidden="true" />
                    <span>{wedding.texts.rsvp.guestsCountLabel}</span>
                  </label>
                  <select
                    id="rsvp-guests-count"
                    name="guestsCount"
                    value={guestsCount}
                    onChange={(e) => setGuestsCount(Number(e.target.value))}
                    className="min-h-[48px] w-full rounded-xl border border-gold/50 bg-ivory px-4 py-3 text-base text-ink focus:border-accent focus:outline-none focus:ring-2 focus:ring-gold/50"
                  >
                    {Array.from({ length: maxGuests }, (_, i) => i + 1).map((n) => (
                      <option key={n} value={n}>
                        {n} personne{n > 1 ? 's' : ''}
                      </option>
                    ))}
                  </select>
                  <p className="mt-1 text-xs text-ink-muted">
                    {wedding.texts.rsvp.guestsCountHelper}
                  </p>
                </div>
              )}

              {/* Téléphone optionnel */}
              {wedding.rsvp.askPhone && (
                <div>
                  <label
                    htmlFor="rsvp-phone"
                    className="mb-1.5 flex items-center justify-between text-sm font-medium text-accent"
                  >
                    <span>{wedding.texts.rsvp.phoneLabel}</span>
                    <span className="text-xs font-normal text-ink-muted">
                      {wedding.texts.rsvp.phoneOptional}
                    </span>
                  </label>
                  <input
                    ref={phoneRef}
                    id="rsvp-phone"
                    name="phone"
                    type="tel"
                    maxLength={30}
                    autoComplete="tel"
                    placeholder={wedding.texts.rsvp.phonePlaceholder}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="min-h-[48px] w-full rounded-xl border border-gold/50 bg-ivory px-4 py-3 text-base text-ink placeholder:text-ink-muted/65 focus:border-accent focus:outline-none focus:ring-2 focus:ring-gold/50"
                  />
                </div>
              )}

              {/* Message optionnel */}
              <div>
                <label
                  htmlFor="rsvp-message"
                  className="mb-1.5 flex items-center justify-between text-sm font-medium text-accent"
                >
                  <span>{wedding.texts.rsvp.messageLabel}</span>
                  <span className="text-xs font-normal text-ink-muted">
                    {wedding.texts.rsvp.messageOptional}
                  </span>
                </label>
                <textarea
                  ref={messageRef}
                  id="rsvp-message"
                  name="message"
                  rows={3}
                  maxLength={500}
                  placeholder={wedding.texts.rsvp.messagePlaceholder}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full rounded-xl border border-gold/50 bg-ivory px-4 py-3 text-base text-ink placeholder:text-ink-muted/65 focus:border-accent focus:outline-none focus:ring-2 focus:ring-gold/50"
                />
              </div>

              {errorMessage && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900"
                >
                  {errorMessage}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-accent px-6 py-3.5 text-sm font-semibold uppercase tracking-[0.14em] text-ivory shadow-card transition hover:bg-accent-dark focus:outline-none focus:ring-2 focus:ring-gold focus:ring-offset-2 focus:ring-offset-surface disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>{wedding.texts.rsvp.submittingButton}</span>
                  </>
                ) : (
                  <>
                    <Heart className="h-4 w-4 text-gold-light" aria-hidden="true" />
                    <span>{wedding.texts.rsvp.submitButton}</span>
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </Reveal>
    </section>
  );
}

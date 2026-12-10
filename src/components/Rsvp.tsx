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
      <section id="rsvp" className="scroll-mt-6 px-5 py-16 text-[#FAF0DF] sm:px-6 sm:py-20">
        <Reveal className="mx-auto max-w-[440px]">
          <div className="text-center">
            <h2 className="font-script text-[50px] font-normal leading-tight text-white sm:text-[58px]">
              {wedding.texts.rsvp.sectionTitle}
            </h2>

            {/* Enveloppe ouverte bordeaux & crème à pois dorés (Page 21 du modèle) */}
            <EditorialOpenEnvelopeIcon className="my-6" />

            <p className="mx-auto max-w-sm font-serif text-[17px] italic leading-relaxed text-[#EEDEC8]/85">
              {wedding.texts.rsvp.sectionSubtitle}
            </p>
            {wedding.rsvp.deadline && (
              <p className="mt-3 inline-block rounded-full border border-[#D8B982]/40 bg-white/[0.04] px-4 py-1 text-xs font-medium tracking-wide text-[#EAD098]">
                {wedding.texts.rsvp.deadlinePrefix} {wedding.rsvp.deadline}
              </p>
            )}
          </div>

          <div className="mt-8">
            {submitted ? (
              <div
                role="status"
                aria-live="polite"
                data-testid="rsvp-thank-you"
                className="rounded-3xl border border-[#D8B982]/40 bg-[#250810]/85 px-6 py-8 text-center shadow-2xl backdrop-blur-sm"
              >
                <CheckCircle2
                  className="mx-auto h-12 w-12 text-[#E5CB90]"
                  aria-hidden="true"
                />
                <h3 className="mt-3 font-script text-[38px] font-normal leading-tight text-white">
                  {submitted.attending
                    ? wedding.texts.rsvp.thankYouAttendingTitle
                    : wedding.texts.rsvp.thankYouDeclinedTitle}
                </h3>
                <p className="mt-2 font-serif text-base italic text-[#EEDEC8]/85">
                  {submitted.attending
                    ? wedding.texts.rsvp.thankYouAttendingMessage
                    : wedding.texts.rsvp.thankYouDeclinedMessage}
                </p>

                <p className="mt-4 rounded-2xl border border-[#D8B982]/30 bg-white/[0.05] px-4 py-2.5 text-xs font-medium text-[#EAD098]">
                  {submitted.fullName}
                  {submitted.attending
                    ? ` · ${submitted.guestsCount} personne${submitted.guestsCount > 1 ? 's' : ''}`
                    : ''}
                </p>

                {submitted.mode === 'demo' && (
                  <p className="mt-3 text-xs text-[#D7BEA8]">
                    {wedding.texts.rsvp.demoModeNotice}
                  </p>
                )}

                {submitted.attending && (
                  <a
                    href="/calendrier.ics"
                    download="faire-part-mariage.ics"
                    className="mt-5 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#E5CB90] px-5 py-3 text-sm font-semibold text-[#2A0E15] transition hover:bg-[#F0DCA9]"
                  >
                    <CalendarPlus className="h-4 w-4" aria-hidden="true" />
                    <span>{wedding.texts.dateTime.addToCalendarIcs}</span>
                  </a>
                )}

                <button
                  type="button"
                  onClick={handleReset}
                  className="mt-3 inline-flex min-h-[44px] items-center justify-center px-4 text-xs font-medium text-[#E5CB90]/80 underline underline-offset-4 hover:text-[#FAF0DF]"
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

                {/* Nom et prénom */}
                <div>
                  <label
                    htmlFor="rsvp-full-name"
                    className="mb-2 block text-center font-serif text-[16px] text-[#F2E2CC]"
                  >
                    {wedding.texts.rsvp.fullNameLabel}{' '}
                    <span className="text-[#E5CB90]">*</span>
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
                    className="min-h-[48px] w-full rounded-2xl border border-[#C9A678]/45 bg-[#1B050B]/70 px-4 py-3 text-base text-[#FAF0DF] placeholder:text-[#C5AE9D]/45 focus:border-[#E5CB90] focus:outline-none focus:ring-2 focus:ring-[#E5CB90]/35"
                  />
                </div>

                {/* Présence Oui / Non */}
                <fieldset>
                  <legend className="mb-2.5 block w-full text-center font-serif text-[16px] text-[#F2E2CC]">
                    {wedding.texts.rsvp.attendingLabel}{' '}
                    <span className="text-[#E5CB90]">*</span>
                  </legend>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      aria-pressed={attending}
                      onClick={() => setAttending(true)}
                      className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl border px-3 py-3 text-sm font-semibold transition ${
                        attending
                          ? 'border-[#E5CB90] bg-[#E5CB90] text-[#280C13] shadow-[0_8px_20px_-10px_rgba(229,203,144,0.6)]'
                          : 'border-[#C9A678]/45 bg-[#1B050B]/60 text-[#F2E2CC] hover:bg-white/[0.06]'
                      }`}
                    >
                      {attending && <Check className="h-4 w-4" aria-hidden="true" />}
                      <span>{wedding.texts.rsvp.attendingYes}</span>
                    </button>

                    <button
                      type="button"
                      aria-pressed={!attending}
                      onClick={() => setAttending(false)}
                      className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl border px-3 py-3 text-sm font-semibold transition ${
                        !attending
                          ? 'border-[#E5CB90] bg-[#E5CB90] text-[#280C13] shadow-[0_8px_20px_-10px_rgba(229,203,144,0.6)]'
                          : 'border-[#C9A678]/45 bg-[#1B050B]/60 text-[#F2E2CC] hover:bg-white/[0.06]'
                      }`}
                    >
                      {!attending && <Check className="h-4 w-4" aria-hidden="true" />}
                      <span>{wedding.texts.rsvp.attendingNo}</span>
                    </button>
                  </div>
                </fieldset>

                {/* Nombre de personnes */}
                {attending && (
                  <div>
                    <label
                      htmlFor="rsvp-guests-count"
                      className="mb-2 flex items-center justify-center gap-1.5 font-serif text-[16px] text-[#F2E2CC]"
                    >
                      <Users className="h-4 w-4 text-[#E5CB90]" aria-hidden="true" />
                      <span>{wedding.texts.rsvp.guestsCountLabel}</span>
                    </label>
                    <select
                      id="rsvp-guests-count"
                      name="guestsCount"
                      value={guestsCount}
                      onChange={(e) => setGuestsCount(Number(e.target.value))}
                      className="min-h-[48px] w-full rounded-2xl border border-[#C9A678]/45 bg-[#1E060D] px-4 py-3 text-base text-[#FAF0DF] focus:border-[#E5CB90] focus:outline-none focus:ring-2 focus:ring-[#E5CB90]/35"
                    >
                      {Array.from({ length: maxGuests }, (_, i) => i + 1).map((n) => (
                        <option key={n} value={n} className="bg-[#1E060D] text-[#FAF0DF]">
                          {n} personne{n > 1 ? 's' : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Téléphone optionnel */}
                {wedding.rsvp.askPhone && (
                  <div>
                    <label
                      htmlFor="rsvp-phone"
                      className="mb-2 flex items-center justify-between px-1 font-serif text-[15px] text-[#F2E2CC]"
                    >
                      <span>{wedding.texts.rsvp.phoneLabel}</span>
                      <span className="text-xs italic text-[#C5AE9D]/75">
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
                      className="min-h-[48px] w-full rounded-2xl border border-[#C9A678]/45 bg-[#1B050B]/70 px-4 py-3 text-base text-[#FAF0DF] placeholder:text-[#C5AE9D]/45 focus:border-[#E5CB90] focus:outline-none focus:ring-2 focus:ring-[#E5CB90]/35"
                    />
                  </div>
                )}

                {/* Message pour les mariés avec compteur 0 / 500 (Page 22) */}
                <div>
                  <label
                    htmlFor="rsvp-message"
                    className="mb-2 block text-center font-serif text-[16px] text-[#F2E2CC]"
                  >
                    {wedding.texts.rsvp.messageLabel}
                  </label>
                  <textarea
                    ref={messageRef}
                    id="rsvp-message"
                    name="message"
                    rows={4}
                    maxLength={500}
                    placeholder={wedding.texts.rsvp.messagePlaceholder}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full rounded-2xl border border-[#C9A678]/45 bg-[#1B050B]/70 px-4 py-3 text-base text-[#FAF0DF] placeholder:text-[#C5AE9D]/45 focus:border-[#E5CB90] focus:outline-none focus:ring-2 focus:ring-[#E5CB90]/35"
                  />
                  <p className="mt-1 text-right font-serif text-xs text-[#C5AE9D]/70">
                    {message.length} / 500
                  </p>
                </div>

                {errorMessage && (
                  <div
                    role="alert"
                    className="rounded-2xl border border-rose-400/50 bg-rose-950/70 px-4 py-3 text-sm text-rose-100"
                  >
                    {errorMessage}
                  </div>
                )}

                <div className="flex justify-center pt-1">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex min-h-[50px] w-full max-w-[290px] items-center justify-center gap-2 rounded-full border border-[#E5CB90]/75 bg-[#E5CB90] px-7 py-3 text-sm font-semibold tracking-[0.06em] text-[#280B12] shadow-[0_12px_28px_-10px_rgba(229,203,144,0.45)] transition hover:bg-[#F1DFB2] focus:outline-none focus:ring-2 focus:ring-[#E5CB90] disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        <span>{wedding.texts.rsvp.submittingButton}</span>
                      </>
                    ) : (
                      <>
                        <Heart className="h-4 w-4" aria-hidden="true" />
                        <span>{wedding.texts.rsvp.submitButton}</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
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

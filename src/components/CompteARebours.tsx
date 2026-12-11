'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Sparkles } from 'lucide-react';
import {
  getWeddingStartDate,
  isEditorialDuskTheme,
  isIvoryRoyalTheme,
} from '@/lib/wedding-helpers';
import { GoldDivider, HeartGoldDivider } from '@/components/Ornaments';
import { Reveal } from '@/components/Reveal';
import { useWeddingConfig } from '@/components/WeddingConfigContext';

interface CountdownState {
  status: 'pending' | 'counting' | 'today' | 'passed';
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function computeCountdown(target: Date | null, nowMs: number): CountdownState {
  if (!target) {
    return { status: 'pending', days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  const diffMs = target.getTime() - nowMs;
  if (diffMs > 0) {
    const totalSeconds = Math.floor(diffMs / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return { status: 'counting', days, hours, minutes, seconds };
  }

  // Pendant les 24h qui suivent le début : message du jour J
  if (Math.abs(diffMs) < 24 * 60 * 60 * 1000) {
    return { status: 'today', days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  return { status: 'passed', days: 0, hours: 0, minutes: 0, seconds: 0 };
}

export function CompteARebours() {
  const wedding = useWeddingConfig();
  const isEditorialDusk = isEditorialDuskTheme(wedding);
  const isIvory = isIvoryRoyalTheme(wedding);
  const targetDate = useMemo(() => getWeddingStartDate(wedding), [wedding]);
  const [mounted, setMounted] = useState(false);
  const [state, setState] = useState<CountdownState>(() => ({
    status: targetDate ? 'counting' : 'pending',
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  }));

  useEffect(() => {
    setMounted(true);
    if (!targetDate) {
      setState({ status: 'pending', days: 0, hours: 0, minutes: 0, seconds: 0 });
      return;
    }

    const update = () => {
      setState(computeCountdown(targetDate, Date.now()));
    };
    update();

    const interval = window.setInterval(update, 1000);
    return () => window.clearInterval(interval);
  }, [targetDate]);

  const units = [
    {
      label: wedding.texts.countdown.days,
      value: mounted && state.status === 'counting' ? String(state.days).padStart(2, '0') : '--',
    },
    {
      label: wedding.texts.countdown.hours,
      value: mounted && state.status === 'counting' ? String(state.hours).padStart(2, '0') : '--',
    },
    {
      label: wedding.texts.countdown.minutes,
      value: mounted && state.status === 'counting' ? String(state.minutes).padStart(2, '0') : '--',
    },
    {
      label: wedding.texts.countdown.seconds,
      value: mounted && state.status === 'counting' ? String(state.seconds).padStart(2, '0') : '--',
    },
  ];

  if (isEditorialDusk) {
    const editorialUnits = [
      {
        label: state.days === 1 ? 'JOUR' : 'JOURS',
        value: mounted && state.status === 'counting' ? String(state.days).padStart(2, '0') : '--',
      },
      {
        label: 'HEURES',
        value: mounted && state.status === 'counting' ? String(state.hours).padStart(2, '0') : '--',
      },
      {
        label: 'MINUTES',
        value: mounted && state.status === 'counting' ? String(state.minutes).padStart(2, '0') : '--',
      },
      {
        label: 'SECONDES',
        value: mounted && state.status === 'counting' ? String(state.seconds).padStart(2, '0') : '--',
      },
    ];

    return (
      <section
        id="compte-a-rebours"
        className="relative z-10 w-full px-2 pb-1 pt-3.5 text-center text-[#3D1220] sm:px-4 sm:pt-4"
      >
        <div className="mx-auto max-w-[440px]">
          {state.status === 'today' ? (
            <div className="rounded-2xl border border-[#CFA968]/55 bg-[#FFFDF9]/85 px-6 py-5 shadow-[0_18px_40px_-20px_rgba(128,84,38,0.28)] backdrop-blur-md">
              <p className="font-script text-4xl text-[#6E2233]">
                {wedding.texts.countdown.todayTitle}
              </p>
              <p className="mt-1 font-serif text-base italic text-[#6B5447]">
                {wedding.texts.countdown.todayMessage}
              </p>
            </div>
          ) : state.status === 'passed' ? (
            <div className="rounded-2xl border border-[#CFA968]/50 bg-[#FFFDF9]/80 px-6 py-5 shadow-[0_18px_40px_-20px_rgba(128,84,38,0.24)] backdrop-blur-md">
              <p className="font-script text-4xl text-[#6E2233]">
                {wedding.texts.countdown.passedTitle}
              </p>
              <p className="mt-1 font-serif text-base italic text-[#6B5447]">
                {wedding.texts.countdown.passedMessage}
              </p>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="h-px w-8 bg-gradient-to-r from-transparent to-[#CFA968]/75"
                />
                <span aria-hidden="true" className="text-[9px] text-[#C89F54]">
                  ✦
                </span>
                <p className="font-serif text-[14.5px] italic tracking-[0.04em] text-[#845E34] sm:text-[15.5px]">
                  Jour J dans
                </p>
                <span aria-hidden="true" className="text-[9px] text-[#C89F54]">
                  ✦
                </span>
                <span
                  aria-hidden="true"
                  className="h-px w-8 bg-gradient-to-l from-transparent to-[#CFA968]/75"
                />
              </div>

              <div
                className="relative mt-3 overflow-hidden rounded-[20px] border border-[#D4AF6A]/55 bg-[linear-gradient(180deg,rgba(255,254,250,0.9)_0%,rgba(251,243,228,0.78)_100%)] px-3 py-4 shadow-[0_20px_46px_-22px_rgba(128,84,38,0.28),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-md sm:px-5 sm:py-5"
                aria-live="off"
                data-testid="countdown-grid"
              >
                <div className="grid grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr] items-center gap-1 sm:gap-2">
                  {editorialUnits.map((unit, idx) => (
                    <React.Fragment key={unit.label}>
                      <div className="flex flex-col items-center">
                        <span className="font-serif text-[32px] font-light leading-none tabular-nums text-[#431221] sm:text-[42px]">
                          {unit.value}
                        </span>
                        <span className="mt-2 font-serif text-[8.5px] font-semibold uppercase tracking-[0.18em] text-[#9A743B] sm:text-[9.5px]">
                          {unit.label}
                        </span>
                      </div>
                      {idx < editorialUnits.length - 1 && (
                        <div
                          aria-hidden="true"
                          className="flex flex-col items-center justify-center gap-1"
                        >
                          <span className="h-3 w-px bg-gradient-to-b from-transparent to-[#CFA968]/65" />
                          <span className="text-[7px] leading-none text-[#C89F54]">◆</span>
                          <span className="h-3 w-px bg-gradient-to-t from-transparent to-[#CFA968]/65" />
                        </div>
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </div>

              {state.status === 'pending' && (
                <p className="mt-3 text-xs text-[#8E7464]">
                  {wedding.texts.countdown.pendingDateNotice}
                </p>
              )}
            </>
          )}
        </div>
      </section>
    );
  }

  return (
    <section
      id="compte-a-rebours"
      className={isIvory ? 'bg-surface-alt/55 px-4 py-14' : 'bg-surface-alt/70 px-4 py-14'}
    >
      <Reveal className="mx-auto max-w-md text-center">
        {isIvory ? (
          <>
            <h2 className="font-script text-4xl font-normal text-ink/85 sm:text-5xl">
              {wedding.texts.countdown.sectionTitle}
            </h2>
            <HeartGoldDivider className="my-3" />
          </>
        ) : (
          <>
            <h2 className="font-serif text-3xl font-semibold text-accent">
              {wedding.texts.countdown.sectionTitle}
            </h2>
            <GoldDivider className="my-3" />
          </>
        )}
        <p className="mb-7 text-sm text-ink-muted">
          {wedding.texts.countdown.sectionSubtitle}
        </p>

        {state.status === 'today' ? (
          <div className="rounded-2xl border border-gold bg-surface p-7 shadow-card">
            <Sparkles className="mx-auto mb-3 h-7 w-7 text-gold" aria-hidden="true" />
            <p className="font-serif text-3xl font-semibold text-accent">
              {wedding.texts.countdown.todayTitle}
            </p>
            <p className="mt-2 text-sm text-ink-muted">
              {wedding.texts.countdown.todayMessage}
            </p>
          </div>
        ) : state.status === 'passed' ? (
          <div className="rounded-2xl border border-gold/60 bg-surface p-7 shadow-card">
            <p className="font-serif text-3xl font-semibold text-accent">
              {wedding.texts.countdown.passedTitle}
            </p>
            <p className="mt-2 text-sm text-ink-muted">
              {wedding.texts.countdown.passedMessage}
            </p>
          </div>
        ) : (
          <>
            <div
              className="grid grid-cols-4 gap-2.5 sm:gap-3"
              aria-live="off"
              data-testid="countdown-grid"
            >
              {units.map((unit) => (
                <div
                  key={unit.label}
                  className="flex flex-col items-center justify-center rounded-2xl border border-gold/45 bg-surface px-2 py-4 shadow-card"
                >
                  <span className="font-serif text-3xl font-semibold tabular-nums text-accent sm:text-4xl">
                    {unit.value}
                  </span>
                  <span className="mt-1 text-[11px] font-medium uppercase tracking-wider text-ink-muted">
                    {unit.label}
                  </span>
                </div>
              ))}
            </div>

            {state.status === 'pending' && (
              <p className="mt-4 text-xs text-ink-muted">
                {wedding.texts.countdown.pendingDateNotice}
              </p>
            )}
          </>
        )}
      </Reveal>
    </section>
  );
}

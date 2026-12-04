'use client';

import React, { useState } from 'react';
import {
  BedDouble,
  Car,
  Check,
  Copy,
  Gift,
  Info,
  MessageCircle,
  ParkingCircle,
  Shirt,
} from 'lucide-react';
import { buildCoordinatorWhatsAppUrl } from '@/lib/share';
import { isIvoryRoyalTheme } from '@/lib/wedding-helpers';
import { GoldDivider, HeartGoldDivider } from '@/components/Ornaments';
import { Reveal } from '@/components/Reveal';
import { useWeddingConfig } from '@/components/WeddingConfigContext';

export function InfosPratiques() {
  const wedding = useWeddingConfig();
  const isIvory = isIvoryRoyalTheme(wedding);
  const [copiedMethod, setCopiedMethod] = useState<string | null>(null);
  const whatsappUrl = buildCoordinatorWhatsAppUrl(wedding);

  const infoCards = wedding.practicalInfo.enabled
    ? [
        {
          id: 'dress-code',
          title: wedding.texts.practical.dressCodeTitle,
          content: wedding.practicalInfo.dressCode,
          icon: Shirt,
          swatches: wedding.practicalInfo.dressCodeColors,
        },
        {
          id: 'parking',
          title: wedding.texts.practical.parkingTitle,
          content: wedding.practicalInfo.parking,
          icon: ParkingCircle,
        },
        {
          id: 'transport',
          title: wedding.texts.practical.transportTitle,
          content: wedding.practicalInfo.transport,
          icon: Car,
        },
        {
          id: 'accommodation',
          title: wedding.texts.practical.accommodationTitle,
          content: wedding.practicalInfo.accommodation,
          icon: BedDouble,
        },
        {
          id: 'notes',
          title: wedding.texts.practical.notesTitle,
          content: wedding.practicalInfo.notes,
          icon: Info,
        },
      ].filter((card) => Boolean(card.content && card.content.trim().length > 0))
    : [];

  const hasPracticalDetails = infoCards.length > 0 || wedding.gifts.enabled;
  const CoordinatorHeading = hasPracticalDetails ? 'h3' : 'h2';

  const handleCopyGift = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedMethod(key);
      window.setTimeout(() => setCopiedMethod(null), 2200);
    } catch {
      setCopiedMethod(null);
    }
  };

  return (
    <section
      id="infos-pratiques"
      className={isIvory ? 'bg-surface-alt/55 px-4 py-14' : 'bg-surface-alt/70 px-4 py-14'}
    >
      <Reveal className="mx-auto max-w-md">
        {hasPracticalDetails && (
          <div className="text-center">
            {isIvory ? (
              <>
                <h2 className="font-script text-4xl font-normal text-ink/85 sm:text-5xl">
                  {infoCards.length === 1 && infoCards[0].id === 'dress-code' && !wedding.gifts.enabled
                    ? wedding.texts.practical.dressCodeTitle
                    : wedding.texts.practical.sectionTitle}
                </h2>
                <HeartGoldDivider className="my-3" />
              </>
            ) : (
              <>
                <h2 className="font-serif text-3xl font-semibold text-accent">
                  {wedding.texts.practical.sectionTitle}
                </h2>
                <GoldDivider className="my-3" />
              </>
            )}
            <p className="mb-7 text-sm text-ink-muted">
              {wedding.texts.practical.sectionSubtitle}
            </p>
          </div>
        )}

        <div className="space-y-3.5">
          {infoCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.id}
                className="rounded-2xl border border-gold/40 bg-surface p-4 shadow-card"
              >
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent">
                    <Icon className="h-5 w-5 text-accent" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-serif text-xl font-semibold text-accent">
                      {card.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                      {card.content}
                    </p>
                    {card.swatches && card.swatches.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {card.swatches.map((hex) => (
                          <span
                            key={hex}
                            title={hex}
                            className="h-7 w-7 rounded-full border border-gold/60 shadow-sm"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {/* Cagnotte / cadeaux (Wave, Orange Money) */}
          {wedding.gifts.enabled && (
            <div className="rounded-2xl border border-gold/50 bg-surface p-5 shadow-card">
              <div className="flex items-center gap-2.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent-soft text-accent">
                  <Gift className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="font-serif text-xl font-semibold text-accent">
                  {wedding.texts.practical.giftsTitle}
                </h3>
              </div>

              {wedding.gifts.message && (
                <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">
                  {wedding.gifts.message}
                </p>
              )}

              {wedding.gifts.methods.length > 0 && (
                <div className="mt-3.5 space-y-2">
                  {wedding.gifts.methods.map((method) => (
                    <div
                      key={method.provider}
                      className="flex items-center justify-between gap-2 rounded-xl border border-gold/30 bg-ivory px-3.5 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold uppercase tracking-wider text-gold-dark">
                          {method.provider}
                        </p>
                        <p className="truncate text-sm font-medium text-accent">
                          {method.details}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopyGift(method.provider, method.details)}
                        className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-lg border border-gold/50 bg-surface px-3 text-xs font-medium text-accent transition hover:bg-surface-alt"
                      >
                        {copiedMethod === method.provider ? (
                          <>
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{wedding.texts.practical.copiedLabel}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5 text-gold-dark" aria-hidden="true" />
                            <span>{wedding.texts.practical.copyGiftDetails}</span>
                          </>
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Contact WhatsApp du coordinateur */}
          <div
            className={
              isIvory
                ? 'rounded-2xl border border-gold/50 bg-surface p-6 text-center text-ink shadow-card'
                : 'rounded-2xl border-2 border-gold/60 bg-accent p-5 text-center text-ivory shadow-card'
            }
          >
            <CoordinatorHeading
              className={
                isIvory
                  ? 'font-script text-3xl font-normal text-ink/85 sm:text-4xl'
                  : 'font-serif text-2xl font-semibold text-white'
              }
            >
              {wedding.texts.practical.coordinatorTitle}
            </CoordinatorHeading>
            <p className={isIvory ? 'mt-1 text-sm text-ink-muted' : 'mt-1 text-sm text-ivory/85'}>
              {wedding.texts.practical.coordinatorSubtitle}
            </p>
            <p
              className={
                isIvory
                  ? 'mt-2 text-xs font-semibold uppercase tracking-[0.18em] text-gold-dark'
                  : 'mt-2 text-xs font-medium uppercase tracking-[0.18em] text-gold-light'
              }
            >
              {wedding.coordinator.name}
            </p>

            {whatsappUrl ? (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={
                  isIvory
                    ? 'mt-4 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-gold/60 bg-accent px-5 py-3 text-sm font-semibold text-ivory shadow-card transition hover:bg-accent-dark focus:outline-none focus:ring-2 focus:ring-gold'
                    : 'mt-4 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-gold px-5 py-3 text-sm font-semibold text-accent-dark shadow-gold transition hover:bg-gold-light focus:outline-none focus:ring-2 focus:ring-gold-light'
                }
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>{wedding.texts.practical.whatsappCta}</span>
              </a>
            ) : (
              <div
                className={
                  isIvory
                    ? 'mt-4 rounded-xl border border-gold/40 bg-ivory px-4 py-3 text-xs text-gold-dark'
                    : 'mt-4 rounded-xl border border-gold/40 bg-accent-dark/60 px-4 py-3 text-xs text-gold-light'
                }
              >
                {wedding.texts.practical.whatsappPending}
              </div>
            )}
          </div>
        </div>
      </Reveal>
    </section>
  );
}

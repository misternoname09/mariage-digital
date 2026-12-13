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
  Phone,
  Shirt,
} from 'lucide-react';
import {
  buildDirectCallUrl,
  buildWhatsAppUrlForPhone,
} from '@/lib/share';
import {
  formatPhoneDisplay,
  formatScriptName,
  isEditorialDuskTheme,
  isIvoryRoyalTheme,
  isTodoValue,
} from '@/lib/wedding-helpers';
import { GoldDivider, HeartGoldDivider } from '@/components/Ornaments';
import { Reveal } from '@/components/Reveal';
import { useWeddingConfig } from '@/components/WeddingConfigContext';

export function InfosPratiques() {
  const wedding = useWeddingConfig();
  const isEditorialDusk = isEditorialDuskTheme(wedding);
  const isIvory = isIvoryRoyalTheme(wedding);
  const [copiedMethod, setCopiedMethod] = useState<string | null>(null);

  const primaryPhone = wedding.coordinator.whatsapp?.trim() ?? '';
  const secondaryName = wedding.coordinator.secondaryName?.trim() ?? '';
  const secondaryPhone = wedding.coordinator.secondaryWhatsapp?.trim() ?? '';
  const thirdName = wedding.coordinator.thirdName?.trim() ?? '';
  const thirdPhone = wedding.coordinator.thirdWhatsapp?.trim() ?? '';
  const fourthName = wedding.coordinator.fourthName?.trim() ?? '';
  const fourthPhone = wedding.coordinator.fourthWhatsapp?.trim() ?? '';
  const fifthName = wedding.coordinator.fifthName?.trim() ?? '';
  const fifthPhone = wedding.coordinator.fifthWhatsapp?.trim() ?? '';
  const sixthName = wedding.coordinator.sixthName?.trim() ?? '';
  const sixthPhone = wedding.coordinator.sixthWhatsapp?.trim() ?? '';
  const hasSecondaryContact =
    (Boolean(secondaryName) && !isTodoValue(secondaryName)) ||
    (Boolean(secondaryPhone) && !isTodoValue(secondaryPhone));

  const optionalContacts = [
    {
      id: 'third',
      role: wedding.coordinator.thirdRole?.trim() || 'Côté famille du marié',
      name: thirdName,
      phone: thirdPhone,
    },
    {
      id: 'fourth',
      role: wedding.coordinator.fourthRole?.trim() || 'Côté famille de la mariée',
      name: fourthName,
      phone: fourthPhone,
    },
    {
      id: 'fifth',
      role: wedding.coordinator.fifthRole?.trim() || 'Côté famille du marié',
      name: fifthName,
      phone: fifthPhone,
    },
    {
      id: 'sixth',
      role: wedding.coordinator.sixthRole?.trim() || 'Côté famille du marié',
      name: sixthName,
      phone: sixthPhone,
    },
  ]
    .filter(
      (contact) =>
        (Boolean(contact.name) && !isTodoValue(contact.name)) ||
        (Boolean(contact.phone) && !isTodoValue(contact.phone))
    )
    .map((contact) => ({
      ...contact,
      name: contact.name || 'Contact famille',
      formattedPhone: !isTodoValue(contact.phone)
        ? formatPhoneDisplay(contact.phone)
        : '',
      whatsappUrl: buildWhatsAppUrlForPhone(contact.phone, wedding),
      callUrl: buildDirectCallUrl(contact.phone),
    }));
  const thirdContact = optionalContacts.find((contact) => contact.id === 'third');
  const fourthContact = optionalContacts.find((contact) => contact.id === 'fourth');
  const fifthContact = optionalContacts.find((contact) => contact.id === 'fifth');
  const sixthContact = optionalContacts.find((contact) => contact.id === 'sixth');

  const coordinatorContacts = [
    {
      id: 'primary',
      role: wedding.coordinator.role?.trim() || 'Côté famille du marié',
      name: wedding.coordinator.name,
      phone: primaryPhone,
      formattedPhone: !isTodoValue(primaryPhone) ? formatPhoneDisplay(primaryPhone) : '',
      whatsappUrl: buildWhatsAppUrlForPhone(primaryPhone, wedding),
      callUrl: buildDirectCallUrl(primaryPhone),
    },
    ...(thirdContact ? [thirdContact] : []),
    ...(fifthContact ? [fifthContact] : []),
    ...(sixthContact ? [sixthContact] : []),
    ...(hasSecondaryContact
      ? [
          {
            id: 'secondary',
            role: wedding.coordinator.secondaryRole?.trim() || 'Côté famille de la mariée',
            name: secondaryName || 'Contact famille',
            phone: secondaryPhone,
            formattedPhone: !isTodoValue(secondaryPhone)
              ? formatPhoneDisplay(secondaryPhone)
              : '',
            whatsappUrl: buildWhatsAppUrlForPhone(secondaryPhone, wedding),
            callUrl: buildDirectCallUrl(secondaryPhone),
          },
        ]
      : []),
    ...(fourthContact ? [fourthContact] : []),
  ];
  const hasMultipleContacts = coordinatorContacts.length > 1;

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

  if (isEditorialDusk) {
    return (
      <section id="infos-pratiques" className="px-6 py-8 text-white sm:px-8 lg:px-0">
        <Reveal className="mx-auto max-w-[440px] lg:mx-0">
          {/* Blocs pratiques optionnels si activés dans /admin */}
          {hasPracticalDetails && (
            <div className="mb-9 space-y-3.5">
              <h2 className="font-script text-[42px] font-normal leading-none text-white">
                {wedding.texts.practical.sectionTitle}
              </h2>

              {infoCards.map((card) => {
                const Icon = card.icon;
                return (
                  <div
                    key={card.id}
                    className="rounded-2xl border border-[#F5E0C2]/28 bg-white/[0.08] p-4 backdrop-blur-sm"
                  >
                    <div className="flex items-start gap-3">
                      <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#F5E0C2]/35 bg-white/10 text-[#ECD29A]">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <h3 className="font-serif text-xl font-medium text-[#FAF0DF]">
                          {card.title}
                        </h3>
                        <p className="mt-1 font-serif text-base leading-relaxed text-white/85">
                          {card.content}
                        </p>
                        {card.swatches && card.swatches.length > 0 && (
                          <div className="mt-2.5 flex flex-wrap gap-2">
                            {card.swatches.map((hex) => (
                              <span
                                key={hex}
                                title={hex}
                                className="h-6 w-6 rounded-full border border-white/50 shadow-sm"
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

              {wedding.gifts.enabled && (
                <div className="rounded-2xl border border-[#F5E0C2]/30 bg-white/[0.08] p-5 backdrop-blur-sm">
                  <div className="flex items-center gap-2.5">
                    <Gift className="h-5 w-5 text-[#ECD29A]" aria-hidden="true" />
                    <h3 className="font-serif text-xl font-medium text-[#FAF0DF]">
                      {wedding.texts.practical.giftsTitle}
                    </h3>
                  </div>
                  {wedding.gifts.message && (
                    <p className="mt-2 font-serif text-base leading-relaxed text-white/85">
                      {wedding.gifts.message}
                    </p>
                  )}
                  {wedding.gifts.methods.length > 0 && (
                    <div className="mt-3.5 space-y-2">
                      {wedding.gifts.methods.map((method) => (
                        <div
                          key={method.provider}
                          className="flex items-center justify-between gap-2 rounded-xl border border-[#F5E0C2]/25 bg-black/15 px-3.5 py-2.5"
                        >
                          <div className="min-w-0">
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#ECD29A]">
                              {method.provider}
                            </p>
                            <p className="truncate text-sm font-medium text-white">
                              {method.details}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleCopyGift(method.provider, method.details)}
                            className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full border border-[#F5E0C2]/40 bg-white/10 px-3.5 text-xs font-medium text-white transition hover:bg-white/20"
                          >
                            {copiedMethod === method.provider ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-[#ECD29A]" aria-hidden="true" />
                                <span>{wedding.texts.practical.copiedLabel}</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5 text-[#ECD29A]" aria-hidden="true" />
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
            </div>
          )}

          {/* Bloc minimaliste « Pour tout renseignement » : 1 ou 2 contacts (WhatsApp + Appel direct) */}
          <div className="border-t border-white/15 pt-7">
            <CoordinatorHeading className="font-serif text-[16.5px] italic text-[#F5E3C8]/88">
              Pour tout renseignement
            </CoordinatorHeading>

            <div className="mt-4 space-y-5">
              {coordinatorContacts.map((contact, idx) => (
                <div
                  key={contact.id}
                  className={idx > 0 ? 'border-t border-white/12 pt-5' : ''}
                >
                  {hasMultipleContacts && contact.role && (
                    <p className="font-serif text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E5CB90]/80">
                      {contact.role}
                    </p>
                  )}

                  <div className="mt-1 flex flex-wrap items-baseline gap-x-5 gap-y-1">
                    <span className="font-script text-[36px] font-normal leading-none text-white sm:text-[40px]">
                      {formatScriptName(contact.name)}
                    </span>
                    {contact.formattedPhone && (
                      <span className="font-serif text-[17.5px] tracking-wide text-[#FAF0DF]/92">
                        {contact.formattedPhone}
                      </span>
                    )}
                  </div>

                  {contact.whatsappUrl || contact.callUrl ? (
                    <div className="mt-3 flex flex-wrap items-center gap-2.5">
                      {contact.whatsappUrl && (
                        <a
                          href={contact.whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-[#E5CB90]/45 bg-white/[0.06] px-4 py-2 font-serif text-[13.5px] text-[#FAF0DF] backdrop-blur-sm transition hover:border-[#E5CB90] hover:bg-[#E5CB90] hover:text-[#280B12] focus:outline-none focus:ring-2 focus:ring-[#E5CB90]"
                        >
                          <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>WhatsApp</span>
                        </a>
                      )}
                      {contact.callUrl && (
                        <a
                          href={contact.callUrl}
                          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-[#F5E0C2]/35 bg-white/[0.04] px-4 py-2 font-serif text-[13.5px] text-[#FAF0DF]/95 backdrop-blur-sm transition hover:border-[#E5CB90] hover:bg-white/15 focus:outline-none focus:ring-2 focus:ring-[#E5CB90]"
                        >
                          <Phone className="h-3.5 w-3.5 text-[#ECD29A]" aria-hidden="true" />
                          <span>Appeler</span>
                        </a>
                      )}
                    </div>
                  ) : (
                    <p className="mt-1.5 text-xs text-white/70">
                      {wedding.texts.practical.whatsappPending}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </section>
    );
  }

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

          {/* Contacts organisateurs (jusqu’à deux par famille) */}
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

            <div className="mt-4 space-y-5">
              {coordinatorContacts.map((contact, idx) => (
                <div
                  key={contact.id}
                  className={
                    idx > 0
                      ? isIvory
                        ? 'border-t border-gold/30 pt-4'
                        : 'border-t border-gold/30 pt-4'
                      : ''
                  }
                >
                  {hasMultipleContacts && contact.role && (
                    <p
                      className={
                        isIvory
                          ? 'text-[11px] font-medium uppercase tracking-[0.16em] text-ink-muted'
                          : 'text-[11px] font-medium uppercase tracking-[0.16em] text-ivory/75'
                      }
                    >
                      {contact.role}
                    </p>
                  )}
                  <p
                    className={
                      isIvory
                        ? 'mt-1 text-xs font-semibold uppercase tracking-[0.18em] text-gold-dark'
                        : 'mt-1 text-xs font-medium uppercase tracking-[0.18em] text-gold-light'
                    }
                  >
                    {contact.name}
                    {contact.formattedPhone ? ` · ${contact.formattedPhone}` : ''}
                  </p>

                  {contact.whatsappUrl || contact.callUrl ? (
                    <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                      {contact.whatsappUrl && (
                        <a
                          href={contact.whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={
                            isIvory
                              ? 'inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-full border border-gold/60 bg-accent px-5 py-3 text-sm font-semibold text-ivory shadow-card transition hover:bg-accent-dark focus:outline-none focus:ring-2 focus:ring-gold'
                              : 'inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-full bg-gold px-5 py-3 text-sm font-semibold text-accent-dark shadow-gold transition hover:bg-gold-light focus:outline-none focus:ring-2 focus:ring-gold-light'
                          }
                        >
                          <MessageCircle className="h-4 w-4" aria-hidden="true" />
                          <span>WhatsApp</span>
                        </a>
                      )}
                      {contact.callUrl && (
                        <a
                          href={contact.callUrl}
                          className={
                            isIvory
                              ? 'inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-full border border-gold bg-ivory px-5 py-3 text-sm font-semibold text-accent transition hover:bg-surface-alt focus:outline-none focus:ring-2 focus:ring-gold'
                              : 'inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-full border border-gold/60 bg-accent-dark/45 px-5 py-3 text-sm font-semibold text-ivory transition hover:bg-accent-dark focus:outline-none focus:ring-2 focus:ring-gold-light'
                          }
                        >
                          <Phone className="h-4 w-4" aria-hidden="true" />
                          <span>Appeler</span>
                        </a>
                      )}
                    </div>
                  ) : (
                    <div
                      className={
                        isIvory
                          ? 'mt-3 rounded-xl border border-gold/40 bg-ivory px-4 py-3 text-xs text-gold-dark'
                          : 'mt-3 rounded-xl border border-gold/40 bg-accent-dark/60 px-4 py-3 text-xs text-gold-light'
                      }
                    >
                      {wedding.texts.practical.whatsappPending}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

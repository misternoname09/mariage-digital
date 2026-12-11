'use client';

import React from 'react';
import Image from 'next/image';
import {
  formatEditorialTime,
  formatScriptName,
  formatWeddingDate,
  isTodoValue,
  parseTimeParts,
} from '@/lib/wedding-helpers';
import { Reveal } from '@/components/Reveal';
import { useWeddingConfig } from '@/components/WeddingConfigContext';

interface EditorialChapter {
  id: string;
  numeral: string;
  eyebrow: string;
  title: string;
  subtitle?: string;
  body: string;
  duaQuote?: string;
  image: string;
  imageAlt: string;
  imagePosition: 'left' | 'right';
}

/**
 * 4 chapitres éditoriaux en arches alternées séparés par un fil d'or vertical
 * avec losanges dorés et halos solaires (Images 1–4 du modèle),
 * illustrés par 4 montages décoratifs de mariage haute couture différents.
 */
export function EditorialCouplePortrait() {
  const wedding = useWeddingConfig();
  const formattedDate = formatWeddingDate(wedding);
  const p1 = formatScriptName(wedding.couple.partner1);
  const p2 = formatScriptName(wedding.couple.partner2);
  const city = !isTodoValue(wedding.venue.city) ? wedding.venue.city : 'Dakar';
  const venueName = !isTodoValue(wedding.venue.name) ? wedding.venue.name : '';

  const ceremonyStep =
    wedding.schedule.find((s) => /takk|nikah|union|cérémonie|religieu/i.test(s.title)) ??
    wedding.schedule[1] ??
    wedding.schedule[0];
  const receptionStep =
    wedding.schedule.find((s) => /réception|fête|soir|dîner|diner/i.test(s.title)) ??
    wedding.schedule[wedding.schedule.length - 1];

  const hasFormula =
    Boolean(wedding.couple.invitationFormula?.trim()) &&
    !isTodoValue(wedding.couple.invitationFormula);
  const familiesLabel = wedding.couple.familiesLabel?.trim() ?? '';
  const showFamilies = Boolean(familiesLabel) && !isTodoValue(familiesLabel);
  const familyDua = wedding.couple.familyDua?.trim() ?? '';
  const showFamilyDua = Boolean(familyDua) && !isTodoValue(familyDua);

  const formulaBody = hasFormula
    ? wedding.couple.invitationFormula
    : `C’est avec une profonde gratitude envers Allah que les familles de ${p1} et ${p2} ont la joie de vous convier à célébrer leur union.`;

  const ceremonyTime = ceremonyStep?.time
    ? formatEditorialTime(ceremonyStep.time)
    : formatEditorialTime(wedding.event.startTime);
  const ceremonyTitle =
    ceremonyStep?.title && !isTodoValue(ceremonyStep.title)
      ? ceremonyStep.title
      : 'la cérémonie religieuse';

  const receptionTime = receptionStep?.time
    ? formatEditorialTime(receptionStep.time)
    : '20 h';
  const hasClockReceptionTime = Boolean(
    receptionStep?.time && parseTimeParts(receptionStep.time)
  );
  const receptionLead = hasClockReceptionTime
    ? `Dès ${receptionTime}`
    : receptionTime || 'Le soir';
  const receptionCustomDescription =
    receptionStep?.description?.trim() && !isTodoValue(receptionStep.description)
      ? receptionStep.description.trim().replace(/\.$/, '')
      : '';
  const receptionBody = receptionCustomDescription
    ? `${receptionLead}, ${receptionCustomDescription.charAt(0).toLowerCase()}${receptionCustomDescription.slice(1)}, dans la chaleur des retrouvailles et la lumière de la fête.`
    : `${receptionLead}, place à la chaleur des retrouvailles, aux sourires partagés et à la lumière de la fête pour célébrer ensemble cette nouvelle page qui s’ouvre pour les mariés.`;

  const fullDateLabel = formattedDate.isValid
    ? formattedDate.fullDate.toLowerCase()
    : wedding.event.date;

  const chapters: EditorialChapter[] = [
    {
      id: 'benediction',
      numeral: 'I',
      eyebrow: 'La promesse',
      title: 'La bénédiction',
      subtitle: showFamilies ? familiesLabel : undefined,
      body: formulaBody,
      duaQuote: showFamilyDua ? familyDua : undefined,
      image: '/images/decor/decor-arch-1.jpg',
      imageAlt: 'Alliances dorées dans leur écrin en velours bordeaux entourées de roses poudrées',
      imagePosition: 'left',
    },
    {
      id: 'union-sacree',
      numeral: 'II',
      eyebrow: 'La cérémonie',
      title: 'L’union sacrée',
      body: `À ${ceremonyTime}, ${ceremonyTitle} consacrera l’union de ${p1} et ${p2}${
        venueName ? ` à ${venueName}` : ''
      } (${city}), entourés de leurs familles, de leurs proches et de leurs plus belles prières.`,
      image: '/images/decor/decor-arch-2.jpg',
      imageAlt: 'Arche cérémoniale sculptée ornée de fleurs blanches et lanternes dorées',
      imagePosition: 'right',
    },
    {
      id: 'celebration',
      numeral: 'III',
      eyebrow: 'La soirée',
      title: 'La célébration',
      body: receptionBody,
      image: '/images/decor/decor-arch-3.jpg',
      imageAlt: 'Table de réception aux chandelles, velours bordeaux et compositions florales',
      imagePosition: 'left',
    },
    {
      id: 'pour-la-vie',
      numeral: 'IV',
      eyebrow: 'L’éternité',
      title: 'Pour la vie',
      body: `Ce ${fullDateLabel} scelle une promesse de sérénité, de tendresse et de baraka. Votre présence et vos bénédictions illumineront à jamais ce grand jour.`,
      image: '/images/decor/decor-arch-4.jpg',
      imageAlt: 'Encensoir doré, sceau de cire bordeaux, soie poudrée et lueurs de lanternes',
      imagePosition: 'right',
    },
  ];

  return (
    <section
      id="notre-union"
      aria-label="Notre union en images"
      className="relative scroll-mt-4 overflow-hidden px-5 pb-16 pt-10 sm:px-8 sm:pb-24 sm:pt-14"
    >
      {/* Douces poussières lumineuses dorées dans le fond crème */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <span className="absolute left-[14%] top-[18%] h-24 w-24 rounded-full bg-[radial-gradient(circle,rgba(255,252,242,0.75)_0%,transparent_70%)] blur-xl" />
        <span className="absolute right-[12%] top-[52%] h-28 w-28 rounded-full bg-[radial-gradient(circle,rgba(255,248,232,0.7)_0%,transparent_70%)] blur-xl" />
        <span className="absolute left-[24%] top-[82%] h-24 w-24 rounded-full bg-[radial-gradient(circle,rgba(255,244,226,0.65)_0%,transparent_70%)] blur-xl" />
      </div>

      <div className="relative z-10 mx-auto max-w-[980px]">
        <Reveal className="text-center">
          <h2 className="font-script text-[50px] font-normal leading-none text-[#2B1A13] sm:text-[62px]">
            Notre union
          </h2>
        </Reveal>

        {/* Conteneur des 4 chapitres avec fil d'or vertical central sur grand écran */}
        <div className="relative mt-12 space-y-16 md:mt-16 md:space-y-24">
          {/* Fil vertical doré central (desktop) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-10 left-1/2 top-4 hidden w-px -translate-x-1/2 bg-gradient-to-b from-[#C7A46B]/85 via-[#C7A46B]/55 to-[#C7A46B]/15 md:block"
          />

          {chapters.map((chapter, idx) => {
            const isLeft = chapter.imagePosition === 'left';
            return (
              <Reveal key={chapter.id}>
                <div className="relative grid grid-cols-1 items-center gap-8 md:grid-cols-[1fr_56px_1fr] md:gap-8">
                  {/* Halo solaire doux derrière le fil central (Images 1–4) */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute left-1/2 top-1/2 hidden h-44 w-44 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,253,246,0.92)_0%,rgba(248,229,192,0.45)_38%,transparent_72%)] blur-md md:block"
                  />

                  {/* Colonne 1 : Image si gauche, Texte si droite */}
                  <div
                    className={
                      isLeft
                        ? 'flex justify-center md:col-start-1 md:row-start-1 md:justify-end'
                        : 'order-2 text-left md:order-none md:col-start-1 md:row-start-1 md:pr-6'
                    }
                  >
                    {isLeft ? (
                      <div className="relative w-full max-w-[340px] sm:max-w-[380px]">
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute -inset-2.5 rounded-t-[999px] rounded-b-xl border border-[#CFA968]/45"
                        />
                        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-t-[999px] rounded-b-md bg-[#EFE2D4] shadow-[0_28px_62px_-22px_rgba(68,26,24,0.32)]">
                          <Image
                            src={chapter.image}
                            alt={chapter.imageAlt}
                            fill
                            priority={idx === 0}
                            sizes="(max-width: 768px) 88vw, 380px"
                            className="object-cover object-center transition duration-700 hover:scale-[1.03]"
                          />
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 rounded-t-[999px] ring-1 ring-inset ring-white/25"
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="mx-auto max-w-[370px] md:ml-auto md:mr-0">
                        <p className="font-serif text-[11px] font-semibold uppercase tracking-[0.26em] text-[#A27E46]">
                          {chapter.numeral} · {chapter.eyebrow}
                        </p>
                        <h3 className="mt-1.5 font-script text-[42px] font-normal leading-tight text-[#2E1C15] sm:text-[48px]">
                          {chapter.title}
                        </h3>
                        {chapter.subtitle && (
                          <p className="mt-2 font-serif text-[13px] font-semibold uppercase tracking-[0.18em] text-[#8E683B]">
                            {chapter.subtitle}
                          </p>
                        )}
                        <p className="mt-3.5 whitespace-pre-line font-serif text-[17.5px] leading-[1.78] text-[#4E382F] sm:text-[18.5px]">
                          {chapter.body}
                        </p>
                        {chapter.duaQuote && (
                          <blockquote className="mt-5 border-l-2 border-[#CFA968]/75 pl-4 font-serif text-[16.5px] italic leading-[1.72] text-[#6B3E38]">
                            <span
                              aria-hidden="true"
                              className="mr-1.5 text-[11px] not-italic text-[#C49F5E]"
                            >
                              ✦
                            </span>
                            {chapter.duaQuote}
                          </blockquote>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Colonne centrale : Losange doré sur le fil vertical (desktop) */}
                  <div
                    aria-hidden="true"
                    className="relative z-10 hidden items-center justify-center md:col-start-2 md:row-start-1 md:flex"
                  >
                    <span className="text-[12px] leading-none text-[#C49F5E] drop-shadow-[0_0_10px_rgba(255,250,235,0.95)]">
                      ◆
                    </span>
                  </div>

                  {/* Colonne 3 : Texte si gauche, Image si droite */}
                  <div
                    className={
                      isLeft
                        ? 'text-left md:col-start-3 md:row-start-1 md:pl-6'
                        : 'order-1 flex justify-center md:order-none md:col-start-3 md:row-start-1 md:justify-start'
                    }
                  >
                    {isLeft ? (
                      <div className="mx-auto max-w-[370px] md:ml-0 md:mr-auto">
                        <p className="font-serif text-[11px] font-semibold uppercase tracking-[0.26em] text-[#A27E46]">
                          {chapter.numeral} · {chapter.eyebrow}
                        </p>
                        <h3 className="mt-1.5 font-script text-[42px] font-normal leading-tight text-[#2E1C15] sm:text-[48px]">
                          {chapter.title}
                        </h3>
                        {chapter.subtitle && (
                          <p className="mt-2 font-serif text-[13px] font-semibold uppercase tracking-[0.18em] text-[#8E683B]">
                            {chapter.subtitle}
                          </p>
                        )}
                        <p className="mt-3.5 whitespace-pre-line font-serif text-[17.5px] leading-[1.78] text-[#4E382F] sm:text-[18.5px]">
                          {chapter.body}
                        </p>
                        {chapter.duaQuote && (
                          <blockquote className="mt-5 border-l-2 border-[#CFA968]/75 pl-4 font-serif text-[16.5px] italic leading-[1.72] text-[#6B3E38]">
                            <span
                              aria-hidden="true"
                              className="mr-1.5 text-[11px] not-italic text-[#C49F5E]"
                            >
                              ✦
                            </span>
                            {chapter.duaQuote}
                          </blockquote>
                        )}
                      </div>
                    ) : (
                      <div className="relative w-full max-w-[340px] sm:max-w-[380px]">
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute -inset-2.5 rounded-t-[999px] rounded-b-xl border border-[#CFA968]/45"
                        />
                        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-t-[999px] rounded-b-md bg-[#EFE2D4] shadow-[0_28px_62px_-22px_rgba(68,26,24,0.32)]">
                          <Image
                            src={chapter.image}
                            alt={chapter.imageAlt}
                            fill
                            sizes="(max-width: 768px) 88vw, 380px"
                            className="object-cover object-center transition duration-700 hover:scale-[1.03]"
                          />
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 rounded-t-[999px] ring-1 ring-inset ring-white/25"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Petit losange doré discret entre les chapitres sur mobile */}
                {idx < chapters.length - 1 && (
                  <div
                    aria-hidden="true"
                    className="mt-12 flex items-center justify-center gap-3 md:hidden"
                  >
                    <span className="h-px w-10 bg-[#C7A46B]/40" />
                    <span className="text-[9px] text-[#C49F5E]">◆</span>
                    <span className="h-px w-10 bg-[#C7A46B]/40" />
                  </div>
                )}
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

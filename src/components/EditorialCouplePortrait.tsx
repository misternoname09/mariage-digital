'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { isTodoValue } from '@/lib/wedding-helpers';
import { Reveal } from '@/components/Reveal';
import { useCouplePhotoUrl, useWeddingConfig } from '@/components/WeddingConfigContext';

interface EditorialCouplePortraitProps {
  hasCouplePhoto: boolean;
}

/**
 * Section Portrait en Arche & Bénédiction (Pages 2–5 du modèle éditorial Aube & Velours).
 * Met en valeur la vraie photo des mariés dans une grande arche épurée sans cadre lourd,
 * accompagnée de leur véritable formule d'invitation.
 */
export function EditorialCouplePortrait({
  hasCouplePhoto,
}: EditorialCouplePortraitProps) {
  const wedding = useWeddingConfig();
  const couplePhotoUrl = useCouplePhotoUrl();
  const [imgSrc, setImgSrc] = useState<string>(
    hasCouplePhoto ? couplePhotoUrl : wedding.couple.photoPlaceholder
  );
  const [usingPlaceholder, setUsingPlaceholder] = useState<boolean>(!hasCouplePhoto);

  useEffect(() => {
    setImgSrc(hasCouplePhoto ? couplePhotoUrl : wedding.couple.photoPlaceholder);
    setUsingPlaceholder(!hasCouplePhoto);
  }, [hasCouplePhoto, couplePhotoUrl, wedding.couple.photoPlaceholder]);

  const showFormula =
    Boolean(wedding.couple.invitationFormula?.trim()) &&
    !isTodoValue(wedding.couple.invitationFormula);

  const handlePhotoError = () => {
    if (!usingPlaceholder) {
      setImgSrc(wedding.couple.photoPlaceholder);
      setUsingPlaceholder(true);
    }
  };

  return (
    <section
      aria-label="Portrait des mariés"
      className="px-5 pb-14 pt-8 sm:px-6 sm:pb-20 sm:pt-12"
    >
      <Reveal className="mx-auto max-w-[420px]">
        <h2 className="text-center font-script text-[46px] font-normal leading-none text-[#2C1C14] sm:text-[54px]">
          Notre union
        </h2>

        {/* Grande arche photo épurée sans bordure lourde (object-top : aucun visage coupé) */}
        <div className="relative mx-auto mt-7 w-full max-w-[360px] sm:max-w-[390px]">
          {usingPlaceholder && (
            <div className="mb-3 text-center">
              <span className="inline-flex items-center rounded-full border border-[#C8A878]/55 bg-[#FFFDF8]/80 px-3 py-1 text-[11px] font-medium text-[#8C6A3B]">
                {wedding.texts.hero.photoTodoBadge}
              </span>
            </div>
          )}

          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-t-[999px] rounded-b-md bg-[#F2E5D8] shadow-[0_26px_58px_-24px_rgba(62,28,22,0.28)]">
            <Image
              src={imgSrc}
              alt={wedding.couple.photoAlt}
              fill
              priority
              sizes="(max-width: 640px) 88vw, 390px"
              unoptimized
              onError={handlePhotoError}
              className="object-cover object-top"
            />
          </div>
        </div>

        {/* Formule d'invitation réelle des mariés façon chapitre éditorial */}
        {showFormula && (
          <div className="mx-auto mt-8 max-w-[360px] text-left sm:mt-10 sm:max-w-[390px]">
            <p className="font-script text-[36px] font-normal leading-tight text-[#3A241C] sm:text-[40px]">
              Avec joie &amp; gratitude
            </p>
            <p className="mt-3 whitespace-pre-line font-serif text-[18px] leading-[1.72] text-[#4C362D] sm:text-[19px]">
              {wedding.couple.invitationFormula}
            </p>
          </div>
        )}
      </Reveal>
    </section>
  );
}

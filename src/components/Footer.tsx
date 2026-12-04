'use client';

import React, { useMemo, useState } from 'react';
import { Check, Copy, Share2 } from 'lucide-react';
import { buildWhatsAppAnnouncement, buildWhatsAppShareUrl } from '@/lib/share';
import { getCoupleDisplayNames, isIvoryRoyalTheme } from '@/lib/wedding-helpers';
import { BotanicalCrest, HeartGoldDivider } from '@/components/Ornaments';
import { useWeddingConfig } from '@/components/WeddingConfigContext';

export function Footer() {
  const wedding = useWeddingConfig();
  const isIvory = isIvoryRoyalTheme(wedding);
  const [copied, setCopied] = useState(false);

  const announcementText = useMemo(() => buildWhatsAppAnnouncement(wedding), [wedding]);
  const shareUrl = useMemo(() => buildWhatsAppShareUrl(wedding), [wedding]);

  const handleCopyAnnouncement = async () => {
    try {
      await navigator.clipboard.writeText(announcementText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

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

          <div className="mx-auto my-8 h-px w-24 bg-gold/45" aria-hidden="true" />

          <p className="font-serif text-2xl font-medium tracking-wide text-[#B38B3D]">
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

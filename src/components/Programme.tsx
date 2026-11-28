import React from 'react';
import { Clock, MapPin } from 'lucide-react';
import { wedding as defaultWedding, type WeddingConfig } from '@/config/wedding';
import { formatTimeDisplay } from '@/lib/wedding-helpers';
import { GoldDivider } from '@/components/Ornaments';
import { Reveal } from '@/components/Reveal';

export function Programme({ config = defaultWedding }: { config?: WeddingConfig }) {
  const wedding = config;
  return (
    <section id="programme" className="px-4 py-14">
      <Reveal className="mx-auto max-w-md">
        <div className="text-center">
          <h2 className="font-serif text-3xl font-semibold text-accent">
            {wedding.texts.schedule.sectionTitle}
          </h2>
          <GoldDivider className="my-3" />
          <p className="mb-8 text-sm text-ink-muted">
            {wedding.texts.schedule.sectionSubtitle}
          </p>
        </div>

        {/* Chronologie verticale en lecture seule */}
        <ol className="relative ml-4 border-l-2 border-gold/55 pl-6">
          {wedding.schedule.map((step, index) => (
            <li
              key={`${step.time}-${step.title}-${index}`}
              className="relative mb-6 last:mb-0"
            >
              <span
                aria-hidden="true"
                className="absolute -left-[33px] top-4 flex h-4 w-4 items-center justify-center rounded-full border-2 border-gold bg-ivory"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              </span>

              <div className="rounded-2xl border border-gold/40 bg-surface p-4 shadow-card">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold text-accent">
                  <Clock className="h-3.5 w-3.5 text-gold-dark" aria-hidden="true" />
                  <span>{formatTimeDisplay(step.time)}</span>
                </div>

                <h3 className="mt-2.5 font-serif text-xl font-semibold text-accent">
                  {step.title}
                </h3>

                {step.location && (
                  <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-gold-dark">
                    <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{step.location}</span>
                  </p>
                )}

                {step.description && (
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                    {step.description}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ol>
      </Reveal>
    </section>
  );
}

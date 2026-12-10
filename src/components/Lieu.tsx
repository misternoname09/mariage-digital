'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { ChevronRight, ExternalLink, MapPin, Maximize2, Navigation } from 'lucide-react';
import { buildNavigationLinks } from '@/lib/navigation';
import {
  getValidatedCoordinates,
  getVenueFullAddress,
  isIvoryRoyalTheme,
  isTodoValue,
} from '@/lib/wedding-helpers';
import { GoldDivider } from '@/components/Ornaments';
import { Reveal } from '@/components/Reveal';
import { LocationModal } from '@/components/LocationModal';
import { useWeddingConfig } from '@/components/WeddingConfigContext';

const LeafletMap = dynamic(() => import('@/components/LeafletMap'), {
  ssr: false,
  loading: () => (
    <div className="flex h-60 w-full items-center justify-center rounded-2xl border border-gold/40 bg-surface-alt text-xs text-ink-muted">
      Chargement de la carte…
    </div>
  ),
});

export function Lieu() {
  const wedding = useWeddingConfig();
  const [modalOpen, setModalOpen] = useState(false);
  const [mapNearViewport, setMapNearViewport] = useState(false);
  const mapHostRef = useRef<HTMLDivElement | null>(null);

  const isIvory = isIvoryRoyalTheme(wedding);
  const fullAddress = getVenueFullAddress(wedding);
  const addressIsMissing = isTodoValue(wedding.venue.address);
  const hasLandmark = Boolean(wedding.venue.landmark) && !isTodoValue(wedding.venue.landmark);
  const coords = useMemo(() => getValidatedCoordinates(wedding), [wedding]);
  const showInlineMap = wedding.experience.inlineMapEnabled && coords !== null;

  // Charge Leaflet + les tuiles OpenStreetMap uniquement à l'approche de la section Lieu
  useEffect(() => {
    if (!showInlineMap || mapNearViewport) return;
    const node = mapHostRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setMapNearViewport(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setMapNearViewport(true);
          observer.disconnect();
        }
      },
      { rootMargin: '360px 0px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [showInlineMap, mapNearViewport]);

  const googleMapsUrl = useMemo(() => {
    const links = buildNavigationLinks({
      lat: coords ? coords.lat : wedding.venue.lat,
      lng: coords ? coords.lng : wedding.venue.lng,
      venueName: wedding.venue.name,
      platform: 'other',
      labels: wedding.texts.venue.navApps,
    });
    return links.find((l) => l.id === 'google-maps')?.href ?? '#lieu';
  }, [coords, wedding]);

  return (
    <section
      id="lieu"
      className={isIvory ? 'bg-ivory px-4 py-14' : 'bg-surface-alt/70 px-4 py-14'}
    >
      <Reveal className="mx-auto max-w-md text-center">
        {isIvory ? (
          <>
            <h2 className="font-script text-4xl font-normal text-ink/85 sm:text-5xl">
              {wedding.texts.venue.sectionTitle}
            </h2>
            <div className="mx-auto my-2.5 h-px w-12 bg-gold/45" aria-hidden="true" />
          </>
        ) : (
          <>
            <h2 className="font-serif text-3xl font-semibold text-accent">
              {wedding.texts.venue.sectionTitle}
            </h2>
            <GoldDivider className="my-3" />
          </>
        )}

        {isIvory ? (
          <div className="mt-4 flex flex-col items-center">
            {/* Nom du lieu et adresse (cliquable pour ouvrir la modale complète) */}
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="group flex flex-col items-center rounded-2xl px-4 py-2 transition hover:bg-surface/70 focus:outline-none focus:ring-2 focus:ring-gold"
            >
              <span className="font-serif text-2xl font-medium tracking-wide text-ink sm:text-3xl">
                {wedding.venue.name}
              </span>
              {!addressIsMissing && (
                <span className="mt-1 text-sm text-ink-muted">{fullAddress}</span>
              )}
              {addressIsMissing && fullAddress && (
                <span className="mt-1 text-sm text-ink-muted">{fullAddress}</span>
              )}
              {hasLandmark && (
                <span className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-surface px-3.5 py-1 text-xs text-ink">
                  <MapPin className="h-3.5 w-3.5 text-gold-dark" aria-hidden="true" />
                  <span>
                    <strong className="font-semibold text-gold-dark">
                      {wedding.texts.venue.landmarkLabel} :{' '}
                    </strong>
                    {wedding.venue.landmark}
                  </span>
                </span>
              )}
            </button>

            {/* Illustration architecturale originale d'une mosquée blanche & or */}
            <div className="my-3 w-48 select-none sm:w-56">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/decor/mosque-illustration.jpg"
                alt=""
                aria-hidden="true"
                loading="lazy"
                decoding="async"
                className="watercolor-blend mx-auto h-auto w-full object-contain saturate-[0.45] brightness-[1.02]"
              />
            </div>

            {/* Carte interactive directement intégrée (chargée à l'approche du scroll) */}
            {showInlineMap && coords && (
              <div
                ref={mapHostRef}
                className="relative mt-2 w-full overflow-hidden rounded-2xl border border-gold/45 bg-surface shadow-card"
                data-testid="inline-venue-map"
              >
                {mapNearViewport ? (
                  <LeafletMap
                    lat={coords.lat}
                    lng={coords.lng}
                    venueName={wedding.venue.name}
                    address={fullAddress}
                  />
                ) : (
                  <div className="flex h-60 w-full items-center justify-center bg-surface-alt text-xs text-ink-muted">
                    Préparation de la carte…
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => setModalOpen(true)}
                  aria-label={wedding.texts.venue.openFullscreenMap}
                  className="absolute right-2.5 top-2.5 z-[400] inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-gold/50 bg-surface/95 px-2.5 py-1.5 text-xs font-medium text-accent shadow-sm backdrop-blur-sm transition hover:bg-surface"
                >
                  <Maximize2 className="h-3.5 w-3.5 text-gold-dark" aria-hidden="true" />
                  <span>Agrandir</span>
                </button>
              </div>
            )}

            {/* Bouton principal minimaliste : Voir l'itinéraire sur Google Maps */}
            <div className="mt-5 flex w-full flex-col gap-2.5">
              <a
                href={googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg border border-ink/30 bg-surface px-5 py-3 font-serif text-base font-medium tracking-wide text-ink shadow-sm transition hover:border-gold hover:bg-surface-alt focus:outline-none focus:ring-2 focus:ring-gold"
              >
                <span>{wedding.texts.venue.viewGoogleMapsCta}</span>
                <ExternalLink className="h-4 w-4 text-gold-dark" aria-hidden="true" />
              </a>

              {/* Bouton modale complète (Waze, Apple Maps, copier l'adresse, carte grand format) */}
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                data-testid="venue-trigger"
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-gold/55 bg-accent px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-ivory shadow-card transition hover:bg-accent-dark focus:outline-none focus:ring-2 focus:ring-gold focus:ring-offset-2 focus:ring-offset-ivory active:scale-[0.99]"
              >
                <Navigation className="h-4 w-4 text-gold-light" aria-hidden="true" />
                <span>{wedding.texts.venue.otherAppsButton}</span>
                <ChevronRight className="h-4 w-4 text-gold-light" aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : (
          /* Style classique pour Vert profond / Bordeaux (avec option carte intégrée) */
          <div className="mt-6 space-y-4">
            {showInlineMap && coords && (
              <div
                ref={mapHostRef}
                className="overflow-hidden rounded-2xl border border-gold/50 bg-surface shadow-card"
                data-testid="inline-venue-map"
              >
                {mapNearViewport ? (
                  <LeafletMap
                    lat={coords.lat}
                    lng={coords.lng}
                    venueName={wedding.venue.name}
                    address={fullAddress}
                  />
                ) : (
                  <div className="flex h-60 w-full items-center justify-center bg-surface-alt text-xs text-ink-muted">
                    Préparation de la carte…
                  </div>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={() => setModalOpen(true)}
              data-testid="venue-trigger"
              className="group flex min-h-[140px] w-full flex-col items-center rounded-2xl border-2 border-gold/65 bg-surface p-6 text-center shadow-card transition hover:border-gold hover:shadow-gold focus:outline-none focus:ring-2 focus:ring-gold focus:ring-offset-2 focus:ring-offset-ivory active:scale-[0.99]"
            >
              <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-accent text-gold-light transition group-hover:scale-105">
                <MapPin className="h-5 w-5" aria-hidden="true" />
              </span>

              <span className="font-serif text-2xl font-semibold text-accent">
                {wedding.venue.name}
              </span>

              {!addressIsMissing && (
                <span className="mt-1.5 text-sm text-ink-muted">{fullAddress}</span>
              )}

              {hasLandmark && (
                <span className="mt-2.5 rounded-lg border border-gold/30 bg-ivory px-3 py-1.5 text-xs text-ink">
                  <strong className="font-semibold text-gold-dark">
                    {wedding.texts.venue.landmarkLabel} :{' '}
                  </strong>
                  {wedding.venue.landmark}
                </span>
              )}

              {addressIsMissing && fullAddress && (
                <span className="mt-1.5 text-xs text-ink-muted">{fullAddress}</span>
              )}

              <span className="mt-5 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-ivory transition group-hover:bg-accent-dark">
                <Navigation className="h-4 w-4 text-gold-light" aria-hidden="true" />
                <span>{wedding.texts.venue.tapToOpenMap}</span>
                <ChevronRight className="h-4 w-4 text-gold-light" aria-hidden="true" />
              </span>
            </button>
          </div>
        )}
      </Reveal>

      {modalOpen && (
        <LocationModal open={modalOpen} onClose={() => setModalOpen(false)} />
      )}
    </section>
  );
}

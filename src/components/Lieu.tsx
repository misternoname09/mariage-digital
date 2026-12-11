'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import {
  Check,
  ChevronRight,
  Copy,
  ExternalLink,
  MapPin,
  Maximize2,
  Navigation,
} from 'lucide-react';
import {
  buildGoogleMapsShareUrl,
  buildNavigationLinks,
  buildYangoUrl,
} from '@/lib/navigation';
import {
  formatEditorialTime,
  getValidatedCoordinates,
  getVenueFullAddress,
  isEditorialDuskTheme,
  isIvoryRoyalTheme,
  isTodoValue,
  parseCoordinate,
} from '@/lib/wedding-helpers';
import { GoldDivider } from '@/components/Ornaments';
import { Reveal } from '@/components/Reveal';
import { LocationModal, type LocationTarget } from '@/components/LocationModal';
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
  const [modalOverride, setModalOverride] = useState<LocationTarget | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [mapNearViewport, setMapNearViewport] = useState(false);
  const mapHostRef = useRef<HTMLDivElement | null>(null);

  const isEditorialDusk = isEditorialDuskTheme(wedding);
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

  // Liste unifiée des lieux pour l'arche éditoriale (lieu principal + étapes avec GPS distinct)
  const editorialVenues = useMemo(() => {
    const mainSubtitle = [
      hasLandmark ? wedding.venue.landmark : '',
      !addressIsMissing ? fullAddress : `${wedding.venue.city}, ${wedding.venue.country}`,
    ]
      .filter((s) => Boolean(s && !isTodoValue(s)))
      .join(' · ');

    const list: Array<{
      id: string;
      name: string;
      subtitle: string;
      lat: number | string;
      lng: number | string;
      address: string;
      landmark?: string;
    }> = [
      {
        id: 'main-venue',
        name: wedding.venue.name,
        subtitle: mainSubtitle || fullAddress,
        lat: coords ? coords.lat : wedding.venue.lat,
        lng: coords ? coords.lng : wedding.venue.lng,
        address: fullAddress,
        landmark: hasLandmark ? wedding.venue.landmark : undefined,
      },
    ];

    wedding.schedule.forEach((step, idx) => {
      if (step.lat === undefined || step.lng === undefined) return;
      const latNum = parseCoordinate(step.lat);
      const lngNum = parseCoordinate(step.lng);
      if (
        latNum === null ||
        lngNum === null ||
        latNum < -90 ||
        latNum > 90 ||
        lngNum < -180 ||
        lngNum > 180
      ) {
        return;
      }
      // Évite de dupliquer si exactement les mêmes coordonnées que le lieu principal
      if (
        coords &&
        Math.abs(coords.lat - latNum) < 0.0001 &&
        Math.abs(coords.lng - lngNum) < 0.0001
      ) {
        return;
      }
      list.push({
        id: `step-venue-${idx}`,
        name: step.location || step.title,
        subtitle: `À ${formatEditorialTime(step.time)} · ${step.title}${
          step.landmark ? ` (${step.landmark})` : ''
        }`,
        lat: latNum,
        lng: lngNum,
        address: step.address || `${wedding.venue.city}, ${wedding.venue.country}`,
        landmark: step.landmark,
      });
    });

    return list;
  }, [addressIsMissing, coords, fullAddress, hasLandmark, wedding]);

  const handleCopyVenueLink = async (id: string, lat: number | string, lng: number | string) => {
    const link = buildGoogleMapsShareUrl(lat, lng);
    try {
      await navigator.clipboard.writeText(link);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 2200);
    } catch {
      setCopiedId(null);
    }
  };

  if (isEditorialDusk) {
    return (
      <section id="lieu" className="px-4 py-10 text-white sm:px-6 lg:px-0 lg:py-8">
        <Reveal className="mx-auto max-w-[440px] lg:ml-auto lg:mr-0">
          {/* Grande arche géométrique double filet avec losange doré au sommet */}
          <div className="relative overflow-hidden rounded-t-[999px] rounded-b-xl border border-[#F5E0C2]/38 bg-white/[0.025] px-5 pb-9 pt-14 text-center shadow-[0_30px_70px_-24px_rgba(10,2,5,0.65)] backdrop-blur-[2px] sm:px-8 sm:pt-16">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-2.5 rounded-t-[999px] rounded-b-lg border border-[#F5E0C2]/18"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-4 -translate-x-1/2 text-[10px] text-[#EAD098] drop-shadow-[0_0_8px_rgba(234,208,152,0.8)]"
            >
              ◆
            </span>
            <h2 className="sr-only">{wedding.texts.venue.sectionTitle}</h2>

            <div className="space-y-11">
              {editorialVenues.map((item, idx) => {
                const links = buildNavigationLinks({
                  lat: item.lat,
                  lng: item.lng,
                  venueName: item.name,
                  platform: 'other',
                  labels: wedding.texts.venue.navApps,
                });
                const gmapsHref =
                  links.find((l) => l.id === 'google-maps')?.href ?? '#lieu';
                const wazeHref = links.find((l) => l.id === 'waze')?.href ?? '#lieu';
                const yangoHref = buildYangoUrl(item.lat, item.lng);
                const isCopied = copiedId === item.id;

                return (
                  <div
                    key={item.id}
                    className={
                      idx > 0 ? 'border-t border-[#F5E0C2]/18 pt-9' : ''
                    }
                  >
                    {/* Badge circulaire numéroté fin */}
                    <span
                      aria-hidden="true"
                      className="mx-auto mb-3 inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#F5E0C2]/45 font-sans text-[11px] font-medium text-[#F5E0C2]"
                    >
                      {idx + 1}
                    </span>

                    <h3 className="font-script text-[42px] font-normal leading-tight text-white sm:text-[48px]">
                      {item.name}
                    </h3>

                    {item.subtitle && (
                      <p className="mx-auto mt-1.5 max-w-xs font-serif text-[15.5px] italic leading-relaxed text-[#FAF0E0]/85">
                        {item.subtitle}
                      </p>
                    )}

                    {/* Bouton pilule or champagne : Commander un Yango */}
                    <div className="mt-5 flex justify-center">
                      <a
                        href={yangoHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#E5CB90] px-7 py-2.5 font-serif text-[15px] font-semibold tracking-[0.02em] text-[#2B1415] shadow-[0_10px_24px_-12px_rgba(24,5,10,0.45)] transition hover:bg-[#EFE0B8] focus:outline-none focus:ring-2 focus:ring-white/70"
                      >
                        Commander un Yango
                      </a>
                    </div>

                    {/* Rangée de 3 pilules contour fin : Google Maps | Waze | Copier le lien */}
                    <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2">
                      <a
                        href={gmapsHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#F5E0C2]/45 bg-white/[0.04] px-4 py-2 font-serif text-[13.5px] text-white/95 transition hover:bg-white/15 focus:outline-none focus:ring-2 focus:ring-[#E5CB90]"
                      >
                        Google Maps
                      </a>
                      <a
                        href={wazeHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#F5E0C2]/45 bg-white/[0.04] px-4 py-2 font-serif text-[13.5px] text-white/95 transition hover:bg-white/15 focus:outline-none focus:ring-2 focus:ring-[#E5CB90]"
                      >
                        Waze
                      </a>
                      <button
                        type="button"
                        onClick={() => handleCopyVenueLink(item.id, item.lat, item.lng)}
                        className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-[#F5E0C2]/45 bg-white/[0.04] px-4 py-2 font-serif text-[13.5px] text-white/95 transition hover:bg-white/15 focus:outline-none focus:ring-2 focus:ring-[#E5CB90]"
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-[#E5CB90]" aria-hidden="true" />
                            <span>Lien copié</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5 text-[#E5CB90]/85" aria-hidden="true" />
                            <span>Copier le lien</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Carte interactive intégrée (chargée uniquement à l'approche du scroll) */}
            {showInlineMap && coords && (
              <div
                ref={mapHostRef}
                className="relative mt-9 w-full overflow-hidden rounded-2xl border border-[#F5E0C2]/30 bg-black/20 shadow-lg"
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
                  <div className="flex h-56 w-full items-center justify-center bg-black/15 text-xs text-white/75">
                    Préparation de la carte…
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setModalOverride(null);
                    setModalOpen(true);
                  }}
                  aria-label={wedding.texts.venue.openFullscreenMap}
                  className="absolute right-2.5 top-2.5 z-[400] inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[#E5CB90]/50 bg-[#2C0B15]/90 px-3 py-1.5 text-xs font-medium text-[#FAF0DF] shadow-sm backdrop-blur-sm transition hover:bg-[#441322]"
                >
                  <Maximize2 className="h-3.5 w-3.5 text-[#E5CB90]" aria-hidden="true" />
                  <span>Agrandir</span>
                </button>
              </div>
            )}

            {/* Bouton modale complète (Apple Maps / Android geo / adresse complète) */}
            <div className="mt-5 flex justify-center">
              <button
                type="button"
                onClick={() => {
                  setModalOverride(null);
                  setModalOpen(true);
                }}
                data-testid="venue-trigger"
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full border border-[#F5E0C2]/50 bg-white/[0.08] px-6 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[#FAF0DF] backdrop-blur-sm transition hover:bg-white/15 focus:outline-none focus:ring-2 focus:ring-[#E5CB90]"
              >
                <Navigation className="h-3.5 w-3.5 text-[#E5CB90]" aria-hidden="true" />
                <span>{wedding.texts.venue.otherAppsButton}</span>
              </button>
            </div>
          </div>
        </Reveal>

        {modalOpen && (
          <LocationModal
            open={modalOpen}
            onClose={() => {
              setModalOpen(false);
              setModalOverride(null);
            }}
            venueOverride={modalOverride}
          />
        )}
      </section>
    );
  }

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

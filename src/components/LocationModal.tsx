'use client';

import React, { useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { Check, Copy, ExternalLink, MapPin, Navigation, X } from 'lucide-react';
import {
  buildNavigationLinks,
  detectMobilePlatform,
  type MobilePlatform,
} from '@/lib/navigation';
import {
  getValidatedCoordinates,
  getVenueFullAddress,
  isTodoValue,
  parseCoordinate,
} from '@/lib/wedding-helpers';
import { useWeddingConfig } from '@/components/WeddingConfigContext';

const LeafletMap = dynamic(() => import('@/components/LeafletMap'), {
  ssr: false,
  loading: () => (
    <div className="flex h-60 w-full items-center justify-center rounded-xl border border-gold/40 bg-surface-alt text-xs text-ink-muted">
      Chargement de la carte…
    </div>
  ),
});

export interface LocationTarget {
  name: string;
  address?: string;
  landmark?: string;
  lat: number | string;
  lng: number | string;
  subtitle?: string;
}

interface LocationModalProps {
  open: boolean;
  onClose: () => void;
  venueOverride?: LocationTarget | null;
}

export function LocationModal({
  open,
  onClose,
  venueOverride = null,
}: LocationModalProps) {
  const wedding = useWeddingConfig();
  const [platform, setPlatform] = useState<MobilePlatform>('other');
  const [copied, setCopied] = useState(false);

  const resolvedVenue = useMemo(() => {
    if (venueOverride) {
      const latNum = parseCoordinate(venueOverride.lat);
      const lngNum = parseCoordinate(venueOverride.lng);
      const valid =
        latNum !== null &&
        lngNum !== null &&
        latNum >= -90 &&
        latNum <= 90 &&
        lngNum >= -180 &&
        lngNum <= 180
          ? { lat: latNum, lng: lngNum }
          : null;

      return {
        name: venueOverride.name,
        subtitle: venueOverride.subtitle,
        address: venueOverride.address ?? '',
        landmark: venueOverride.landmark ?? '',
        rawLat: venueOverride.lat,
        rawLng: venueOverride.lng,
        coords: valid,
      };
    }

    return {
      name: wedding.venue.name,
      subtitle: undefined,
      address: getVenueFullAddress(wedding),
      landmark: wedding.venue.landmark,
      rawLat: wedding.venue.lat,
      rawLng: wedding.venue.lng,
      coords: getValidatedCoordinates(wedding),
    };
  }, [venueOverride, wedding]);

  const showLandmark =
    Boolean(resolvedVenue.landmark) &&
    (isTodoValue(resolvedVenue.address) || !isTodoValue(resolvedVenue.landmark));

  useEffect(() => {
    setPlatform(detectMobilePlatform());
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  const navLinks = useMemo(
    () =>
      buildNavigationLinks({
        lat: resolvedVenue.coords ? resolvedVenue.coords.lat : resolvedVenue.rawLat,
        lng: resolvedVenue.coords ? resolvedVenue.coords.lng : resolvedVenue.rawLng,
        venueName: resolvedVenue.name,
        platform,
        labels: wedding.texts.venue.navApps,
      }),
    [platform, resolvedVenue, wedding.texts.venue.navApps]
  );

  if (!open) return null;

  const addressToCopy = [
    resolvedVenue.name,
    resolvedVenue.address,
    showLandmark ? resolvedVenue.landmark : '',
  ]
    .filter(Boolean)
    .join(' — ');

  const handleCopyAddress = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(addressToCopy);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = addressToCopy;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="location-modal-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[92svh] w-full max-w-md overflow-y-auto rounded-t-3xl border border-gold/60 bg-ivory p-5 shadow-2xl sm:rounded-3xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* En-tête modale */}
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-gold-dark" aria-hidden="true" />
            <div>
              <h3
                id="location-modal-title"
                className="font-serif text-2xl font-semibold text-accent"
              >
                {resolvedVenue.subtitle || wedding.texts.venue.modalTitle}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={wedding.texts.venue.closeModal}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-gold/50 bg-surface text-accent transition hover:bg-surface-alt"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Carte Leaflet ou état en attente des coordonnées exactes */}
        {resolvedVenue.coords ? (
          <LeafletMap
            lat={resolvedVenue.coords.lat}
            lng={resolvedVenue.coords.lng}
            venueName={resolvedVenue.name}
            address={resolvedVenue.address}
          />
        ) : (
          <div className="flex h-44 w-full flex-col items-center justify-center rounded-xl border border-dashed border-gold bg-surface-alt px-5 text-center">
            <MapPin className="mb-2 h-7 w-7 text-gold-dark" aria-hidden="true" />
            <p className="text-sm font-medium text-accent">
              {wedding.texts.venue.mapPendingCoords}
            </p>
            <p className="mt-1 text-xs text-ink-muted">
              {wedding.texts.venue.coordinatesLabel} : {String(resolvedVenue.rawLat)},{' '}
              {String(resolvedVenue.rawLng)}
            </p>
          </div>
        )}

        {/* Informations d'adresse et repère */}
        <div className="mt-4 rounded-xl border border-gold/40 bg-surface p-4 text-left">
          <p className="font-serif text-xl font-semibold text-accent">
            {resolvedVenue.name}
          </p>
          {resolvedVenue.address && (
            <p className="mt-1 text-sm text-ink-muted">{resolvedVenue.address}</p>
          )}
          {showLandmark && (
            <p className="mt-2 rounded-lg bg-ivory px-3 py-2 text-xs text-ink">
              <span className="font-semibold text-gold-dark">
                {wedding.texts.venue.landmarkLabel} :{' '}
              </span>
              {resolvedVenue.landmark}
            </p>
          )}
          {resolvedVenue.coords && (
            <p className="mt-2 font-mono text-xs text-ink-muted">
              {resolvedVenue.coords.lat.toFixed(5)}, {resolvedVenue.coords.lng.toFixed(5)}
            </p>
          )}

          <button
            type="button"
            onClick={handleCopyAddress}
            className="mt-3 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-gold bg-ivory px-4 py-2.5 text-sm font-medium text-accent transition hover:bg-surface-alt"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-accent" aria-hidden="true" />
                <span>{wedding.texts.venue.addressCopied}</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 text-gold-dark" aria-hidden="true" />
                <span>{wedding.texts.venue.copyAddress}</span>
              </>
            )}
          </button>
        </div>

        {/* Boutons de navigation (Google Maps, Waze, Apple Maps iOS, Android geo:) */}
        <div className="mt-5">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-gold-dark">
            {wedding.texts.venue.openInAppsTitle}
          </p>
          <div className="flex flex-col gap-2.5" data-testid="navigation-links">
            {navLinks.map((link) => (
              <a
                key={link.id}
                href={link.href}
                target={link.external ? '_blank' : undefined}
                rel={link.external ? 'noopener noreferrer' : undefined}
                data-nav-app={link.id}
                className="inline-flex min-h-[48px] w-full items-center justify-between rounded-xl bg-accent px-4 py-3 text-sm font-semibold text-ivory transition hover:bg-accent-dark focus:outline-none focus:ring-2 focus:ring-gold"
              >
                <span className="inline-flex items-center gap-2.5">
                  <Navigation className="h-4 w-4 text-gold-light" aria-hidden="true" />
                  <span>{link.label}</span>
                </span>
                <ExternalLink className="h-4 w-4 text-gold-light" aria-hidden="true" />
              </a>
            ))}
          </div>
          <p className="mt-3 text-center text-xs leading-relaxed text-ink-muted">
            {wedding.texts.venue.offlineNotice}
          </p>
        </div>
      </div>
    </div>
  );
}

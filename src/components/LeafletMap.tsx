'use client';

import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { getThemePalette } from '@/lib/wedding-helpers';
import { useWeddingConfig } from '@/components/WeddingConfigContext';

interface LeafletMapProps {
  lat: number;
  lng: number;
  venueName: string;
  address?: string;
}

export default function LeafletMap({
  lat,
  lng,
  venueName,
  address,
}: LeafletMapProps) {
  const wedding = useWeddingConfig();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [tileError, setTileError] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const palette = getThemePalette(wedding);
    let tileErrors = 0;

    const map = L.map(container, {
      center: [lat, lng],
      zoom: 16,
      scrollWheelZoom: false,
      attributionControl: true,
    });

    const tileLayer = L.tileLayer(
      'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
      {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap contributors',
      }
    );

    tileLayer.on('tileerror', () => {
      tileErrors += 1;
      if (tileErrors >= 3) {
        setTileError(true);
      }
    });

    tileLayer.addTo(map);

    // Marqueur SVG personnalisé assorti au thème (évite les icônes PNG cassées sous Next.js)
    const pinIcon = L.divIcon({
      className: 'wedding-map-pin',
      iconSize: [38, 48],
      iconAnchor: [19, 46],
      popupAnchor: [0, -44],
      html: `<svg width="38" height="48" viewBox="0 0 38 48" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M19 2C9.611 2 2 9.611 2 19C2 31.4 19 46 19 46C19 46 36 31.4 36 19C36 9.611 28.389 2 19 2Z" fill="${palette.accent}" stroke="${palette.gold}" stroke-width="2.5"/>
        <circle cx="19" cy="19" r="6.5" fill="${palette.background}" stroke="${palette.gold}" stroke-width="2"/>
      </svg>`,
    });

    const marker = L.marker([lat, lng], { icon: pinIcon }).addTo(map);
    const popupEl = document.createElement('div');
    const titleEl = document.createElement('strong');
    titleEl.textContent = venueName;
    popupEl.appendChild(titleEl);
    if (address) {
      const br = document.createElement('br');
      const addrEl = document.createElement('span');
      addrEl.textContent = address;
      popupEl.appendChild(br);
      popupEl.appendChild(addrEl);
    }
    marker.bindPopup(popupEl);

    // Recalcul propre après ouverture de la modale
    const timer = window.setTimeout(() => {
      map.invalidateSize();
    }, 150);

    return () => {
      window.clearTimeout(timer);
      map.remove();
    };
  }, [lat, lng, venueName, address, wedding]);

  return (
    <div className="relative h-60 w-full overflow-hidden rounded-xl border border-gold/45 bg-surface-alt">
      <div
        ref={containerRef}
        className="h-full w-full"
        aria-label={`Carte du lieu : ${venueName}`}
      />
      {tileError && (
        <div className="absolute inset-x-2 bottom-2 z-[400] rounded-lg border border-gold/60 bg-ivory/95 px-3 py-2 text-xs text-ink shadow-sm">
          {wedding.texts.venue.mapLoadError}
        </div>
      )}
    </div>
  );
}

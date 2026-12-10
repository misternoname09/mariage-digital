import { wedding, type WeddingConfig } from '@/config/wedding';
import { getValidatedCoordinates } from '@/lib/wedding-helpers';

export type MobilePlatform = 'ios' | 'android' | 'other';

export interface NavigationLink {
  id: string;
  label: string;
  href: string;
  external: boolean;
  platforms: MobilePlatform[];
}

export interface NavigationProvider {
  id: string;
  label: string;
  platforms: MobilePlatform[];
  external?: boolean;
  buildUrl: (params: { lat: string; lng: string; venueName: string }) => string;
}

export interface BuildNavigationLinksOptions {
  lat: number | string;
  lng: number | string;
  venueName: string;
  platform?: MobilePlatform;
  labels?: WeddingConfig['texts']['venue']['navApps'];
  /**
   * Extensible : ajouter ici une nouvelle application de localisation
   * sans modifier les composants UI.
   */
  extraProviders?: NavigationProvider[];
}

export function detectMobilePlatform(
  userAgent?: string,
  maxTouchPoints = 0
): MobilePlatform {
  const ua =
    userAgent ??
    (typeof navigator !== 'undefined' ? navigator.userAgent : '');
  const touchPoints =
    maxTouchPoints ||
    (typeof navigator !== 'undefined' ? navigator.maxTouchPoints ?? 0 : 0);

  if (/android/i.test(ua)) {
    return 'android';
  }
  if (/iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && touchPoints > 1)) {
    return 'ios';
  }
  return 'other';
}

export function formatCoordForUrl(value: number | string): string {
  if (typeof value === 'number') {
    return String(value);
  }
  return value.trim().replace(',', '.');
}

/**
 * Construit un lien universel Yango (Dakar / international) pré-rempli avec la destination GPS.
 */
export function buildYangoUrl(lat: number | string, lng: number | string): string {
  const la = formatCoordForUrl(lat);
  const lo = formatCoordForUrl(lng);
  return `https://yango.go.link/route?end-lat=${encodeURIComponent(la)}&end-lon=${encodeURIComponent(lo)}&adj_t=vokme8e_nd9s9z9&lang=fr`;
}

/**
 * Construit un lien de partage Google Maps pour copier / ouvrir rapidement le point exact.
 */
export function buildGoogleMapsShareUrl(lat: number | string, lng: number | string): string {
  const la = formatCoordForUrl(lat);
  const lo = formatCoordForUrl(lng);
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(la)},${encodeURIComponent(lo)}`;
}

/**
 * Construit les liens profonds vers Google Maps, Waze, Apple Maps (iOS/iPad)
 * et le sélecteur d'application GPS Android (`geo:`), plus tout fournisseur additionnel.
 */
export function buildNavigationLinks({
  lat,
  lng,
  venueName,
  platform = 'other',
  labels = wedding.texts.venue.navApps,
  extraProviders = [],
}: BuildNavigationLinksOptions): NavigationLink[] {
  const latStr = formatCoordForUrl(lat);
  const lngStr = formatCoordForUrl(lng);
  const encodedVenue = encodeURIComponent(venueName);

  const builtInProviders: NavigationProvider[] = [
    {
      id: 'google-maps',
      label: labels.googleMaps,
      platforms: ['ios', 'android', 'other'],
      external: true,
      buildUrl: ({ lat: la, lng: lo }) =>
        `https://www.google.com/maps/dir/?api=1&destination=${la},${lo}`,
    },
    {
      id: 'waze',
      label: labels.waze,
      platforms: ['ios', 'android', 'other'],
      external: true,
      buildUrl: ({ lat: la, lng: lo }) =>
        `https://waze.com/ul?ll=${la},${lo}&navigate=yes`,
    },
    {
      id: 'apple-maps',
      label: labels.appleMaps,
      platforms: ['ios'],
      external: true,
      buildUrl: ({ lat: la, lng: lo }) =>
        `https://maps.apple.com/?daddr=${la},${lo}&dirflg=d`,
    },
    {
      id: 'android-geo',
      label: labels.androidGeo,
      platforms: ['android'],
      external: false,
      buildUrl: ({ lat: la, lng: lo }) =>
        `geo:${la},${lo}?q=${la},${lo}(${encodedVenue})`,
    },
  ];

  const allProviders = [...builtInProviders, ...extraProviders];

  return allProviders
    .filter((provider) => provider.platforms.includes(platform))
    .map((provider) => ({
      id: provider.id,
      label: provider.label,
      href: provider.buildUrl({ lat: latStr, lng: lngStr, venueName }),
      external: provider.external ?? true,
      platforms: provider.platforms,
    }));
}

export function buildWeddingNavigationLinks(
  platform: MobilePlatform = 'other',
  config: WeddingConfig = wedding,
  extraProviders: NavigationProvider[] = []
): NavigationLink[] {
  const validated = getValidatedCoordinates(config);
  return buildNavigationLinks({
    lat: validated ? validated.lat : config.venue.lat,
    lng: validated ? validated.lng : config.venue.lng,
    venueName: config.venue.name,
    platform,
    labels: config.texts.venue.navApps,
    extraProviders,
  });
}

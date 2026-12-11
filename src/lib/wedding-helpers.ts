import { wedding, type ThemePalette, type WeddingConfig } from '@/config/wedding';

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_RE = /^(\d{2}):(\d{2})$/;

export function isTodoValue(value: unknown): boolean {
  if (typeof value === 'string') {
    return value.trim().length === 0 || value.trim().toUpperCase().startsWith('TODO_');
  }
  return value === null || value === undefined;
}

export function getThemePalette(config: WeddingConfig = wedding): ThemePalette {
  const base =
    config.theme.presets[config.theme.accentPreset] ??
    config.theme.presets['editorial-dusk'] ??
    config.theme.presets['ivory-royal'] ??
    config.theme.presets['deep-green'];
  return {
    ...base,
    ...(config.theme.customOverrides ?? {}),
  };
}

export function isEditorialDuskTheme(config: WeddingConfig = wedding): boolean {
  return config.theme.accentPreset === 'editorial-dusk';
}

export function isIvoryRoyalTheme(config: WeddingConfig = wedding): boolean {
  return config.theme.accentPreset === 'ivory-royal';
}

/**
 * Met en forme un prénom pour une typographie calligraphique (Great Vibes),
 * où les TOUT-MAJUSCULES perdent leur lisibilité : « BAMBA » -> « Bamba ».
 */
export function formatScriptName(name: string): string {
  const trimmed = name.trim();
  if (!trimmed || isTodoValue(trimmed)) return trimmed;
  const hasLower = /[a-zà-öø-ÿ]/.test(trimmed);
  if (hasLower) return trimmed;
  return trimmed
    .toLowerCase()
    .replace(/(^|[\s'-])([a-zà-öø-ÿ])/g, (_m, sep: string, ch: string) => sep + ch.toUpperCase());
}

/**
 * Formate un numéro WhatsApp (ex. 221781210104) pour l'affichage éditorial (+221 78 121 01 04).
 */
export function formatPhoneDisplay(raw: string): string {
  const digits = raw.replace(/[^\d]/g, '');
  if (digits.length === 12 && digits.startsWith('221')) {
    return `+221 ${digits.slice(3, 5)} ${digits.slice(5, 8)} ${digits.slice(8, 10)} ${digits.slice(10, 12)}`;
  }
  if (digits.length >= 10) {
    return `+${digits.slice(0, 3)} ${digits.slice(3).replace(/(\d{2})(?=\d)/g, '$1 ')}`.trim();
  }
  return raw.trim();
}

/**
 * Convertit une couleur hexadécimale (#RRGGBB ou #RGB) en triplets RGB « R G B »
 * pour permettre les modificateurs d'opacité Tailwind CSS (ex. bg-gold/40).
 */
export function hexToRgbChannels(hex: string): string {
  const clean = hex.trim().replace(/^#/, '');
  const expanded =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(expanded)) {
    return '0 0 0';
  }
  const r = parseInt(expanded.slice(0, 2), 16);
  const g = parseInt(expanded.slice(2, 4), 16);
  const b = parseInt(expanded.slice(4, 6), 16);
  return `${r} ${g} ${b}`;
}

export function getCoupleDisplayNames(config: WeddingConfig = wedding): string {
  return `${config.couple.partner1} & ${config.couple.partner2}`;
}

/**
 * Extrait les deux initiales pour le sceau de cire et la constellation étoilée.
 * Prend en priorité `couple.monogram` (ex. « A & B » ou « A B »), puis se replie sur les initiales des prénoms.
 */
export function getCoupleMonogramParts(config: WeddingConfig = wedding): {
  first: string;
  second: string;
  spaced: string;
  compact: string;
} {
  const rawCustom = config.couple.monogram?.trim() ?? '';
  if (rawCustom && !isTodoValue(rawCustom)) {
    const tokens = rawCustom
      .split(/[\s&+·/-]+/)
      .map((t) => t.trim())
      .filter(Boolean);
    if (tokens.length >= 2) {
      const first = tokens[0].toUpperCase();
      const second = tokens[1].toUpperCase();
      return {
        first,
        second,
        spaced: `${first} & ${second}`,
        compact: `${first}&${second}`,
      };
    }
    if (tokens.length === 1 && tokens[0].length === 2) {
      const first = tokens[0][0].toUpperCase();
      const second = tokens[0][1].toUpperCase();
      return {
        first,
        second,
        spaced: `${first} & ${second}`,
        compact: `${first}&${second}`,
      };
    }
  }

  const first = isTodoValue(config.couple.partner1)
    ? 'M'
    : config.couple.partner1.trim().charAt(0).toUpperCase();
  const second = isTodoValue(config.couple.partner2)
    ? 'M'
    : config.couple.partner2.trim().charAt(0).toUpperCase();
  return {
    first,
    second,
    spaced: `${first} & ${second}`,
    compact: `${first}&${second}`,
  };
}

export function getCoupleInitials(config: WeddingConfig = wedding): string {
  return getCoupleMonogramParts(config).spaced;
}

export function getWaxSealMonogram(config: WeddingConfig = wedding): string {
  return getCoupleMonogramParts(config).compact;
}

/**
 * Retourne l'URL publique configurée (config.siteUrl depuis /admin > NEXT_PUBLIC_SITE_URL > VERCEL_URL)
 * ou une URL de repli sûre pour éviter toute erreur lors du build Next.js.
 */
export function getSiteUrl(config: WeddingConfig = wedding): string {
  const candidates = [
    !isTodoValue(config.siteUrl) ? config.siteUrl : undefined,
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : undefined,
    process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
  ];

  for (const candidate of candidates) {
    if (!candidate) continue;
    const trimmed = candidate.trim().replace(/\/+$/, '');
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return parsed.origin + parsed.pathname.replace(/\/+$/, '');
      }
    } catch {
      // ignore invalid URL
    }
  }

  return 'http://localhost:3000';
}

export function getDisplaySiteUrl(config: WeddingConfig = wedding): string {
  if (!isTodoValue(config.siteUrl) && /^https?:\/\//i.test(config.siteUrl.trim())) {
    return config.siteUrl.trim().replace(/\/+$/, '');
  }
  const envUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (envUrl && /^https?:\/\//i.test(envUrl)) {
    return envUrl.replace(/\/+$/, '');
  }
  return config.siteUrl;
}

export function getMetadataBaseUrl(config: WeddingConfig = wedding): URL {
  return new URL(getSiteUrl(config));
}

export interface ParsedDateParts {
  year: number;
  month: number;
  day: number;
}

export interface ParsedTimeParts {
  hour: number;
  minute: number;
}

export function parseDateParts(dateStr: string): ParsedDateParts | null {
  const match = DATE_RE.exec(dateStr.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const check = new Date(Date.UTC(year, month - 1, day));
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    return null;
  }
  return { year, month, day };
}

export function parseTimeParts(timeStr: string): ParsedTimeParts | null {
  const match = TIME_RE.exec(timeStr.trim());
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour < 0 || hour > 23 || minute < 0 || minute > 59) return null;
  return { hour, minute };
}

/**
 * Calcule le décalage UTC (en millisecondes) d'un fuseau IANA pour une date donnée.
 */
function getTimeZoneOffsetMs(utcDate: Date, timeZone: string): number {
  try {
    const dtf = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hour12: false,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    const parts = dtf.formatToParts(utcDate);
    const map: Record<string, string> = {};
    for (const part of parts) {
      if (part.type !== 'literal') {
        map[part.type] = part.value;
      }
    }
    const hour = map.hour === '24' ? 0 : Number(map.hour);
    const asUtc = Date.UTC(
      Number(map.year),
      Number(map.month) - 1,
      Number(map.day),
      hour,
      Number(map.minute),
      Number(map.second)
    );
    return asUtc - utcDate.getTime();
  } catch {
    return 0;
  }
}

/**
 * Convertit une date + heure locale dans le fuseau horaire du mariage en instant UTC exact.
 */
export function buildZonedDate(
  dateStr: string,
  timeStr: string,
  timeZone: string
): Date | null {
  const dateParts = parseDateParts(dateStr);
  if (!dateParts) return null;
  const timeParts = parseTimeParts(timeStr) ?? { hour: 12, minute: 0 };

  const naiveUtc = new Date(
    Date.UTC(
      dateParts.year,
      dateParts.month - 1,
      dateParts.day,
      timeParts.hour,
      timeParts.minute,
      0
    )
  );
  const offset1 = getTimeZoneOffsetMs(naiveUtc, timeZone);
  const adjusted = new Date(naiveUtc.getTime() - offset1);
  const offset2 = getTimeZoneOffsetMs(adjusted, timeZone);
  return new Date(naiveUtc.getTime() - offset2);
}

export function getWeddingStartDate(config: WeddingConfig = wedding): Date | null {
  return buildZonedDate(config.event.date, config.event.startTime, config.event.timezone);
}

export function getWeddingEndDate(config: WeddingConfig = wedding): Date | null {
  const start = getWeddingStartDate(config);
  if (!start) return null;
  const endFromConfig = parseTimeParts(config.event.endTime)
    ? buildZonedDate(config.event.date, config.event.endTime, config.event.timezone)
    : null;

  if (endFromConfig && endFromConfig.getTime() > start.getTime()) {
    return endFromConfig;
  }
  return new Date(start.getTime() + config.event.defaultDurationHours * 60 * 60 * 1000);
}

export function capitalizeFirst(text: string): string {
  if (!text) return text;
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export interface FormattedWeddingDate {
  isValid: boolean;
  weekday: string;
  dayNumber: string;
  monthName: string;
  yearNumber: string;
  dayAndMonthYear: string;
  fullDate: string;
  shortDate: string;
}

export function formatWeddingDate(config: WeddingConfig = wedding): FormattedWeddingDate {
  const parts = parseDateParts(config.event.date);
  if (!parts) {
    return {
      isValid: false,
      weekday: '',
      dayNumber: '--',
      monthName: '---',
      yearNumber: '----',
      dayAndMonthYear: config.event.date,
      fullDate: config.event.date,
      shortDate: config.event.date,
    };
  }

  const middayUtc = new Date(Date.UTC(parts.year, parts.month - 1, parts.day, 12, 0, 0));
  const weekday = capitalizeFirst(
    new Intl.DateTimeFormat(config.locale, {
      weekday: 'long',
      timeZone: 'UTC',
    }).format(middayUtc)
  );
  const monthName = capitalizeFirst(
    new Intl.DateTimeFormat(config.locale, {
      month: 'long',
      timeZone: 'UTC',
    }).format(middayUtc)
  );
  const dayAndMonthYear = new Intl.DateTimeFormat(config.locale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(middayUtc);
  const shortDate = new Intl.DateTimeFormat(config.locale, {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(middayUtc);

  return {
    isValid: true,
    weekday,
    dayNumber: String(parts.day).padStart(2, '0'),
    monthName,
    yearNumber: String(parts.year),
    dayAndMonthYear,
    fullDate: `${weekday} ${dayAndMonthYear}`,
    shortDate,
  };
}

export function formatTimeDisplay(timeStr: string): string {
  const parts = parseTimeParts(timeStr);
  if (!parts) return timeStr;
  return `${String(parts.hour).padStart(2, '0')}h${String(parts.minute).padStart(2, '0')}`;
}

export function formatEditorialTime(timeStr: string): string {
  const parts = parseTimeParts(timeStr);
  if (!parts) return timeStr;
  if (parts.minute === 0) {
    return `${parts.hour} h`;
  }
  return `${parts.hour} h ${String(parts.minute).padStart(2, '0')}`;
}

export function formatDayAndMonthFrench(config: WeddingConfig = wedding): string {
  const parts = parseDateParts(config.event.date);
  if (!parts) return config.event.date;
  const middayUtc = new Date(Date.UTC(parts.year, parts.month - 1, parts.day, 12, 0, 0));
  return new Intl.DateTimeFormat(config.locale, {
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  }).format(middayUtc);
}

export function parseCoordinate(value: number | string): number | null {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null;
  }
  if (isTodoValue(value)) return null;
  const parsed = Number(value.replace(',', '.').trim());
  return Number.isFinite(parsed) ? parsed : null;
}

export function getValidatedCoordinates(
  config: WeddingConfig = wedding
): { lat: number; lng: number } | null {
  const lat = parseCoordinate(config.venue.lat);
  const lng = parseCoordinate(config.venue.lng);
  if (lat === null || lng === null) return null;
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null;
  return { lat, lng };
}

export function getVenueFullAddress(config: WeddingConfig = wedding): string {
  const segments = [config.venue.address, config.venue.city, config.venue.country].filter(
    (s) => s && s.trim().length > 0
  );
  const realSegments = segments.filter((s) => !isTodoValue(s));
  if (realSegments.length > 0) {
    return realSegments.join(', ');
  }
  return segments.join(', ');
}

export function getVenueCityCountry(config: WeddingConfig = wedding): string {
  const parts = [config.venue.city, config.venue.country].filter(Boolean);
  const realParts = parts.filter((p) => !isTodoValue(p));
  return realParts.length > 0 ? realParts.join(', ') : config.venue.city;
}

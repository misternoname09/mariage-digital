import { wedding, type WeddingConfig } from '@/config/wedding';
import {
  getCoupleDisplayNames,
  getSiteUrl,
  getValidatedCoordinates,
  getVenueFullAddress,
  getWeddingEndDate,
  getWeddingStartDate,
  isTodoValue,
} from '@/lib/wedding-helpers';

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function formatUtcForIcs(date: Date): string {
  return (
    date.getUTCFullYear().toString() +
    pad2(date.getUTCMonth() + 1) +
    pad2(date.getUTCDate()) +
    'T' +
    pad2(date.getUTCHours()) +
    pad2(date.getUTCMinutes()) +
    pad2(date.getUTCSeconds()) +
    'Z'
  );
}

function escapeIcsText(input: string): string {
  return input
    .replace(/\\/g, '\\\\')
    .replace(/\r\n|\r|\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

/**
 * Plie une ligne RFC 5545 à 75 octets maximum (CRLF + espace).
 */
function foldIcsLine(line: string): string {
  const maxLen = 73;
  if (line.length <= maxLen) return line;
  const chunks: string[] = [];
  let cursor = 0;
  while (cursor < line.length) {
    const size = cursor === 0 ? maxLen : maxLen - 1;
    chunks.push(line.slice(cursor, cursor + size));
    cursor += size;
  }
  return chunks.join('\r\n ');
}

function buildCalendarDescription(config: WeddingConfig): string {
  const lines: string[] = [];
  if (!isTodoValue(config.couple.invitationFormula)) {
    lines.push(config.couple.invitationFormula);
  }
  if (!isTodoValue(config.event.welcomeTime)) {
    lines.push(`${config.texts.dateTime.welcomeLabel} : ${config.event.welcomeTime}`);
  }
  if (!isTodoValue(config.event.startTime)) {
    lines.push(`${config.texts.dateTime.startLabel} : ${config.event.startTime}`);
  }
  if (!isTodoValue(config.venue.landmark)) {
    lines.push(`${config.texts.venue.landmarkLabel} : ${config.venue.landmark}`);
  }
  const siteUrl = getSiteUrl(config);
  lines.push(`Faire-part : ${siteUrl}`);
  return lines.join('\n');
}

/**
 * Génère un fichier calendrier RFC 5545 (.ics) compatible Android et iOS.
 */
export function buildWeddingIcs(config: WeddingConfig = wedding): string {
  const now = new Date();
  const start = getWeddingStartDate(config) ?? now;
  const end =
    getWeddingEndDate(config) ??
    new Date(start.getTime() + config.event.defaultDurationHours * 60 * 60 * 1000);

  const summary = `Mariage de ${getCoupleDisplayNames(config)}`;
  const venueAddress = getVenueFullAddress(config);
  const location = venueAddress
    ? `${config.venue.name}, ${venueAddress}`
    : config.venue.name;
  const description = buildCalendarDescription(config);
  const coords = getValidatedCoordinates(config);
  const siteUrl = getSiteUrl(config);

  const rawLines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Faire-part de Mariage Digital//FR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeIcsText(summary)}`,
    `X-WR-TIMEZONE:${escapeIcsText(config.event.timezone)}`,
    'BEGIN:VEVENT',
    `UID:mariage-${escapeIcsText(config.event.date)}@faire-part-digital`,
    `DTSTAMP:${formatUtcForIcs(now)}`,
    `DTSTART:${formatUtcForIcs(start)}`,
    `DTEND:${formatUtcForIcs(end)}`,
    `SUMMARY:${escapeIcsText(summary)}`,
    `LOCATION:${escapeIcsText(location)}`,
    `DESCRIPTION:${escapeIcsText(description)}`,
    `URL:${siteUrl}`,
    ...(coords ? [`GEO:${coords.lat};${coords.lng}`] : []),
    'STATUS:CONFIRMED',
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeIcsText(summary)}`,
    'TRIGGER:-P1D',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  return rawLines.map(foldIcsLine).join('\r\n') + '\r\n';
}

/**
 * Construit le lien Google Agenda prêt à l'emploi.
 */
export function buildGoogleCalendarUrl(config: WeddingConfig = wedding): string {
  const start = getWeddingStartDate(config);
  const end = getWeddingEndDate(config);
  const summary = `Mariage de ${getCoupleDisplayNames(config)}`;
  const venueAddress = getVenueFullAddress(config);
  const location = venueAddress
    ? `${config.venue.name}, ${venueAddress}`
    : config.venue.name;

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: summary,
    details: buildCalendarDescription(config),
    location,
    ctz: config.event.timezone,
  });

  if (start && end) {
    params.set('dates', `${formatUtcForIcs(start)}/${formatUtcForIcs(end)}`);
  }

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

import { wedding, type WeddingConfig } from '@/config/wedding';
import {
  formatTimeDisplay,
  formatWeddingDate,
  getCoupleDisplayNames,
  getDisplaySiteUrl,
  isTodoValue,
} from '@/lib/wedding-helpers';

/**
 * Génère le texte d'annonce WhatsApp avec l'URL toujours en dernière ligne.
 */
export function buildWhatsAppAnnouncement(
  config: WeddingConfig = wedding,
  overrideUrl?: string
): string {
  const formattedDate = formatWeddingDate(config);
  const dateSegment = formattedDate.isValid
    ? `${formattedDate.weekday} ${formattedDate.dayAndMonthYear}`
    : config.event.date;
  const timeSegment = formatTimeDisplay(config.event.startTime);
  const url = (overrideUrl ?? getDisplaySiteUrl(config)).trim();
  const invitationFormula = config.couple.invitationFormula.trim();

  if (invitationFormula && !isTodoValue(invitationFormula)) {
    return `${invitationFormula}\n${url}`;
  }

  return [
    config.texts.whatsappAnnouncement.header,
    '',
    `💍 ${getCoupleDisplayNames(config)}`,
    `📅 ${dateSegment} · ${timeSegment}`,
    `📍 ${config.venue.name}, ${config.venue.city}`,
    '',
    config.texts.whatsappAnnouncement.ctaLine,
    url,
  ].join('\n');
}

export function buildWhatsAppShareUrl(
  config: WeddingConfig = wedding,
  overrideUrl?: string
): string {
  const text = buildWhatsAppAnnouncement(config, overrideUrl);
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function sanitizeWhatsAppPhone(phone: string): string {
  return phone.replace(/[^\d]/g, '');
}

export function buildWhatsAppUrlForPhone(
  phone: string,
  config: WeddingConfig = wedding
): string | null {
  if (isTodoValue(phone)) {
    return null;
  }
  const cleanPhone = sanitizeWhatsAppPhone(phone);
  if (cleanPhone.length < 7) {
    return null;
  }
  const text = `${config.texts.practical.whatsappPrefill} ${getCoupleDisplayNames(config)}.`;
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
}

export function buildDirectCallUrl(phone: string): string | null {
  if (isTodoValue(phone)) {
    return null;
  }
  const cleanPhone = sanitizeWhatsAppPhone(phone);
  if (cleanPhone.length < 7) {
    return null;
  }
  return `tel:+${cleanPhone}`;
}

export function buildCoordinatorWhatsAppUrl(
  config: WeddingConfig = wedding
): string | null {
  return buildWhatsAppUrlForPhone(config.coordinator.whatsapp, config);
}

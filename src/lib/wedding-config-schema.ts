import { z } from 'zod';
import { wedding, type WeddingConfig } from '@/config/wedding';
import { isTodoValue } from '@/lib/wedding-helpers';

const coordSchema = z.union([z.number(), z.string().trim().max(40)]);

const scheduleStepSchema = z.object({
  date: z.string().trim().max(40).optional(),
  time: z.string().trim().max(40),
  title: z.string().trim().min(1, 'Titre requis').max(140),
  location: z.string().trim().max(160).default(''),
  description: z.string().trim().max(400).optional(),
  address: z.string().trim().max(260).optional(),
  landmark: z.string().trim().max(260).optional(),
  lat: coordSchema.optional(),
  lng: coordSchema.optional(),
});

const giftMethodSchema = z.object({
  provider: z.string().trim().min(1).max(60),
  details: z.string().trim().min(1).max(160),
});

const guestEntrySchema = z.object({
  displayName: z.string().trim().min(1).max(120),
  greeting: z.string().trim().max(160).optional(),
  maxGuests: z.coerce.number().int().min(1).max(20).optional(),
});

export const weddingOverridesSchema = z.object({
  siteUrl: z.string().trim().max(260).optional(),
  couple: z
    .object({
      partner1: z.string().trim().min(1).max(80).optional(),
      partner2: z.string().trim().min(1).max(80).optional(),
      monogram: z.string().trim().max(24).optional(),
      familiesLabel: z.string().trim().max(180).optional(),
      familyDua: z.string().trim().max(400).optional(),
      invocation: z.string().trim().max(160).optional(),
      invitationFormula: z.string().trim().max(2000).optional(),
      photoAlt: z.string().trim().max(140).optional(),
    })
    .optional(),
  event: z
    .object({
      date: z.string().trim().max(40).optional(),
      welcomeTime: z.string().trim().max(40).optional(),
      startTime: z.string().trim().max(40).optional(),
      endTime: z.string().trim().max(40).optional(),
      timezone: z.string().trim().min(1).max(80).optional(),
      defaultDurationHours: z.coerce.number().int().min(1).max(24).optional(),
    })
    .optional(),
  venue: z
    .object({
      name: z.string().trim().max(160).optional(),
      address: z.string().trim().max(260).optional(),
      city: z.string().trim().max(100).optional(),
      country: z.string().trim().max(100).optional(),
      lat: coordSchema.optional(),
      lng: coordSchema.optional(),
      landmark: z.string().trim().max(300).optional(),
    })
    .optional(),
  schedule: z.array(scheduleStepSchema).max(20).optional(),
  practicalInfo: z
    .object({
      enabled: z.boolean().optional(),
      dressCode: z.string().trim().max(400).optional(),
      dressCodeColors: z.array(z.string().trim().max(30)).max(8).optional(),
      accommodation: z.string().trim().max(500).optional(),
      transport: z.string().trim().max(500).optional(),
      parking: z.string().trim().max(500).optional(),
      notes: z.string().trim().max(600).optional(),
    })
    .optional(),
  gifts: z
    .object({
      enabled: z.boolean().optional(),
      message: z.string().trim().max(500).optional(),
      methods: z.array(giftMethodSchema).max(8).optional(),
    })
    .optional(),
  coordinator: z
    .object({
      name: z.string().trim().max(120).optional(),
      whatsapp: z.string().trim().max(40).optional(),
      role: z.string().trim().max(80).optional(),
      secondaryName: z.string().trim().max(120).optional(),
      secondaryWhatsapp: z.string().trim().max(40).optional(),
      secondaryRole: z.string().trim().max(80).optional(),
      thirdName: z.string().trim().max(120).optional(),
      thirdWhatsapp: z.string().trim().max(40).optional(),
      thirdRole: z.string().trim().max(80).optional(),
      fourthName: z.string().trim().max(120).optional(),
      fourthWhatsapp: z.string().trim().max(40).optional(),
      fourthRole: z.string().trim().max(80).optional(),
      fifthName: z.string().trim().max(120).optional(),
      fifthWhatsapp: z.string().trim().max(40).optional(),
      fifthRole: z.string().trim().max(80).optional(),
      sixthName: z.string().trim().max(120).optional(),
      sixthWhatsapp: z.string().trim().max(40).optional(),
      sixthRole: z.string().trim().max(80).optional(),
    })
    .optional(),
  rsvp: z
    .object({
      deadline: z.string().trim().max(80).optional(),
      maxGuests: z.coerce.number().int().min(1).max(20).optional(),
      askPhone: z.boolean().optional(),
    })
    .optional(),
  theme: z
    .object({
      accentPreset: z
        .enum(['editorial-dusk', 'ivory-royal', 'deep-green', 'burgundy'])
        .optional(),
    })
    .optional(),
  experience: z
    .object({
      envelopeEnabled: z.boolean().optional(),
      scratchDateEnabled: z.boolean().optional(),
      musicEnabled: z.boolean().optional(),
      musicUrl: z.string().trim().max(400).optional(),
      inlineMapEnabled: z.boolean().optional(),
    })
    .optional(),
  guests: z.record(z.string().trim().min(1).max(64), guestEntrySchema).optional(),
});

export type WeddingOverrides = z.infer<typeof weddingOverridesSchema>;

export function mergeWeddingConfig(
  base: WeddingConfig = wedding,
  overrides?: WeddingOverrides | null
): WeddingConfig {
  if (!overrides) return base;

  return {
    ...base,
    siteUrl: overrides.siteUrl !== undefined ? overrides.siteUrl : base.siteUrl,
    couple: {
      ...base.couple,
      ...(overrides.couple ?? {}),
    },
    event: {
      ...base.event,
      ...(overrides.event ?? {}),
    },
    venue: {
      ...base.venue,
      ...(overrides.venue ?? {}),
    },
    schedule: overrides.schedule ?? base.schedule,
    practicalInfo: {
      ...base.practicalInfo,
      ...(overrides.practicalInfo ?? {}),
    },
    gifts: {
      ...base.gifts,
      ...(overrides.gifts ?? {}),
    },
    coordinator: {
      ...base.coordinator,
      ...(overrides.coordinator ?? {}),
    },
    rsvp: {
      ...base.rsvp,
      ...(overrides.rsvp ?? {}),
    },
    theme: {
      ...base.theme,
      accentPreset: overrides.theme?.accentPreset ?? base.theme.accentPreset,
    },
    experience: {
      ...base.experience,
      ...(overrides.experience ?? {}),
    },
    guests: overrides.guests ?? base.guests,
  };
}

export interface RemainingTodoItem {
  key: string;
  label: string;
  blocking: boolean;
}

export function listRemainingTodos(
  config: WeddingConfig,
  hasCouplePhoto: boolean
): RemainingTodoItem[] {
  const items: RemainingTodoItem[] = [];

  if (isTodoValue(config.couple.partner1) || isTodoValue(config.couple.partner2)) {
    items.push({ key: 'couple', label: 'Prénoms des deux mariés', blocking: true });
  }
  if (isTodoValue(config.event.date)) {
    items.push({ key: 'date', label: 'Date de la cérémonie', blocking: true });
  }
  if (isTodoValue(config.event.startTime) || isTodoValue(config.event.welcomeTime)) {
    items.push({ key: 'time', label: 'Heures d’accueil et de début', blocking: true });
  }
  if (isTodoValue(config.venue.name) || isTodoValue(config.venue.city)) {
    items.push({ key: 'venue', label: 'Nom et ville du lieu', blocking: true });
  }
  if (isTodoValue(String(config.venue.lat)) || isTodoValue(String(config.venue.lng))) {
    items.push({ key: 'coords', label: 'Coordonnées GPS exactes (latitude / longitude)', blocking: true });
  }
  if (!hasCouplePhoto) {
    items.push({ key: 'photo', label: 'Photo HD des mariés', blocking: true });
  }
  if (isTodoValue(config.siteUrl) && !process.env.NEXT_PUBLIC_SITE_URL) {
    items.push({ key: 'url', label: 'URL publique HTTPS du site', blocking: true });
  }
  if (isTodoValue(config.coordinator.whatsapp)) {
    items.push({ key: 'coordinator', label: 'Numéro WhatsApp du coordinateur', blocking: false });
  }
  if (config.schedule.some((s) => isTodoValue(s.title) || isTodoValue(s.time))) {
    items.push({ key: 'schedule', label: 'Programme de la journée', blocking: false });
  }
  if (isTodoValue(config.couple.invitationFormula)) {
    items.push({ key: 'formula', label: 'Formule d’invitation (familles / parents)', blocking: false });
  }
  if (isTodoValue(config.rsvp.deadline)) {
    items.push({ key: 'rsvp-deadline', label: 'Date limite de confirmation RSVP', blocking: false });
  }

  return items;
}

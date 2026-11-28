import { z } from 'zod';
import { wedding } from '@/config/wedding';

export function createRsvpSchema(maxGuests: number = wedding.rsvp.maxGuests) {
  const safeMax = Math.max(1, maxGuests);
  return z
    .object({
      fullName: z
        .string({ required_error: 'Merci d’indiquer votre nom.' })
        .trim()
        .min(2, 'Veuillez saisir au moins 2 caractères.')
        .max(120, 'Le nom ne peut pas dépasser 120 caractères.'),
      attending: z.boolean({
        required_error: 'Merci d’indiquer si vous serez présent(e).',
      }),
      guestsCount: z
        .coerce.number()
        .int('Le nombre de personnes doit être un entier.')
        .min(0)
        .max(safeMax, `Maximum ${safeMax} personnes par réponse.`),
      phone: z
        .string()
        .trim()
        .max(30, 'Numéro de téléphone trop long.')
        .refine(
          (val) => val === '' || /^[+\d\s().-]{6,30}$/.test(val),
          'Format de téléphone invalide.'
        )
        .optional()
        .default(''),
      message: z
        .string()
        .trim()
        .max(500, 'Votre message ne peut pas dépasser 500 caractères.')
        .optional()
        .default(''),
      inviteCode: z
        .string()
        .trim()
        .max(64)
        .optional()
        .default(''),
      /** Champ piège anti-spam (honeypot) : doit rester vide */
      website: z.string().max(200).optional().default(''),
    })
    .transform((data) => ({
      ...data,
      guestsCount: data.attending ? Math.max(1, data.guestsCount) : 0,
    }));
}

export const rsvpSchema = createRsvpSchema();

export type RsvpPayload = z.infer<typeof rsvpSchema>;

export function normalizeGuestName(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Protège les cellules CSV contre l'injection de formules (=, +, -, @, tab, CR).
 */
export function escapeCsvCell(value: string | number | boolean | null | undefined): string {
  const raw = value === null || value === undefined ? '' : String(value);
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  const escaped = safe.replace(/"/g, '""');
  return `"${escaped}"`;
}

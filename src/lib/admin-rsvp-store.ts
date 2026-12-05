import type { SupabaseClient } from '@supabase/supabase-js';
import {
  getMockRsvpStore,
  getSupabaseAdmin,
  isMockModeEnabled,
  type RsvpRecord,
} from '@/lib/supabase-admin';

export type PublicRsvpRow = Omit<RsvpRecord, 'ip_hash' | 'normalized_name'>;

export interface AdminRsvpSummaryData {
  totalResponses: number;
  attendingResponses: number;
  declinedResponses: number;
  totalGuestsConfirmed: number;
  publishedWishes: number;
}

export interface AdminRsvpListResult {
  responses: PublicRsvpRow[];
  summary: AdminRsvpSummaryData;
  storage: 'supabase' | 'demo';
  error?: string;
}

export const RSVP_SELECT_FIELDS =
  'id, full_name, attending, guests_count, phone, message, invite_code, is_published_wish, created_at';

export function buildRsvpSummary(rows: PublicRsvpRow[]): AdminRsvpSummaryData {
  let attendingResponses = 0;
  let declinedResponses = 0;
  let totalGuestsConfirmed = 0;
  let publishedWishes = 0;

  for (const r of rows) {
    if (r.attending) {
      attendingResponses += 1;
      totalGuestsConfirmed += r.guests_count;
    } else {
      declinedResponses += 1;
    }
    if (r.is_published_wish) {
      publishedWishes += 1;
    }
  }

  return {
    totalResponses: rows.length,
    attendingResponses,
    declinedResponses,
    totalGuestsConfirmed,
    publishedWishes,
  };
}

export async function fetchAdminRsvpList(
  authenticatedClient?: SupabaseClient | null
): Promise<AdminRsvpListResult> {
  const supabase = authenticatedClient ?? getSupabaseAdmin();

  if (supabase) {
    const { data, error } = await supabase
      .from('rsvp')
      .select(RSVP_SELECT_FIELDS)
      .order('created_at', { ascending: false });

    if (error) {
      return {
        responses: [],
        summary: buildRsvpSummary([]),
        storage: 'supabase',
        error: `Erreur Supabase : ${error.message}`,
      };
    }
    const rows = (data ?? []) as PublicRsvpRow[];
    return {
      responses: rows,
      summary: buildRsvpSummary(rows),
      storage: 'supabase',
    };
  }

  if (isMockModeEnabled()) {
    const rows = [...getMockRsvpStore()]
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .map(
        ({
          id,
          full_name,
          attending,
          guests_count,
          phone,
          message,
          invite_code,
          is_published_wish,
          created_at,
        }) => ({
          id,
          full_name,
          attending,
          guests_count,
          phone,
          message,
          invite_code,
          is_published_wish: Boolean(is_published_wish),
          created_at,
        })
      );

    return {
      responses: rows,
      summary: buildRsvpSummary(rows),
      storage: 'demo',
    };
  }

  return {
    responses: [],
    summary: buildRsvpSummary([]),
    storage: 'demo',
    error: 'Supabase non configuré.',
  };
}

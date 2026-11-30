import { cache } from 'react';
import {
  getMockRsvpStore,
  getSupabaseAdmin,
  isMockModeEnabled,
} from '@/lib/supabase-admin';

export interface PublishedWish {
  id: string;
  full_name: string;
  message: string;
  created_at: string;
}

/**
 * Retourne uniquement les vœux explicitement approuvés par l'organisateur dans /admin
 * (sans jamais exposer téléphones, nombre d'invités ni réponses non publiées).
 */
export const getPublishedWishes = cache(async (): Promise<PublishedWish[]> => {
  const supabase = getSupabaseAdmin();

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('rsvp')
        .select('id, full_name, message, created_at')
        .eq('is_published_wish', true)
        .not('message', 'is', null)
        .order('created_at', { ascending: false })
        .limit(24);

      if (error || !data) return [];
      return (data as PublishedWish[]).filter(
        (row) => typeof row.message === 'string' && row.message.trim().length > 0
      );
    } catch {
      return [];
    }
  }

  if (isMockModeEnabled()) {
    return getMockRsvpStore()
      .filter(
        (row) =>
          Boolean(row.is_published_wish) &&
          typeof row.message === 'string' &&
          row.message.trim().length > 0
      )
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .slice(0, 24)
      .map((row) => ({
        id: row.id,
        full_name: row.full_name,
        message: row.message as string,
        created_at: row.created_at,
      }));
  }

  return [];
});

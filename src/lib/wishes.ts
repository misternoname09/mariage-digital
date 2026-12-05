import { cache } from 'react';
import { unstable_cache } from 'next/cache';
import {
  getMockRsvpStore,
  getSupabaseAdmin,
  isMockModeEnabled,
  isSupabaseConfigured,
} from '@/lib/supabase-admin';
import { WEDDING_WISHES_CACHE_TAG } from '@/lib/wedding-store';

export interface PublishedWish {
  id: string;
  full_name: string;
  message: string;
  created_at: string;
}

const getCachedSupabaseWishes = unstable_cache(
  async (): Promise<PublishedWish[]> => {
    const supabase = getSupabaseAdmin();
    if (!supabase) return [];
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
  },
  ['wedding-published-wishes-v1'],
  {
    tags: [WEDDING_WISHES_CACHE_TAG],
    revalidate: 60,
  }
);

/**
 * Retourne uniquement les vœux explicitement approuvés par l'organisateur dans /admin
 * (mis en cache inter-requêtes sur Vercel et invalidés instantanément dès modération).
 */
export const getPublishedWishes = cache(async (): Promise<PublishedWish[]> => {
  if (isSupabaseConfigured()) {
    return getCachedSupabaseWishes();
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

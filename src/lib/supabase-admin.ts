import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export interface RsvpRecord {
  id: string;
  full_name: string;
  normalized_name: string;
  attending: boolean;
  guests_count: number;
  phone: string | null;
  message: string | null;
  invite_code: string | null;
  ip_hash: string;
  created_at: string;
}

let cachedClient: SupabaseClient | null = null;

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.SUPABASE_URL?.trim() &&
      process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  );
}

export function isMockModeEnabled(): boolean {
  if (process.env.RSVP_MOCK_MODE === 'true') {
    return true;
  }
  return !isSupabaseConfigured() && process.env.NODE_ENV !== 'production';
}

/**
 * Client Supabase strictement côté serveur (clé service_role jamais exposée au navigateur).
 */
export function getSupabaseAdmin(): SupabaseClient | null {
  if (!isSupabaseConfigured()) {
    return null;
  }
  if (!cachedClient) {
    cachedClient = createClient(
      process.env.SUPABASE_URL!.trim(),
      process.env.SUPABASE_SERVICE_ROLE_KEY!.trim(),
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    );
  }
  return cachedClient;
}

/** Stockage mémoire réservé au mode aperçu local / tests Playwright sans Supabase. */
const globalStore = globalThis as unknown as { __weddingRsvpMockStore?: RsvpRecord[] };

export function getMockRsvpStore(): RsvpRecord[] {
  if (!globalStore.__weddingRsvpMockStore) {
    globalStore.__weddingRsvpMockStore = [];
  }
  return globalStore.__weddingRsvpMockStore;
}

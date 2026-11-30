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
  is_published_wish?: boolean;
  ip_hash: string;
  created_at: string;
}

let cachedClient: SupabaseClient | null = null;
let cachedKeyFingerprint = '';
let warnedBadKey = false;

function getServerSupabaseUrl(): string | null {
  const url =
    process.env.SUPABASE_URL?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  return url || null;
}

function isNonSecretSupabaseKey(key: string): boolean {
  if (key.startsWith('sb_publishable_')) {
    return true;
  }
  // Vérifie si un JWT legacy porte le rôle « anon » au lieu de « service_role »
  const parts = key.split('.');
  if (parts.length === 3) {
    try {
      const payload = JSON.parse(
        Buffer.from(parts[1], 'base64url').toString('utf8')
      ) as { role?: string };
      if (payload.role === 'anon') {
        return true;
      }
    } catch {
      // pas un JWT classique
    }
  }
  return false;
}

function getServerSupabaseSecretKey(): string | null {
  // Prend en charge la nouvelle clé secrète (`SUPABASE_SECRET_KEY`, format sb_secret_...)
  // ainsi que la clé legacy (`SUPABASE_SERVICE_ROLE_KEY`).
  const key =
    process.env.SUPABASE_SECRET_KEY?.trim() ||
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!key) return null;

  if (isNonSecretSupabaseKey(key)) {
    if (!warnedBadKey) {
      warnedBadKey = true;
      console.warn(
        '[Supabase] SUPABASE_SECRET_KEY contient une clé publique (sb_publishable_ / anon) au lieu d’une clé secrète (sb_secret_... ou service_role). Vérifiez .env.local > Settings > API Keys.'
      );
    }
    return null;
  }

  return key;
}

export function isSupabaseConfigured(): boolean {
  return Boolean(getServerSupabaseUrl() && getServerSupabaseSecretKey());
}

export function isMockModeEnabled(): boolean {
  if (process.env.RSVP_MOCK_MODE === 'true') {
    return true;
  }
  return !isSupabaseConfigured() && process.env.NODE_ENV !== 'production';
}

/**
 * Client Supabase strictement côté serveur (clé secrète / service_role jamais exposée au navigateur).
 */
export function getSupabaseAdmin(): SupabaseClient | null {
  const url = getServerSupabaseUrl();
  const key = getServerSupabaseSecretKey();
  if (!url || !key) {
    return null;
  }
  const fingerprint = `${url}::${key.slice(0, 12)}`;
  if (!cachedClient || cachedKeyFingerprint !== fingerprint) {
    cachedClient = createClient(url, key, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });
    cachedKeyFingerprint = fingerprint;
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

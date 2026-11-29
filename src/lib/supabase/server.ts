import { createServerClient } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import { getSupabasePublicEnv } from '@/lib/supabase/env';

/**
 * Client Supabase côté serveur (Server Components et Route Handlers Next.js 14).
 * Les cookies rafraîchis sont écrits par `src/middleware.ts`.
 */
export function createSupabaseServerClient(): SupabaseClient | null {
  const env = getSupabasePublicEnv();
  if (!env) return null;

  const cookieStore = cookies();

  return createServerClient(env.url, env.publishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Appelé depuis un Server Component : le middleware rafraîchit déjà les cookies.
        }
      },
    },
  });
}

export interface VerifiedAdminSession {
  authenticated: boolean;
  isAdmin: boolean;
  email: string | null;
  userId: string | null;
  supabase: SupabaseClient | null;
}

/**
 * Vérifie cryptographiquement le JWT via `supabase.auth.getClaims()` (jamais `getSession()`),
 * et contrôle le rôle admin dans `app_metadata` (jamais `user_metadata`, modifiable par l'utilisateur).
 */
export async function getVerifiedSupabaseAdminSession(): Promise<VerifiedAdminSession> {
  const supabase = createSupabaseServerClient();
  if (!supabase) {
    return {
      authenticated: false,
      isAdmin: false,
      email: null,
      userId: null,
      supabase: null,
    };
  }

  const { data, error } = await supabase.auth.getClaims();
  const claims = data?.claims as
    | {
        sub?: string;
        email?: string;
        app_metadata?: { role?: string };
      }
    | undefined;

  if (error || !claims?.sub) {
    return {
      authenticated: false,
      isAdmin: false,
      email: null,
      userId: null,
      supabase,
    };
  }

  const isAdmin = claims.app_metadata?.role === 'admin';

  return {
    authenticated: true,
    isAdmin,
    email: typeof claims.email === 'string' ? claims.email : null,
    userId: claims.sub,
    supabase,
  };
}

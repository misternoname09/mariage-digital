'use client';

import { createBrowserClient } from '@supabase/ssr';
import { getSupabasePublicEnv } from '@/lib/supabase/env';

/**
 * Client Supabase côté navigateur (clé publishable uniquement, jamais de clé secrète).
 */
export function createSupabaseBrowserClient() {
  const env = getSupabasePublicEnv();
  if (!env) {
    return null;
  }
  return createBrowserClient(env.url, env.publishableKey);
}

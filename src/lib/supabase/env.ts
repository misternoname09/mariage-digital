export interface SupabasePublicEnv {
  url: string;
  publishableKey: string;
}

/**
 * Lit les variables publiques Supabase (URL + clé publishable sb_publishable_... ou anon legacy).
 * Retourne null si Supabase Auth n'est pas configuré dans l'environnement courant.
 */
export function getSupabasePublicEnv(): SupabasePublicEnv | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const publishableKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (!url || !publishableKey) {
    return null;
  }
  return { url, publishableKey };
}

export function isSupabaseAuthEnabled(): boolean {
  return getSupabasePublicEnv() !== null;
}

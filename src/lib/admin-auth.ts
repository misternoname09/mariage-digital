import crypto from 'node:crypto';
import type { SupabaseClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import { isSupabaseAuthEnabled } from '@/lib/supabase/env';
import { getVerifiedSupabaseAdminSession } from '@/lib/supabase/server';

export const ADMIN_COOKIE_NAME = 'wedding_admin_session';
const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60; // 7 jours
const DEV_FALLBACK_PASSWORD = 'admin';

function getConfiguredAdminSecret(): string | null {
  const adminPwd = process.env.ADMIN_PASSWORD?.trim();
  if (adminPwd) return adminPwd;
  const exportSecret = process.env.RSVP_EXPORT_SECRET?.trim();
  if (exportSecret) return exportSecret;
  return null;
}

export function isDevFallbackPasswordActive(): boolean {
  return (
    !isSupabaseAuthEnabled() &&
    !getConfiguredAdminSecret() &&
    process.env.NODE_ENV !== 'production'
  );
}

export function isAdminAuthConfigured(): boolean {
  return (
    isSupabaseAuthEnabled() ||
    Boolean(getConfiguredAdminSecret()) ||
    isDevFallbackPasswordActive()
  );
}

function getEffectiveSecret(): string | null {
  return (
    getConfiguredAdminSecret() ??
    (isDevFallbackPasswordActive() ? DEV_FALLBACK_PASSWORD : null)
  );
}

function sha256(value: string): Buffer {
  return crypto.createHash('sha256').update(value, 'utf8').digest();
}

export function verifyAdminPassword(candidate: string): boolean {
  const secret = getEffectiveSecret();
  if (!secret || !candidate) return false;
  return crypto.timingSafeEqual(sha256(candidate), sha256(secret));
}

function signPayload(payload: string, secret: string): string {
  return crypto
    .createHmac('sha256', `wedding-admin-cookie:${secret}`)
    .update(payload)
    .digest('base64url');
}

export function createAdminSessionToken(): string | null {
  const secret = getEffectiveSecret();
  if (!secret) return null;
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const nonce = crypto.randomBytes(12).toString('base64url');
  const payload = `${exp}.${nonce}`;
  const signature = signPayload(payload, secret);
  return `${payload}.${signature}`;
}

export function verifyAdminSessionToken(token: string | undefined | null): boolean {
  const secret = getEffectiveSecret();
  if (!secret || !token) return false;

  const parts = token.split('.');
  if (parts.length !== 3) return false;
  const [expStr, nonce, providedSig] = parts;
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) {
    return false;
  }

  const expectedSig = signPayload(`${expStr}.${nonce}`, secret);
  const a = Buffer.from(providedSig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function getAdminCookieOptions() {
  return {
    name: ADMIN_COOKIE_NAME,
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  };
}

export interface AdminAccessResult {
  authorized: boolean;
  authenticated: boolean;
  forbidden: boolean;
  mode: 'supabase' | 'local';
  email: string | null;
  supabaseClient: SupabaseClient | null;
}

/**
 * Vérifie l'accès administrateur :
 * 1. En-tête `Authorization: Bearer <ADMIN_PASSWORD | RSVP_EXPORT_SECRET>` (pour scripts/CI).
 * 2. Si Supabase Auth est configuré : vérification cryptographique `getClaims()` + `app_metadata.role === 'admin'`.
 * 3. Sinon (mode local / tests Playwright sans Supabase) : cookie HttpOnly signé HMAC.
 */
export async function verifyAdminAccess(
  request?: Request
): Promise<AdminAccessResult> {
  if (request) {
    const authHeader = request.headers.get('authorization') ?? '';
    if (authHeader.startsWith('Bearer ')) {
      const provided = authHeader.slice('Bearer '.length).trim();
      if (verifyAdminPassword(provided)) {
        return {
          authorized: true,
          authenticated: true,
          forbidden: false,
          mode: isSupabaseAuthEnabled() ? 'supabase' : 'local',
          email: null,
          supabaseClient: null,
        };
      }
    }
  }

  if (isSupabaseAuthEnabled()) {
    const session = await getVerifiedSupabaseAdminSession();
    return {
      authorized: session.authenticated && session.isAdmin,
      authenticated: session.authenticated,
      forbidden: session.authenticated && !session.isAdmin,
      mode: 'supabase',
      email: session.email,
      supabaseClient: session.isAdmin ? session.supabase : null,
    };
  }

  let cookieValid = false;
  try {
    const token = cookies().get(ADMIN_COOKIE_NAME)?.value;
    cookieValid = verifyAdminSessionToken(token);
  } catch {
    cookieValid = false;
  }

  return {
    authorized: cookieValid,
    authenticated: cookieValid,
    forbidden: false,
    mode: 'local',
    email: null,
    supabaseClient: null,
  };
}

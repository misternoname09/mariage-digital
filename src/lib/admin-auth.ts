import crypto from 'node:crypto';
import { cookies } from 'next/headers';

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
  return !getConfiguredAdminSecret() && process.env.NODE_ENV !== 'production';
}

export function isAdminAuthConfigured(): boolean {
  return Boolean(getConfiguredAdminSecret()) || isDevFallbackPasswordActive();
}

function getEffectiveSecret(): string | null {
  return getConfiguredAdminSecret() ?? (isDevFallbackPasswordActive() ? DEV_FALLBACK_PASSWORD : null);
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

/**
 * Vérifie l'authentification admin soit via le cookie de session HttpOnly,
 * soit via un en-tête Authorization: Bearer <ADMIN_PASSWORD | RSVP_EXPORT_SECRET>.
 */
export function isAdminRequestAuthorized(request?: Request): boolean {
  if (request) {
    const authHeader = request.headers.get('authorization') ?? '';
    if (authHeader.startsWith('Bearer ')) {
      const provided = authHeader.slice('Bearer '.length).trim();
      if (verifyAdminPassword(provided)) {
        return true;
      }
    }
  }

  try {
    const token = cookies().get(ADMIN_COOKIE_NAME)?.value;
    return verifyAdminSessionToken(token);
  } catch {
    return false;
  }
}

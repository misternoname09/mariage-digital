import { NextResponse } from 'next/server';
import { z } from 'zod';
import {
  ADMIN_COOKIE_NAME,
  createAdminSessionToken,
  getAdminCookieOptions,
  isAdminAuthConfigured,
  isDevFallbackPasswordActive,
  verifyAdminAccess,
  verifyAdminPassword,
} from '@/lib/admin-auth';
import { checkRateLimit, extractClientIp, hashClientIp } from '@/lib/rate-limit';
import { isSupabaseAuthEnabled } from '@/lib/supabase/env';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store',
  'X-Robots-Tag': 'noindex, nofollow, noarchive',
};

const loginSchema = z.object({
  password: z.string().min(1, 'Mot de passe requis.').max(200),
});

export async function GET(request: Request) {
  const access = await verifyAdminAccess(request);
  return NextResponse.json(
    {
      authenticated: access.authorized,
      forbidden: access.forbidden,
      mode: access.mode,
      email: access.email,
      configured: isAdminAuthConfigured(),
      devFallbackActive: isDevFallbackPasswordActive(),
    },
    { status: 200, headers: NO_STORE_HEADERS }
  );
}

export async function POST(request: Request) {
  if (isSupabaseAuthEnabled()) {
    return NextResponse.json(
      {
        ok: false,
        error: 'Ce site utilise Supabase Auth : connectez-vous depuis /login avec votre e-mail organisateur.',
      },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  if (!isAdminAuthConfigured()) {
    return NextResponse.json(
      {
        ok: false,
        error:
          'Aucun mot de passe administrateur configuré. Configurez Supabase Auth ou ADMIN_PASSWORD.',
      },
      { status: 503, headers: NO_STORE_HEADERS }
    );
  }

  const ipHash = hashClientIp(extractClientIp(request.headers));
  const rateLimit = checkRateLimit(`admin-login:${ipHash}`, 10, 10 * 60 * 1000);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        ok: false,
        error: 'Trop de tentatives de connexion. Patientez quelques minutes.',
      },
      {
        status: 429,
        headers: {
          ...NO_STORE_HEADERS,
          'Retry-After': String(rateLimit.retryAfterSeconds),
        },
      }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Requête invalide.' },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: 'Merci de saisir le mot de passe.' },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  if (!verifyAdminPassword(parsed.data.password)) {
    return NextResponse.json(
      { ok: false, error: 'Mot de passe incorrect.' },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  const token = createAdminSessionToken();
  if (!token) {
    return NextResponse.json(
      { ok: false, error: 'Erreur lors de la création de la session.' },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }

  const response = NextResponse.json(
    { ok: true },
    { status: 200, headers: NO_STORE_HEADERS }
  );
  response.cookies.set({
    ...getAdminCookieOptions(),
    value: token,
  });
  return response;
}

export async function DELETE() {
  if (isSupabaseAuthEnabled()) {
    const supabase = createSupabaseServerClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
  }

  const response = NextResponse.json(
    { ok: true },
    { status: 200, headers: NO_STORE_HEADERS }
  );
  response.cookies.set({
    name: ADMIN_COOKIE_NAME,
    value: '',
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
  return response;
}

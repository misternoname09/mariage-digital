import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { getSupabasePublicEnv } from '@/lib/supabase/env';

/**
 * Rafraîchit la session Supabase Auth via `getClaims()` et protège `/admin` et `/api/admin/*`.
 * - Les invités sur `/` ne passent pas par ce middleware (matcher ciblé) : zéro surcoût LCP.
 * - Exige `app_metadata.role === 'admin'` (jamais `user_metadata`).
 */
export async function updateSupabaseSession(request: NextRequest) {
  const env = getSupabasePublicEnv();
  if (!env) {
    return NextResponse.next({ request });
  }

  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(env.url, env.publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        );
        if (headers) {
          Object.entries(headers).forEach(([key, value]) =>
            supabaseResponse.headers.set(key, value)
          );
        }
      },
    },
  });

  // Vérification cryptographique du JWT (ne jamais utiliser getSession() côté serveur)
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims as
    | {
        sub?: string;
        app_metadata?: { role?: string };
      }
    | undefined;

  const isAuthenticated = Boolean(claims?.sub);
  const isAdmin = isAuthenticated && claims?.app_metadata?.role === 'admin';

  const { pathname } = request.nextUrl;

  // Protection de /admin/*
  if (pathname.startsWith('/admin')) {
    if (!isAuthenticated) {
      const url = request.nextUrl.clone();
      url.pathname = '/login';
      url.searchParams.set('next', pathname);
      return NextResponse.redirect(url);
    }
    if (!isAdmin) {
      const url = request.nextUrl.clone();
      url.pathname = '/login';
      url.searchParams.set('error', 'forbidden');
      return NextResponse.redirect(url);
    }
  }

  // Protection de /api/admin/* (hors /api/admin/auth et appels Bearer serveur)
  if (
    pathname.startsWith('/api/admin') &&
    !pathname.startsWith('/api/admin/auth')
  ) {
    const hasBearer = (request.headers.get('authorization') ?? '').startsWith(
      'Bearer '
    );
    if (!hasBearer) {
      if (!isAuthenticated) {
        return NextResponse.json(
          { ok: false, error: 'Authentification requise.' },
          {
            status: 401,
            headers: {
              'Cache-Control': 'no-store',
              'X-Robots-Tag': 'noindex, nofollow',
            },
          }
        );
      }
      if (!isAdmin) {
        return NextResponse.json(
          { ok: false, error: 'Accès réservé aux organisateurs (rôle admin requis).' },
          {
            status: 403,
            headers: {
              'Cache-Control': 'no-store',
              'X-Robots-Tag': 'noindex, nofollow',
            },
          }
        );
      }
    }
  }

  // Si déjà connecté en tant qu'admin sur /login -> redirige vers /admin
  if (pathname === '/login' && isAdmin) {
    const nextParam = request.nextUrl.searchParams.get('next');
    const safeTarget =
      nextParam && nextParam.startsWith('/') && !nextParam.startsWith('//')
        ? nextParam
        : '/admin';
    const url = request.nextUrl.clone();
    url.pathname = safeTarget;
    url.search = '';
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}

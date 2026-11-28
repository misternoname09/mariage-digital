import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { createRsvpSchema, normalizeGuestName } from '@/lib/rsvp-schema';
import { checkRateLimit, extractClientIp, hashClientIp } from '@/lib/rate-limit';
import {
  getMockRsvpStore,
  getSupabaseAdmin,
  isMockModeEnabled,
} from '@/lib/supabase-admin';
import { getWeddingConfig } from '@/lib/wedding-store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store',
  'X-Robots-Tag': 'noindex, nofollow',
};

export async function POST(request: Request) {
  const config = await getWeddingConfig();
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Corps de requête JSON invalide.' },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const maxAllowed = Math.max(
    config.rsvp.maxGuests,
    ...Object.values(config.guests).map((g) => g.maxGuests ?? 0)
  );
  const parsed = createRsvpSchema(maxAllowed).safeParse(rawBody);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? 'Données invalides.';
    return NextResponse.json(
      {
        ok: false,
        error: firstIssue,
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const data = parsed.data;

  // Champ piège anti-spam (honeypot) : succès silencieux sans écriture en base
  if (data.website && data.website.trim().length > 0) {
    return NextResponse.json(
      { ok: true, id: 'accepted', mode: 'filtered' },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  }

  // Limitation de débit par IP hachée (aucune IP brute stockée)
  const ipHash = hashClientIp(extractClientIp(request.headers));
  const rateLimit = checkRateLimit(ipHash);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { ok: false, error: config.texts.rsvp.rateLimitError },
      {
        status: 429,
        headers: {
          ...NO_STORE_HEADERS,
          'Retry-After': String(rateLimit.retryAfterSeconds),
        },
      }
    );
  }

  const normalizedName = normalizeGuestName(data.fullName);
  const supabase = getSupabaseAdmin();

  if (supabase) {
    // Vérification anti-doublon préalable
    const { data: existing, error: lookupError } = await supabase
      .from('rsvp')
      .select('id')
      .eq('normalized_name', normalizedName)
      .maybeSingle();

    if (lookupError) {
      console.error('[RSVP] Erreur lors de la vérification doublon:', lookupError.message);
      return NextResponse.json(
        { ok: false, error: config.texts.rsvp.genericError },
        { status: 500, headers: NO_STORE_HEADERS }
      );
    }

    if (existing) {
      return NextResponse.json(
        { ok: false, code: 'DUPLICATE', error: config.texts.rsvp.duplicateError },
        { status: 409, headers: NO_STORE_HEADERS }
      );
    }

    const { data: inserted, error: insertError } = await supabase
      .from('rsvp')
      .insert({
        full_name: data.fullName,
        normalized_name: normalizedName,
        attending: data.attending,
        guests_count: data.guestsCount,
        phone: data.phone || null,
        message: data.message || null,
        invite_code: data.inviteCode || null,
        ip_hash: ipHash,
      })
      .select('id')
      .single();

    if (insertError) {
      // Conflit d'unicité concurrentiel PostgreSQL (23505)
      if (insertError.code === '23505') {
        return NextResponse.json(
          { ok: false, code: 'DUPLICATE', error: config.texts.rsvp.duplicateError },
          { status: 409, headers: NO_STORE_HEADERS }
        );
      }
      console.error('[RSVP] Erreur insertion Supabase:', insertError.message);
      return NextResponse.json(
        { ok: false, error: config.texts.rsvp.genericError },
        { status: 500, headers: NO_STORE_HEADERS }
      );
    }

    return NextResponse.json(
      { ok: true, id: inserted.id, mode: 'supabase' },
      { status: 201, headers: NO_STORE_HEADERS }
    );
  }

  // Fallback local / tests Playwright uniquement (jamais silencieux en production sans flag)
  if (isMockModeEnabled()) {
    const store = getMockRsvpStore();
    const duplicate = store.find((item) => item.normalized_name === normalizedName);
    if (duplicate) {
      return NextResponse.json(
        { ok: false, code: 'DUPLICATE', error: config.texts.rsvp.duplicateError },
        { status: 409, headers: NO_STORE_HEADERS }
      );
    }

    const record = {
      id: crypto.randomUUID(),
      full_name: data.fullName,
      normalized_name: normalizedName,
      attending: data.attending,
      guests_count: data.guestsCount,
      phone: data.phone || null,
      message: data.message || null,
      invite_code: data.inviteCode || null,
      ip_hash: ipHash,
      created_at: new Date().toISOString(),
    };
    store.push(record);

    return NextResponse.json(
      { ok: true, id: record.id, mode: 'demo' },
      { status: 201, headers: NO_STORE_HEADERS }
    );
  }

  return NextResponse.json(
    {
      ok: false,
      error:
        'Le service d’enregistrement n’est pas encore configuré. Veuillez contacter le coordinateur sur WhatsApp.',
    },
    { status: 503, headers: NO_STORE_HEADERS }
  );
}

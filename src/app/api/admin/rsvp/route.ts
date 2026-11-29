import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { verifyAdminAccess } from '@/lib/admin-auth';
import { escapeCsvCell, normalizeGuestName } from '@/lib/rsvp-schema';
import {
  getMockRsvpStore,
  getSupabaseAdmin,
  isMockModeEnabled,
  type RsvpRecord,
} from '@/lib/supabase-admin';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store',
  'X-Robots-Tag': 'noindex, nofollow, noarchive',
};

const manualRsvpSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Nom requis (2 caractères min.).').max(120),
    attending: z.boolean(),
    guestsCount: z.coerce.number().int().min(0).max(20),
    phone: z.string().trim().max(30).optional().default(''),
    message: z.string().trim().max(500).optional().default(''),
    inviteCode: z.string().trim().max(64).optional().default(''),
  })
  .transform((d) => ({
    ...d,
    guestsCount: d.attending ? Math.max(1, d.guestsCount) : 0,
  }));

const updateRsvpSchema = z.object({
  id: z.string().min(1),
  attending: z.boolean(),
  guestsCount: z.coerce.number().int().min(0).max(20),
  phone: z.string().trim().max(30).optional().default(''),
  message: z.string().trim().max(500).optional().default(''),
});

type PublicRsvpRow = Omit<RsvpRecord, 'ip_hash' | 'normalized_name'>;

function buildSummary(rows: PublicRsvpRow[]) {
  const attendingRows = rows.filter((r) => r.attending);
  const declinedRows = rows.filter((r) => !r.attending);
  return {
    totalResponses: rows.length,
    attendingResponses: attendingRows.length,
    declinedResponses: declinedRows.length,
    totalGuestsConfirmed: attendingRows.reduce((sum, r) => sum + r.guests_count, 0),
  };
}

export async function GET(request: Request) {
  const access = await verifyAdminAccess(request);
  if (!access.authorized) {
    return NextResponse.json(
      { ok: false, error: access.forbidden ? 'Rôle admin requis.' : 'Accès non autorisé.' },
      { status: access.forbidden ? 403 : 401, headers: NO_STORE_HEADERS }
    );
  }

  const url = new URL(request.url);
  const format = url.searchParams.get('format') === 'csv' ? 'csv' : 'json';

  let rows: PublicRsvpRow[] = [];
  let storage: 'supabase' | 'demo' = 'demo';
  const supabase = access.supabaseClient ?? getSupabaseAdmin();

  if (supabase) {
    storage = 'supabase';
    const { data, error } = await supabase
      .from('rsvp')
      .select('id, full_name, attending, guests_count, phone, message, invite_code, created_at')
      .order('created_at', { ascending: false });

    if (error) {
      return NextResponse.json(
        { ok: false, error: `Erreur Supabase : ${error.message}` },
        { status: 500, headers: NO_STORE_HEADERS }
      );
    }
    rows = (data ?? []) as PublicRsvpRow[];
  } else if (isMockModeEnabled()) {
    rows = [...getMockRsvpStore()]
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .map(({ id, full_name, attending, guests_count, phone, message, invite_code, created_at }) => ({
        id,
        full_name,
        attending,
        guests_count,
        phone,
        message,
        invite_code,
        created_at,
      }));
  } else {
    return NextResponse.json(
      { ok: false, error: 'Supabase non configuré.' },
      { status: 503, headers: NO_STORE_HEADERS }
    );
  }

  if (format === 'csv') {
    const header = [
      'Date',
      'Nom',
      'Présence',
      'Nombre de personnes',
      'Téléphone',
      'Message',
      'Code invité',
    ].join(',');
    const lines = rows.map((row) =>
      [
        escapeCsvCell(row.created_at),
        escapeCsvCell(row.full_name),
        escapeCsvCell(row.attending ? 'Oui' : 'Non'),
        escapeCsvCell(row.guests_count),
        escapeCsvCell(row.phone ?? ''),
        escapeCsvCell(row.message ?? ''),
        escapeCsvCell(row.invite_code ?? ''),
      ].join(',')
    );
    const csvBody = '\uFEFF' + [header, ...lines].join('\r\n') + '\r\n';
    return new NextResponse(csvBody, {
      status: 200,
      headers: {
        ...NO_STORE_HEADERS,
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="rsvp-mariage.csv"',
      },
    });
  }

  return NextResponse.json(
    {
      ok: true,
      storage,
      summary: buildSummary(rows),
      responses: rows,
    },
    { status: 200, headers: NO_STORE_HEADERS }
  );
}

export async function POST(request: Request) {
  const access = await verifyAdminAccess(request);
  if (!access.authorized) {
    return NextResponse.json(
      { ok: false, error: access.forbidden ? 'Rôle admin requis.' : 'Accès non autorisé.' },
      { status: access.forbidden ? 403 : 401, headers: NO_STORE_HEADERS }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Corps JSON invalide.' },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const parsed = manualRsvpSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? 'Données invalides.' },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const data = parsed.data;
  const normalizedName = normalizeGuestName(data.fullName);
  const supabase = access.supabaseClient ?? getSupabaseAdmin();

  if (supabase) {
    const { data: inserted, error } = await supabase
      .from('rsvp')
      .insert({
        full_name: data.fullName,
        normalized_name: normalizedName,
        attending: data.attending,
        guests_count: data.guestsCount,
        phone: data.phone || null,
        message: data.message || null,
        invite_code: data.inviteCode || 'admin',
        ip_hash: 'admin-manual',
      })
      .select('id, full_name, attending, guests_count, phone, message, invite_code, created_at')
      .single();

    if (error) {
      if (error.code === '23505') {
        return NextResponse.json(
          { ok: false, error: 'Un invité avec ce nom existe déjà dans la liste.' },
          { status: 409, headers: NO_STORE_HEADERS }
        );
      }
      return NextResponse.json(
        { ok: false, error: error.message },
        { status: 500, headers: NO_STORE_HEADERS }
      );
    }

    return NextResponse.json(
      { ok: true, response: inserted },
      { status: 201, headers: NO_STORE_HEADERS }
    );
  }

  if (isMockModeEnabled()) {
    const store = getMockRsvpStore();
    if (store.some((item) => item.normalized_name === normalizedName)) {
      return NextResponse.json(
        { ok: false, error: 'Un invité avec ce nom existe déjà dans la liste.' },
        { status: 409, headers: NO_STORE_HEADERS }
      );
    }
    const record: RsvpRecord = {
      id: crypto.randomUUID(),
      full_name: data.fullName,
      normalized_name: normalizedName,
      attending: data.attending,
      guests_count: data.guestsCount,
      phone: data.phone || null,
      message: data.message || null,
      invite_code: data.inviteCode || 'admin',
      ip_hash: 'admin-manual',
      created_at: new Date().toISOString(),
    };
    store.push(record);
    return NextResponse.json(
      { ok: true, response: record },
      { status: 201, headers: NO_STORE_HEADERS }
    );
  }

  return NextResponse.json(
    { ok: false, error: 'Supabase non configuré.' },
    { status: 503, headers: NO_STORE_HEADERS }
  );
}

export async function PATCH(request: Request) {
  const access = await verifyAdminAccess(request);
  if (!access.authorized) {
    return NextResponse.json(
      { ok: false, error: access.forbidden ? 'Rôle admin requis.' : 'Accès non autorisé.' },
      { status: access.forbidden ? 403 : 401, headers: NO_STORE_HEADERS }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Corps JSON invalide.' },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const parsed = updateRsvpSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? 'Données invalides.' },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const { id, attending, phone, message } = parsed.data;
  const guestsCount = attending ? Math.max(1, parsed.data.guestsCount) : 0;
  const supabase = access.supabaseClient ?? getSupabaseAdmin();

  if (supabase) {
    const { data, error } = await supabase
      .from('rsvp')
      .update({
        attending,
        guests_count: guestsCount,
        phone: phone || null,
        message: message || null,
      })
      .eq('id', id)
      .select('id, full_name, attending, guests_count, phone, message, invite_code, created_at')
      .single();

    if (error) {
      return NextResponse.json(
        { ok: false, error: error.message },
        { status: 500, headers: NO_STORE_HEADERS }
      );
    }
    return NextResponse.json({ ok: true, response: data }, { status: 200, headers: NO_STORE_HEADERS });
  }

  if (isMockModeEnabled()) {
    const store = getMockRsvpStore();
    const entry = store.find((item) => item.id === id);
    if (!entry) {
      return NextResponse.json(
        { ok: false, error: 'Réponse introuvable.' },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }
    entry.attending = attending;
    entry.guests_count = guestsCount;
    entry.phone = phone || null;
    entry.message = message || null;
    return NextResponse.json({ ok: true, response: entry }, { status: 200, headers: NO_STORE_HEADERS });
  }

  return NextResponse.json(
    { ok: false, error: 'Supabase non configuré.' },
    { status: 503, headers: NO_STORE_HEADERS }
  );
}

export async function DELETE(request: Request) {
  const access = await verifyAdminAccess(request);
  if (!access.authorized) {
    return NextResponse.json(
      { ok: false, error: access.forbidden ? 'Rôle admin requis.' : 'Accès non autorisé.' },
      { status: access.forbidden ? 403 : 401, headers: NO_STORE_HEADERS }
    );
  }

  const id = new URL(request.url).searchParams.get('id')?.trim();
  if (!id) {
    return NextResponse.json(
      { ok: false, error: 'Paramètre id manquant.' },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const supabase = access.supabaseClient ?? getSupabaseAdmin();
  if (supabase) {
    const { error } = await supabase.from('rsvp').delete().eq('id', id);
    if (error) {
      return NextResponse.json(
        { ok: false, error: error.message },
        { status: 500, headers: NO_STORE_HEADERS }
      );
    }
    return NextResponse.json({ ok: true }, { status: 200, headers: NO_STORE_HEADERS });
  }

  if (isMockModeEnabled()) {
    const store = getMockRsvpStore();
    const index = store.findIndex((item) => item.id === id);
    if (index === -1) {
      return NextResponse.json(
        { ok: false, error: 'Réponse introuvable.' },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }
    store.splice(index, 1);
    return NextResponse.json({ ok: true }, { status: 200, headers: NO_STORE_HEADERS });
  }

  return NextResponse.json(
    { ok: false, error: 'Supabase non configuré.' },
    { status: 503, headers: NO_STORE_HEADERS }
  );
}

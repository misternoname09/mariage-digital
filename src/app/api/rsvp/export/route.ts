import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { escapeCsvCell } from '@/lib/rsvp-schema';
import {
  getMockRsvpStore,
  getSupabaseAdmin,
  isMockModeEnabled,
  type RsvpRecord,
} from '@/lib/supabase-admin';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const SECURITY_HEADERS = {
  'Cache-Control': 'no-store',
  'X-Robots-Tag': 'noindex, nofollow, noarchive',
};

function isAuthorized(request: Request): boolean {
  const expected = process.env.RSVP_EXPORT_SECRET?.trim();
  if (!expected) return false;

  const authHeader = request.headers.get('authorization') ?? '';
  if (!authHeader.startsWith('Bearer ')) return false;

  const provided = authHeader.slice('Bearer '.length).trim();
  const expectedBuf = Buffer.from(expected, 'utf8');
  const providedBuf = Buffer.from(provided, 'utf8');
  if (expectedBuf.length !== providedBuf.length) return false;

  return crypto.timingSafeEqual(expectedBuf, providedBuf);
}

export async function GET(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json(
      { ok: false, error: 'Accès non autorisé.' },
      {
        status: 401,
        headers: {
          ...SECURITY_HEADERS,
          'WWW-Authenticate': 'Bearer realm="rsvp-export"',
        },
      }
    );
  }

  const url = new URL(request.url);
  const format = url.searchParams.get('format') === 'json' ? 'json' : 'csv';

  let rows: Omit<RsvpRecord, 'ip_hash' | 'normalized_name'>[] = [];
  const supabase = getSupabaseAdmin();

  if (supabase) {
    const { data, error } = await supabase
      .from('rsvp')
      .select('id, full_name, attending, guests_count, phone, message, invite_code, created_at')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('[RSVP Export] Erreur Supabase:', error.message);
      return NextResponse.json(
        { ok: false, error: 'Impossible de lire les réponses.' },
        { status: 500, headers: SECURITY_HEADERS }
      );
    }

    rows = (data ?? []) as Omit<RsvpRecord, 'ip_hash' | 'normalized_name'>[];
  } else if (isMockModeEnabled()) {
    rows = getMockRsvpStore().map(
      ({ id, full_name, attending, guests_count, phone, message, invite_code, created_at }) => ({
        id,
        full_name,
        attending,
        guests_count,
        phone,
        message,
        invite_code,
        created_at,
      })
    );
  } else {
    return NextResponse.json(
      { ok: false, error: 'Supabase non configuré.' },
      { status: 503, headers: SECURITY_HEADERS }
    );
  }

  if (format === 'json') {
    const summary = {
      totalResponses: rows.length,
      attendingResponses: rows.filter((r) => r.attending).length,
      declinedResponses: rows.filter((r) => !r.attending).length,
      totalGuestsConfirmed: rows
        .filter((r) => r.attending)
        .reduce((acc, r) => acc + r.guests_count, 0),
    };
    return NextResponse.json(
      { ok: true, summary, responses: rows },
      { status: 200, headers: SECURITY_HEADERS }
    );
  }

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

  // BOM UTF-8 pour ouverture directe sans problème d'accents dans Excel
  const csvBody = '\uFEFF' + [header, ...lines].join('\r\n') + '\r\n';

  return new NextResponse(csvBody, {
    status: 200,
    headers: {
      ...SECURITY_HEADERS,
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="rsvp-mariage.csv"',
    },
  });
}

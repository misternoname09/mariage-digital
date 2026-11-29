import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { verifyAdminAccess } from '@/lib/admin-auth';
import {
  deleteCouplePhoto,
  getEffectiveWeddingState,
  saveCouplePhoto,
} from '@/lib/wedding-store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store',
  'X-Robots-Tag': 'noindex, nofollow, noarchive',
};

const photoBodySchema = z.object({
  dataUrl: z.string().min(30).max(700_000),
});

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

  const parsed = photoBodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: 'Image invalide ou trop volumineuse.' },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  try {
    await saveCouplePhoto(parsed.data.dataUrl, access.supabaseClient);
    revalidatePath('/', 'layout');
    const state = await getEffectiveWeddingState(access.supabaseClient);
    return NextResponse.json(
      {
        ok: true,
        hasCouplePhoto: state.hasCouplePhoto,
        photoVersion: state.photoVersion,
      },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Impossible d’enregistrer la photo.';
    return NextResponse.json(
      { ok: false, error: message },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }
}

export async function DELETE(request: Request) {
  const access = await verifyAdminAccess(request);
  if (!access.authorized) {
    return NextResponse.json(
      { ok: false, error: access.forbidden ? 'Rôle admin requis.' : 'Accès non autorisé.' },
      { status: access.forbidden ? 403 : 401, headers: NO_STORE_HEADERS }
    );
  }

  try {
    await deleteCouplePhoto(access.supabaseClient);
    revalidatePath('/', 'layout');
    const state = await getEffectiveWeddingState(access.supabaseClient);
    return NextResponse.json(
      {
        ok: true,
        hasCouplePhoto: state.hasCouplePhoto,
        photoVersion: state.photoVersion,
      },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Impossible de supprimer la photo.';
    return NextResponse.json(
      { ok: false, error: message },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

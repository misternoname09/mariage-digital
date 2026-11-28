import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { isAdminRequestAuthorized } from '@/lib/admin-auth';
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
  if (!isAdminRequestAuthorized(request)) {
    return NextResponse.json(
      { ok: false, error: 'Accès non autorisé.' },
      { status: 401, headers: NO_STORE_HEADERS }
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
    await saveCouplePhoto(parsed.data.dataUrl);
    revalidatePath('/', 'layout');
    const state = await getEffectiveWeddingState();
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
  if (!isAdminRequestAuthorized(request)) {
    return NextResponse.json(
      { ok: false, error: 'Accès non autorisé.' },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  try {
    await deleteCouplePhoto();
    revalidatePath('/', 'layout');
    const state = await getEffectiveWeddingState();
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

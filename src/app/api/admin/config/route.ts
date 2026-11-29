import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { verifyAdminAccess } from '@/lib/admin-auth';
import {
  listRemainingTodos,
  weddingOverridesSchema,
} from '@/lib/wedding-config-schema';
import {
  getEffectiveWeddingState,
  saveWeddingOverrides,
} from '@/lib/wedding-store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store',
  'X-Robots-Tag': 'noindex, nofollow, noarchive',
};

export async function GET(request: Request) {
  const access = await verifyAdminAccess(request);
  if (!access.authorized) {
    return NextResponse.json(
      { ok: false, error: access.forbidden ? 'Rôle admin requis.' : 'Accès non autorisé.' },
      { status: access.forbidden ? 403 : 401, headers: NO_STORE_HEADERS }
    );
  }

  const state = await getEffectiveWeddingState(access.supabaseClient);
  return NextResponse.json(
    {
      ok: true,
      config: state.config,
      hasCouplePhoto: state.hasCouplePhoto,
      photoVersion: state.photoVersion,
      storage: state.storage,
      updatedAt: state.updatedAt,
      todos: listRemainingTodos(state.config, state.hasCouplePhoto),
    },
    { status: 200, headers: NO_STORE_HEADERS }
  );
}

export async function PUT(request: Request) {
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

  const parsed = weddingOverridesSchema.safeParse(body);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return NextResponse.json(
      {
        ok: false,
        error: first
          ? `${first.path.join('.')} : ${first.message}`
          : 'Certains champs sont invalides.',
        issues: parsed.error.issues,
      },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const updated = await saveWeddingOverrides(parsed.data, access.supabaseClient);
    revalidatePath('/', 'layout');
    return NextResponse.json(
      {
        ok: true,
        config: updated.config,
        hasCouplePhoto: updated.hasCouplePhoto,
        photoVersion: updated.photoVersion,
        storage: updated.storage,
        updatedAt: updated.updatedAt,
        todos: listRemainingTodos(updated.config, updated.hasCouplePhoto),
      },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Erreur lors de l’enregistrement.';
    return NextResponse.json(
      { ok: false, error: message },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

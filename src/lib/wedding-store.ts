import fs from 'node:fs';
import path from 'node:path';
import { cache } from 'react';
import { revalidatePath, revalidateTag, unstable_cache } from 'next/cache';
import type { SupabaseClient } from '@supabase/supabase-js';
import { wedding, type WeddingConfig } from '@/config/wedding';
import { getSupabaseAdmin, isSupabaseConfigured } from '@/lib/supabase-admin';
import {
  mergeWeddingConfig,
  weddingOverridesSchema,
  type WeddingOverrides,
} from '@/lib/wedding-config-schema';

export const WEDDING_CONFIG_CACHE_TAG = 'wedding-config';
export const WEDDING_PHOTO_CACHE_TAG = 'wedding-photo';
export const WEDDING_WISHES_CACHE_TAG = 'wedding-wishes';

const LOCAL_DATA_DIR = path.join(process.cwd(), '.data');
const LOCAL_OVERRIDES_FILE = path.join(LOCAL_DATA_DIR, 'wedding-overrides.json');
const LOCAL_PHOTO_FILE = path.join(LOCAL_DATA_DIR, 'couple-photo.json');

export type StorageBackend = 'supabase' | 'local';

interface LocalPhotoRecord {
  dataUrl: string;
  updatedAt: string;
}

interface LightweightSettingsRow {
  config: unknown;
  hasPhoto: boolean;
  updatedAt: string | null;
}

interface CachedPhotoPayload {
  base64: string;
  contentType: string;
}

export interface EffectiveWeddingState {
  config: WeddingConfig;
  hasCouplePhoto: boolean;
  photoVersion: string;
  storage: StorageBackend;
  updatedAt: string | null;
}

export function getStorageBackend(): StorageBackend {
  return isSupabaseConfigured() ? 'supabase' : 'local';
}

export function revalidateWeddingCache(
  scope: 'config' | 'photo' | 'wishes' | 'all' = 'all'
): void {
  try {
    if (scope === 'config' || scope === 'all') {
      revalidateTag(WEDDING_CONFIG_CACHE_TAG);
    }
    if (scope === 'photo' || scope === 'all') {
      revalidateTag(WEDDING_PHOTO_CACHE_TAG);
      revalidateTag(WEDDING_CONFIG_CACHE_TAG);
    }
    if (scope === 'wishes' || scope === 'all') {
      revalidateTag(WEDDING_WISHES_CACHE_TAG);
    }
    revalidatePath('/', 'layout');
  } catch {
    // Hors contexte de requête Next.js (ex. script CLI)
  }
}

function readLocalOverrides(): { overrides: WeddingOverrides | null; updatedAt: string | null } {
  try {
    if (!fs.existsSync(LOCAL_OVERRIDES_FILE)) {
      return { overrides: null, updatedAt: null };
    }
    const raw = JSON.parse(fs.readFileSync(LOCAL_OVERRIDES_FILE, 'utf8')) as {
      config?: unknown;
      updatedAt?: string;
    };
    const parsed = weddingOverridesSchema.safeParse(raw.config ?? raw);
    if (!parsed.success) {
      return { overrides: null, updatedAt: null };
    }
    return {
      overrides: parsed.data,
      updatedAt: raw.updatedAt ?? null,
    };
  } catch {
    return { overrides: null, updatedAt: null };
  }
}

function readLocalPhotoRecord(): LocalPhotoRecord | null {
  try {
    if (!fs.existsSync(LOCAL_PHOTO_FILE)) return null;
    const parsed = JSON.parse(fs.readFileSync(LOCAL_PHOTO_FILE, 'utf8')) as Partial<LocalPhotoRecord>;
    if (typeof parsed.dataUrl === 'string' && parsed.dataUrl.startsWith('data:image/')) {
      return {
        dataUrl: parsed.dataUrl,
        updatedAt: parsed.updatedAt ?? '1',
      };
    }
    return null;
  } catch {
    return null;
  }
}

let cachedStaticPhotoMeta: { exists: boolean; mtime: string; checkedAt: number } | null = null;

function readStaticPublicPhotoMeta(): { exists: boolean; mtime: string } {
  const now = Date.now();
  if (cachedStaticPhotoMeta && now - cachedStaticPhotoMeta.checkedAt < 15_000) {
    return cachedStaticPhotoMeta;
  }
  try {
    const clean = wedding.couple.photo.replace(/^\/+/, '');
    const filePath = path.join(process.cwd(), 'public', clean);
    if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
      cachedStaticPhotoMeta = { exists: false, mtime: '0', checkedAt: now };
      return cachedStaticPhotoMeta;
    }
    const stat = fs.statSync(filePath);
    cachedStaticPhotoMeta = {
      exists: true,
      mtime: String(Math.floor(stat.mtimeMs)),
      checkedAt: now,
    };
    return cachedStaticPhotoMeta;
  } catch {
    return { exists: false, mtime: '0' };
  }
}

function readStaticPublicPhoto(): { buffer: Buffer; contentType: string; mtime: string } | null {
  try {
    const clean = wedding.couple.photo.replace(/^\/+/, '');
    const filePath = path.join(process.cwd(), 'public', clean);
    if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
      return null;
    }
    const stat = fs.statSync(filePath);
    const ext = path.extname(filePath).toLowerCase();
    const contentType =
      ext === '.png'
        ? 'image/png'
        : ext === '.webp'
          ? 'image/webp'
          : 'image/jpeg';
    return {
      buffer: fs.readFileSync(filePath),
      contentType,
      mtime: String(Math.floor(stat.mtimeMs)),
    };
  } catch {
    return null;
  }
}

function parseDataUrlParts(dataUrl: string): CachedPhotoPayload | null {
  const match = /^data:(image\/(?:jpeg|jpg|png|webp));base64,([A-Za-z0-9+/=]+)$/i.exec(
    dataUrl.trim()
  );
  if (!match) return null;
  const contentType =
    match[1].toLowerCase() === 'image/jpg' ? 'image/jpeg' : match[1].toLowerCase();
  if (!match[2]) return null;
  return { base64: match[2], contentType };
}

function decodeDataUrl(dataUrl: string): { buffer: Buffer; contentType: string } | null {
  const parts = parseDataUrlParts(dataUrl);
  if (!parts) return null;
  const buffer = Buffer.from(parts.base64, 'base64');
  if (buffer.byteLength === 0) return null;
  return { buffer, contentType: parts.contentType };
}

/**
 * Lit uniquement les métadonnées légères (~1 Ko) sans jamais transférer le blob base64
 * de la photo (~200 Ko) lorsque la colonne générée `has_photo` (migration 004) existe.
 */
async function fetchLightweightSettingsFromSupabase(
  supabase: SupabaseClient
): Promise<LightweightSettingsRow | null> {
  const { data, error } = await supabase
    .from('wedding_settings')
    .select('config, has_photo, updated_at')
    .eq('id', 'default')
    .maybeSingle();

  if (!error) {
    if (!data) return null;
    return {
      config: data.config ?? {},
      hasPhoto: Boolean(data.has_photo),
      updatedAt: typeof data.updated_at === 'string' ? data.updated_at : null,
    };
  }

  // Repli rétrocompatible si une base n'a pas encore appliqué la migration 004
  if (error.code === '42703') {
    const fallback = await supabase
      .from('wedding_settings')
      .select('config, photo_data_url, updated_at')
      .eq('id', 'default')
      .maybeSingle();

    if (!fallback.error && fallback.data) {
      return {
        config: fallback.data.config ?? {},
        hasPhoto:
          typeof fallback.data.photo_data_url === 'string' &&
          fallback.data.photo_data_url.startsWith('data:image/'),
        updatedAt:
          typeof fallback.data.updated_at === 'string' ? fallback.data.updated_at : null,
      };
    }
  }

  return null;
}

/**
 * Cache inter-requêtes (Vercel Data Cache) pour la lecture publique des réglages.
 * Invalidé instantanément par `revalidateWeddingCache('config')` dès une sauvegarde /admin.
 */
const getCachedSupabasePublicSettings = unstable_cache(
  async (): Promise<LightweightSettingsRow | null> => {
    const supabase = getSupabaseAdmin();
    if (!supabase) return null;
    try {
      return await fetchLightweightSettingsFromSupabase(supabase);
    } catch (err) {
      console.error('[WeddingStore] Lecture Supabase impossible, repli sur wedding.ts:', err);
      return null;
    }
  },
  ['wedding-settings-public-v4'],
  {
    tags: [WEDDING_CONFIG_CACHE_TAG],
    revalidate: 300,
  }
);

const getCachedSupabaseCouplePhoto = unstable_cache(
  async (): Promise<CachedPhotoPayload | null> => {
    const supabase = getSupabaseAdmin();
    if (!supabase) return null;
    try {
      const { data, error } = await supabase
        .from('wedding_settings')
        .select('photo_data_url')
        .eq('id', 'default')
        .maybeSingle();

      if (!error && typeof data?.photo_data_url === 'string') {
        return parseDataUrlParts(data.photo_data_url);
      }
      return null;
    } catch {
      return null;
    }
  },
  ['wedding-couple-photo-v1'],
  {
    tags: [WEDDING_PHOTO_CACHE_TAG],
    revalidate: 3600,
  }
);

async function loadEffectiveWeddingState(
  authenticatedClient?: SupabaseClient | null
): Promise<EffectiveWeddingState> {
  const staticPhotoMeta = readStaticPublicPhotoMeta();

  // Client admin authentifié (RLS) : lecture directe légère (toujours fraîche)
  if (authenticatedClient) {
    try {
      const row = await fetchLightweightSettingsFromSupabase(authenticatedClient);
      if (row) {
        const parsed = weddingOverridesSchema.safeParse(row.config);
        const overrides = parsed.success ? parsed.data : null;
        return {
          config: mergeWeddingConfig(wedding, overrides),
          hasCouplePhoto: row.hasPhoto || staticPhotoMeta.exists,
          photoVersion: row.hasPhoto
            ? row.updatedAt ?? 'uploaded'
            : staticPhotoMeta.mtime,
          storage: 'supabase',
          updatedAt: row.updatedAt,
        };
      }
    } catch (err) {
      console.error('[WeddingStore] Lecture admin Supabase impossible:', err);
    }

    return {
      config: wedding,
      hasCouplePhoto: staticPhotoMeta.exists,
      photoVersion: staticPhotoMeta.mtime,
      storage: 'supabase',
      updatedAt: null,
    };
  }

  // Lecture publique avec Supabase configuré -> passe par le Data Cache inter-requêtes
  if (isSupabaseConfigured()) {
    const row = await getCachedSupabasePublicSettings();
    if (row) {
      const parsed = weddingOverridesSchema.safeParse(row.config);
      const overrides = parsed.success ? parsed.data : null;
      return {
        config: mergeWeddingConfig(wedding, overrides),
        hasCouplePhoto: row.hasPhoto || staticPhotoMeta.exists,
        photoVersion: row.hasPhoto
          ? row.updatedAt ?? 'uploaded'
          : staticPhotoMeta.mtime,
        storage: 'supabase',
        updatedAt: row.updatedAt,
      };
    }

    return {
      config: wedding,
      hasCouplePhoto: staticPhotoMeta.exists,
      photoVersion: staticPhotoMeta.mtime,
      storage: 'supabase',
      updatedAt: null,
    };
  }

  // Stockage local (.data/) pour développement hors Supabase / tests Playwright
  const { overrides, updatedAt } = readLocalOverrides();
  const localPhoto = readLocalPhotoRecord();

  return {
    config: mergeWeddingConfig(wedding, overrides),
    hasCouplePhoto: Boolean(localPhoto) || staticPhotoMeta.exists,
    photoVersion: localPhoto?.updatedAt ?? staticPhotoMeta.mtime,
    storage: 'local',
    updatedAt,
  };
}

const getCachedPublicWeddingState = cache(async () =>
  loadEffectiveWeddingState(null)
);

/**
 * Charge la configuration effective du mariage (wedding.ts + surcharges Supabase ou .data local).
 * Dédupliqué par requête SSR via React `cache()` + mis en cache inter-requêtes via `unstable_cache`.
 */
export async function getEffectiveWeddingState(
  authenticatedClient?: SupabaseClient | null
): Promise<EffectiveWeddingState> {
  if (authenticatedClient) {
    return loadEffectiveWeddingState(authenticatedClient);
  }
  return getCachedPublicWeddingState();
}

export async function getWeddingConfig(): Promise<WeddingConfig> {
  const state = await getEffectiveWeddingState();
  return state.config;
}

export async function saveWeddingOverrides(
  input: WeddingOverrides,
  authenticatedClient?: SupabaseClient | null
): Promise<EffectiveWeddingState> {
  const validated = weddingOverridesSchema.parse(input);
  const nowIso = new Date().toISOString();
  const supabase = authenticatedClient ?? getSupabaseAdmin();

  if (supabase) {
    const { data: existing } = await supabase
      .from('wedding_settings')
      .select('config')
      .eq('id', 'default')
      .maybeSingle();

    const prevParsed = weddingOverridesSchema.safeParse(existing?.config ?? {});
    const mergedOverrides: WeddingOverrides = {
      ...(prevParsed.success ? prevParsed.data : {}),
      ...validated,
      couple: {
        ...(prevParsed.success ? prevParsed.data.couple : {}),
        ...(validated.couple ?? {}),
      },
      event: {
        ...(prevParsed.success ? prevParsed.data.event : {}),
        ...(validated.event ?? {}),
      },
      venue: {
        ...(prevParsed.success ? prevParsed.data.venue : {}),
        ...(validated.venue ?? {}),
      },
      practicalInfo: {
        ...(prevParsed.success ? prevParsed.data.practicalInfo : {}),
        ...(validated.practicalInfo ?? {}),
      },
      gifts: {
        ...(prevParsed.success ? prevParsed.data.gifts : {}),
        ...(validated.gifts ?? {}),
      },
      coordinator: {
        ...(prevParsed.success ? prevParsed.data.coordinator : {}),
        ...(validated.coordinator ?? {}),
      },
      rsvp: {
        ...(prevParsed.success ? prevParsed.data.rsvp : {}),
        ...(validated.rsvp ?? {}),
      },
      theme: {
        ...(prevParsed.success ? prevParsed.data.theme : {}),
        ...(validated.theme ?? {}),
      },
      experience: {
        ...(prevParsed.success ? prevParsed.data.experience : {}),
        ...(validated.experience ?? {}),
      },
    };

    const { error } = await supabase
      .from('wedding_settings')
      .upsert(
        {
          id: 'default',
          config: mergedOverrides,
          updated_at: nowIso,
        },
        { onConflict: 'id' }
      );

    if (error) {
      throw new Error(`Erreur Supabase wedding_settings : ${error.message}`);
    }

    revalidateWeddingCache('config');
    return getEffectiveWeddingState(authenticatedClient);
  }

  // Stockage local dans .data/wedding-overrides.json (hors Git)
  fs.mkdirSync(LOCAL_DATA_DIR, { recursive: true });
  const prev = readLocalOverrides().overrides ?? {};
  const mergedOverrides: WeddingOverrides = {
    ...prev,
    ...validated,
    couple: { ...(prev.couple ?? {}), ...(validated.couple ?? {}) },
    event: { ...(prev.event ?? {}), ...(validated.event ?? {}) },
    venue: { ...(prev.venue ?? {}), ...(validated.venue ?? {}) },
    practicalInfo: { ...(prev.practicalInfo ?? {}), ...(validated.practicalInfo ?? {}) },
    gifts: { ...(prev.gifts ?? {}), ...(validated.gifts ?? {}) },
    coordinator: { ...(prev.coordinator ?? {}), ...(validated.coordinator ?? {}) },
    rsvp: { ...(prev.rsvp ?? {}), ...(validated.rsvp ?? {}) },
    theme: { ...(prev.theme ?? {}), ...(validated.theme ?? {}) },
    experience: { ...(prev.experience ?? {}), ...(validated.experience ?? {}) },
  };

  fs.writeFileSync(
    LOCAL_OVERRIDES_FILE,
    JSON.stringify({ config: mergedOverrides, updatedAt: nowIso }, null, 2),
    'utf8'
  );

  revalidateWeddingCache('config');
  return getEffectiveWeddingState();
}

export async function getCouplePhotoBinary(): Promise<{
  buffer: Buffer;
  contentType: string;
} | null> {
  if (isSupabaseConfigured()) {
    const cachedPhoto = await getCachedSupabaseCouplePhoto();
    if (cachedPhoto) {
      const buffer = Buffer.from(cachedPhoto.base64, 'base64');
      if (buffer.byteLength > 0) {
        return { buffer, contentType: cachedPhoto.contentType };
      }
    }
  } else {
    const localPhoto = readLocalPhotoRecord();
    if (localPhoto) {
      const decoded = decodeDataUrl(localPhoto.dataUrl);
      if (decoded) return decoded;
    }
  }

  const staticPhoto = readStaticPublicPhoto();
  if (staticPhoto) {
    return { buffer: staticPhoto.buffer, contentType: staticPhoto.contentType };
  }
  return null;
}

const MAX_PHOTO_BYTES = 450 * 1024; // 450 Ko max après compression navigateur

export async function saveCouplePhoto(
  dataUrl: string,
  authenticatedClient?: SupabaseClient | null
): Promise<string> {
  const decoded = decodeDataUrl(dataUrl);
  if (!decoded) {
    throw new Error('Format d’image non supporté (JPEG, PNG ou WebP attendu).');
  }
  if (decoded.buffer.byteLength > MAX_PHOTO_BYTES) {
    throw new Error('La photo compressée dépasse 450 Ko. Choisissez une image plus légère.');
  }

  const nowIso = new Date().toISOString();
  const supabase = authenticatedClient ?? getSupabaseAdmin();

  if (supabase) {
    const { error } = await supabase
      .from('wedding_settings')
      .upsert(
        {
          id: 'default',
          photo_data_url: dataUrl,
          updated_at: nowIso,
        },
        { onConflict: 'id' }
      );
    if (error) {
      throw new Error(`Impossible d’enregistrer la photo dans Supabase : ${error.message}`);
    }
    revalidateWeddingCache('photo');
    return nowIso;
  }

  fs.mkdirSync(LOCAL_DATA_DIR, { recursive: true });
  fs.writeFileSync(
    LOCAL_PHOTO_FILE,
    JSON.stringify({ dataUrl, updatedAt: nowIso }, null, 2),
    'utf8'
  );
  revalidateWeddingCache('photo');
  return nowIso;
}

export async function deleteCouplePhoto(
  authenticatedClient?: SupabaseClient | null
): Promise<void> {
  const nowIso = new Date().toISOString();
  const supabase = authenticatedClient ?? getSupabaseAdmin();

  if (supabase) {
    const { error } = await supabase
      .from('wedding_settings')
      .upsert(
        {
          id: 'default',
          photo_data_url: null,
          updated_at: nowIso,
        },
        { onConflict: 'id' }
      );
    if (error) {
      throw new Error(`Impossible de supprimer la photo dans Supabase : ${error.message}`);
    }
    revalidateWeddingCache('photo');
    return;
  }

  if (fs.existsSync(LOCAL_PHOTO_FILE)) {
    fs.unlinkSync(LOCAL_PHOTO_FILE);
  }
  revalidateWeddingCache('photo');
}

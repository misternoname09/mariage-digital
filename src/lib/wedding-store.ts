import fs from 'node:fs';
import path from 'node:path';
import { cache } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { wedding, type WeddingConfig } from '@/config/wedding';
import { getSupabaseAdmin, isSupabaseConfigured } from '@/lib/supabase-admin';
import {
  mergeWeddingConfig,
  weddingOverridesSchema,
  type WeddingOverrides,
} from '@/lib/wedding-config-schema';

const LOCAL_DATA_DIR = path.join(process.cwd(), '.data');
const LOCAL_OVERRIDES_FILE = path.join(LOCAL_DATA_DIR, 'wedding-overrides.json');
const LOCAL_PHOTO_FILE = path.join(LOCAL_DATA_DIR, 'couple-photo.json');

export type StorageBackend = 'supabase' | 'local';

interface LocalPhotoRecord {
  dataUrl: string;
  updatedAt: string;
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

function decodeDataUrl(dataUrl: string): { buffer: Buffer; contentType: string } | null {
  const match = /^data:(image\/(?:jpeg|jpg|png|webp));base64,([A-Za-z0-9+/=]+)$/i.exec(
    dataUrl.trim()
  );
  if (!match) return null;
  const mime = match[1].toLowerCase() === 'image/jpg' ? 'image/jpeg' : match[1].toLowerCase();
  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.byteLength === 0) return null;
  return { buffer, contentType: mime };
}

async function loadEffectiveWeddingState(
  authenticatedClient?: SupabaseClient | null
): Promise<EffectiveWeddingState> {
  // Privilégie le client authentifié de l'admin (soumis aux politiques RLS) s'il est fourni
  const supabase = authenticatedClient ?? getSupabaseAdmin();

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('wedding_settings')
        .select('config, photo_data_url, updated_at')
        .eq('id', 'default')
        .maybeSingle();

      if (!error && data) {
        const parsed = weddingOverridesSchema.safeParse(data.config ?? {});
        const overrides = parsed.success ? parsed.data : null;
        const staticPhoto = readStaticPublicPhoto();
        const hasUploadedPhoto =
          typeof data.photo_data_url === 'string' &&
          data.photo_data_url.startsWith('data:image/');
        const updatedAt = typeof data.updated_at === 'string' ? data.updated_at : null;

        return {
          config: mergeWeddingConfig(wedding, overrides),
          hasCouplePhoto: hasUploadedPhoto || Boolean(staticPhoto),
          photoVersion: hasUploadedPhoto
            ? updatedAt ?? 'uploaded'
            : staticPhoto?.mtime ?? '0',
          storage: 'supabase',
          updatedAt,
        };
      }
    } catch (err) {
      console.error('[WeddingStore] Lecture Supabase impossible, repli sur wedding.ts:', err);
    }

    const staticPhoto = readStaticPublicPhoto();
    return {
      config: wedding,
      hasCouplePhoto: Boolean(staticPhoto),
      photoVersion: staticPhoto?.mtime ?? '0',
      storage: 'supabase',
      updatedAt: null,
    };
  }

  const { overrides, updatedAt } = readLocalOverrides();
  const localPhoto = readLocalPhotoRecord();
  const staticPhoto = readStaticPublicPhoto();

  return {
    config: mergeWeddingConfig(wedding, overrides),
    hasCouplePhoto: Boolean(localPhoto || staticPhoto),
    photoVersion: localPhoto?.updatedAt ?? staticPhoto?.mtime ?? '0',
    storage: 'local',
    updatedAt,
  };
}

const getCachedPublicWeddingState = cache(async () =>
  loadEffectiveWeddingState(null)
);

/**
 * Charge la configuration effective du mariage (wedding.ts + surcharges Supabase ou .data local).
 * Dédupliqué par requête SSR via React `cache()` lorsqu'appelé sans client admin.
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

  return getEffectiveWeddingState();
}

export async function getCouplePhotoBinary(): Promise<{
  buffer: Buffer;
  contentType: string;
} | null> {
  const supabase = getSupabaseAdmin();

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('wedding_settings')
        .select('photo_data_url')
        .eq('id', 'default')
        .maybeSingle();

      if (!error && typeof data?.photo_data_url === 'string') {
        const decoded = decodeDataUrl(data.photo_data_url);
        if (decoded) return decoded;
      }
    } catch {
      // repli sur le fichier statique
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
): Promise<void> {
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
    return;
  }

  fs.mkdirSync(LOCAL_DATA_DIR, { recursive: true });
  fs.writeFileSync(
    LOCAL_PHOTO_FILE,
    JSON.stringify({ dataUrl, updatedAt: nowIso }, null, 2),
    'utf8'
  );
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
    return;
  }

  if (fs.existsSync(LOCAL_PHOTO_FILE)) {
    fs.unlinkSync(LOCAL_PHOTO_FILE);
  }
}

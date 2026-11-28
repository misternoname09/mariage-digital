import { wedding, type WeddingConfig } from '@/config/wedding';

/**
 * Helpers compatibles runtime Edge (sans `fs`) pour `/affiche` et `/opengraph-image` :
 * récupèrent la config dynamique (`/api/wedding-public`) et la photo (`/api/couple-photo`,
 * avec repli sur `public/images/couple.jpg`) depuis l'origine du site.
 */

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode.apply(
      null,
      Array.from(bytes.subarray(i, i + chunkSize))
    );
  }
  return btoa(binary);
}

async function fetchImageAsDataUri(
  url: URL,
  timeoutMs: number
): Promise<string | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, { signal: controller.signal, cache: 'no-store' });
    if (!res.ok) return null;

    const contentType = res.headers.get('content-type') ?? '';
    if (!contentType.startsWith('image/')) return null;

    const buffer = await res.arrayBuffer();
    if (buffer.byteLength === 0) return null;

    return `data:${contentType.split(';')[0]};base64,${arrayBufferToBase64(buffer)}`;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchCouplePhotoDataUri(
  origin: string,
  timeoutMs = 4000
): Promise<string | null> {
  // 1. Photo dynamique (Supabase ou .data local ou public/images/couple.jpg via API)
  const fromApi = await fetchImageAsDataUri(
    new URL('/api/couple-photo', origin),
    timeoutMs
  );
  if (fromApi) return fromApi;

  // 2. Repli direct sur le fichier statique public/images/couple.jpg
  return fetchImageAsDataUri(new URL(wedding.couple.photo, origin), timeoutMs);
}

export async function fetchPublicWeddingConfig(
  origin: string,
  timeoutMs = 2500
): Promise<WeddingConfig> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(new URL('/api/wedding-public', origin), {
      signal: controller.signal,
      cache: 'no-store',
    });
    if (!res.ok) return wedding;
    const payload = (await res.json()) as { config?: WeddingConfig };
    return payload.config ?? wedding;
  } catch {
    return wedding;
  } finally {
    clearTimeout(timer);
  }
}

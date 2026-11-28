import { wedding } from '@/config/wedding';

/**
 * Version compatible runtime Edge (sans `fs`) : récupère la photo des mariés
 * par HTTP depuis l'origine du site et la convertit en data URI pour next/og.
 * Retourne null si la photo est absente (le visuel bascule alors sur le monogramme).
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

export async function fetchCouplePhotoDataUri(
  origin: string,
  timeoutMs = 4000
): Promise<string | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const url = new URL(wedding.couple.photo, origin);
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

import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { getCouplePhotoBinary } from '@/lib/wedding-store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const photo = await getCouplePhotoBinary();
  if (!photo) {
    return new NextResponse(null, {
      status: 404,
      headers: {
        'Cache-Control': 'public, max-age=30, s-maxage=30',
        'X-Robots-Tag': 'noindex, nofollow',
      },
    });
  }

  const version = new URL(request.url).searchParams.get('v')?.trim() ?? '';
  const isVersioned = version.length > 0 && version !== '0';

  const etag = `"${crypto
    .createHash('sha1')
    .update(photo.buffer)
    .digest('base64url')
    .slice(0, 16)}"`;

  const cacheControl = isVersioned
    ? 'public, max-age=31536000, s-maxage=31536000, immutable'
    : 'public, max-age=60, s-maxage=300, stale-while-revalidate=86400';

  if (request.headers.get('if-none-match') === etag) {
    return new NextResponse(null, {
      status: 304,
      headers: {
        ETag: etag,
        'Cache-Control': cacheControl,
        'X-Robots-Tag': 'noindex, nofollow',
      },
    });
  }

  return new NextResponse(new Uint8Array(photo.buffer), {
    status: 200,
    headers: {
      'Content-Type': photo.contentType,
      ETag: etag,
      'Cache-Control': cacheControl,
      'X-Robots-Tag': 'noindex, nofollow',
    },
  });
}

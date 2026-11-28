import { NextResponse } from 'next/server';
import { getCouplePhotoBinary } from '@/lib/wedding-store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const photo = await getCouplePhotoBinary();
  if (!photo) {
    return new NextResponse(null, {
      status: 404,
      headers: {
        'Cache-Control': 'no-store',
        'X-Robots-Tag': 'noindex, nofollow',
      },
    });
  }

  return new NextResponse(new Uint8Array(photo.buffer), {
    status: 200,
    headers: {
      'Content-Type': photo.contentType,
      'Cache-Control': 'public, max-age=60, must-revalidate',
      'X-Robots-Tag': 'noindex, nofollow',
    },
  });
}

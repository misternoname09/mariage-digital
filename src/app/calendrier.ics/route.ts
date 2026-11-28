import { NextResponse } from 'next/server';
import { buildWeddingIcs } from '@/lib/calendar';
import { getWeddingConfig } from '@/lib/wedding-store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const config = await getWeddingConfig();
  const icsContent = buildWeddingIcs(config);

  return new NextResponse(icsContent, {
    status: 200,
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': 'attachment; filename="faire-part-mariage.ics"',
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow',
    },
  });
}

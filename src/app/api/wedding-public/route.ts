import { NextResponse } from 'next/server';
import { getEffectiveWeddingState } from '@/lib/wedding-store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * Expose uniquement la configuration publique d'affichage (sans aucun secret ni RSVP),
 * consommée notamment par les routes Edge `/affiche` et `/opengraph-image`.
 */
export async function GET() {
  const state = await getEffectiveWeddingState();
  // Ne jamais exposer la liste des invités VIP privés sur cet endpoint public
  const publicConfig = {
    ...state.config,
    guests: {},
  };

  return NextResponse.json(
    {
      config: publicConfig,
      hasCouplePhoto: state.hasCouplePhoto,
      photoVersion: state.photoVersion,
    },
    {
      status: 200,
      headers: {
        'Cache-Control': 'public, max-age=30, s-maxage=120, stale-while-revalidate=600',
        'X-Robots-Tag': 'noindex, nofollow',
      },
    }
  );
}

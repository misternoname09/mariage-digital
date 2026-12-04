import React from 'react';
import { getEffectiveWeddingState } from '@/lib/wedding-store';
import { getPublishedWishes } from '@/lib/wishes';
import { EnvelopeIntro } from '@/components/EnvelopeIntro';
import { AmbientMusicPlayer } from '@/components/AmbientMusicPlayer';
import { Hero } from '@/components/Hero';
import { DateHeure } from '@/components/DateHeure';
import { CompteARebours } from '@/components/CompteARebours';
import { Programme } from '@/components/Programme';
import { Lieu } from '@/components/Lieu';
import { InfosPratiques } from '@/components/InfosPratiques';
import { Rsvp } from '@/components/Rsvp';
import { MurDeVoeux } from '@/components/MurDeVoeux';
import { Affiche } from '@/components/Affiche';
import { Footer } from '@/components/Footer';

export const dynamic = 'force-dynamic';

interface HomePageProps {
  searchParams?: {
    invite?: string | string[];
  };
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const [{ config, hasCouplePhoto }, publishedWishes] = await Promise.all([
    getEffectiveWeddingState(),
    getPublishedWishes(),
  ]);

  // Phase 2 optionnelle : lien personnalisé ?invite=<code>
  const rawInvite = Array.isArray(searchParams?.invite)
    ? searchParams?.invite[0]
    : searchParams?.invite;
  const inviteCode = rawInvite?.trim().toLowerCase() ?? '';
  const guest = inviteCode ? config.guests[inviteCode] ?? null : null;

  return (
    <>
      {/* Ouverture interactive : enveloppe gaufrée & sceau de cire (si activée dans /admin) */}
      <EnvelopeIntro />

      {/* Bouton flottant musique d'ambiance (discret en bas à droite) */}
      <AmbientMusicPlayer />

      <main className="min-h-screen w-full overflow-x-hidden bg-ivory text-ink">
        {/* Bloc 1 : En-tête & Carte d'ouverture */}
        <Hero hasCouplePhoto={hasCouplePhoto} guest={guest} />

        {/* Bloc 2 : Date à gratter, heures et boutons calendrier (.ics + Google Agenda) */}
        <DateHeure config={config} />

        {/* Bloc 3 : Compte à rebours */}
        <CompteARebours />

        {/* Bloc 4 : Programme de la journée (timeline centrée + carte GPS par étape) */}
        <Programme />

        {/* Bloc 5 : Lieu (mosquée, carte interactive intégrée + modale GPS complète) */}
        <Lieu />

        {/* Bloc 6 : Informations pratiques, cagnotte et contact WhatsApp */}
        <InfosPratiques />

        {/* Bloc 7 : Confirmation de présence (RSVP) */}
        <Rsvp inviteCode={inviteCode || undefined} guest={guest} />

        {/* Bloc optionnel : Mur de prières & vœux approuvés depuis /admin */}
        <MurDeVoeux wishes={publishedWishes} />

        {/* Bloc 8 : Affiche décorative téléchargeable (PNG 4:5 + Story 9:16) */}
        <Affiche hasCouplePhoto={hasCouplePhoto} />

        {/* Bloc 9 : Pied de page et partage WhatsApp */}
        <Footer />
      </main>
    </>
  );
}

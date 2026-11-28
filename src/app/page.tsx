import React from 'react';
import { wedding } from '@/config/wedding';
import { hasCouplePhotoFile } from '@/lib/couple-photo';
import { Hero } from '@/components/Hero';
import { Affiche } from '@/components/Affiche';
import { CompteARebours } from '@/components/CompteARebours';
import { DateHeure } from '@/components/DateHeure';
import { Lieu } from '@/components/Lieu';
import { Programme } from '@/components/Programme';
import { InfosPratiques } from '@/components/InfosPratiques';
import { Rsvp } from '@/components/Rsvp';
import { Footer } from '@/components/Footer';

interface HomePageProps {
  searchParams?: {
    invite?: string | string[];
  };
}

export default function HomePage({ searchParams }: HomePageProps) {
  const hasCouplePhoto = hasCouplePhotoFile();

  // Phase 2 optionnelle : lien personnalisé ?invite=<code>
  const rawInvite = Array.isArray(searchParams?.invite)
    ? searchParams?.invite[0]
    : searchParams?.invite;
  const inviteCode = rawInvite?.trim().toLowerCase() ?? '';
  const guest = inviteCode ? wedding.guests[inviteCode] ?? null : null;

  return (
    <main className="min-h-screen w-full overflow-x-hidden bg-ivory text-ink">
      {/* Bloc 1 : En-tête */}
      <Hero hasCouplePhoto={hasCouplePhoto} guest={guest} />

      {/* Bloc 2 : Affiche décorative + zoom + téléchargement PNG */}
      <Affiche hasCouplePhoto={hasCouplePhoto} />

      {/* Bloc 3 : Compte à rebours */}
      <CompteARebours />

      {/* Bloc 4 : Date, heures et boutons calendrier (.ics + Google Agenda) */}
      <DateHeure />

      {/* Bloc 5 : Lieu cliquable -> modale carte Leaflet + liens GPS */}
      <Lieu />

      {/* Bloc 6 : Programme de la journée */}
      <Programme />

      {/* Bloc 7 : Informations pratiques, cagnotte et contact WhatsApp */}
      <InfosPratiques />

      {/* Bloc 8 : Confirmation de présence (RSVP) */}
      <Rsvp inviteCode={inviteCode || undefined} guest={guest} />

      {/* Bloc 9 : Pied de page et partage WhatsApp */}
      <Footer />
    </main>
  );
}

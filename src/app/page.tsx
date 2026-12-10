import React from 'react';
import { getEffectiveWeddingState } from '@/lib/wedding-store';
import { getPublishedWishes } from '@/lib/wishes';
import { isEditorialDuskTheme } from '@/lib/wedding-helpers';
import { EnvelopeIntro } from '@/components/EnvelopeIntro';
import { AmbientMusicPlayer } from '@/components/AmbientMusicPlayer';
import { Hero } from '@/components/Hero';
import { EditorialCouplePortrait } from '@/components/EditorialCouplePortrait';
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

  const isEditorialDusk = isEditorialDuskTheme(config);

  return (
    <>
      {/* Ouverture interactive : enveloppe gaufrée & sceau de cire (si activée dans /admin) */}
      <EnvelopeIntro />

      {/* Bouton flottant musique d'ambiance (discret en bas à droite) */}
      <AmbientMusicPlayer />

      {isEditorialDusk ? (
        <main className="editorial-dusk-canvas min-h-screen w-full overflow-x-hidden text-[#2C1C14]">
          {/* Écran d'ouverture Aube dorée : rayonnement solaire, fleurs aquarelle aux coins, prénoms & compte à rebours */}
          <div className="relative flex min-h-[100svh] w-full flex-col items-center justify-center overflow-hidden">
            {/* Rayonnement solaire chaud en haut à droite (Page 1 du modèle) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 74% 11%, rgba(255,254,248,0.96) 0%, rgba(248,229,192,0.72) 17%, rgba(245,224,186,0.34) 40%, rgba(252,247,238,0) 70%)',
              }}
            />

            {/* Bouquet aquarelle hydrangées & roses en haut à droite (mix-blend-multiply sans contexte isolé) */}
            <div
              aria-hidden="true"
              className="watercolor-blend pointer-events-none absolute -right-4 -top-4 w-[215px] select-none sm:w-[290px]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/decor/hero-floral-corner.jpg"
                alt=""
                fetchPriority="high"
                decoding="async"
                className="h-auto w-full object-contain"
              />
            </div>

            {/* Bouquet aquarelle en miroir en bas à gauche */}
            <div
              aria-hidden="true"
              className="watercolor-blend pointer-events-none absolute -bottom-4 -left-4 w-[225px] select-none sm:w-[300px]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/decor/hero-floral-corner.jpg"
                alt=""
                loading="lazy"
                decoding="async"
                className="h-auto w-full rotate-180 object-contain"
              />
            </div>

            {/* Quelques pétales rosés flottants subtils */}
            <span
              aria-hidden="true"
              className="animate-petal-drift pointer-events-none absolute left-[18%] top-[13%] h-3 w-2 rounded-full bg-gradient-to-b from-[#F4D6D9] to-[#C8848E] opacity-75"
              style={{ animationDelay: '0.4s' }}
            />
            <span
              aria-hidden="true"
              className="animate-petal-drift pointer-events-none absolute left-[12%] top-[47%] h-2.5 w-1.5 rotate-45 rounded-full bg-gradient-to-b from-[#F4D6D9] to-[#BE7782] opacity-65"
              style={{ animationDelay: '1.8s' }}
            />
            <span
              aria-hidden="true"
              className="animate-petal-drift pointer-events-none absolute right-[16%] top-[69%] h-2.5 w-1.5 -rotate-12 rounded-full bg-gradient-to-b from-[#F7E0E2] to-[#C7858F] opacity-60"
              style={{ animationDelay: '2.9s' }}
            />

            <Hero hasCouplePhoto={hasCouplePhoto} guest={guest} />
            <CompteARebours />
          </div>

          {/* Portrait des mariés en grande arche épurée & formule d'invitation */}
          <EditorialCouplePortrait hasCouplePhoto={hasCouplePhoto} />

          {/* La date (avec cases à gratter optionnelles & boutons calendrier) */}
          <DateHeure config={config} />

          {/* L'affiche du mariage façon galerie arche */}
          <Affiche hasCouplePhoto={hasCouplePhoto} />

          {/* Le grand jour : programme éditorial à losanges dorés */}
          <Programme />

          {/* Pour tout renseignement (contact coordinateur + infos pratiques optionnelles) */}
          <InfosPratiques />

          {/* L'arche des lieux : Yango, Google Maps, Waze, copier le lien & carte */}
          <Lieu />

          {/* Vos mots pour nous : cartes papeterie crème lignées */}
          <MurDeVoeux wishes={publishedWishes} />

          {/* Confirmer votre présence : enveloppe bordeaux & formulaire velours */}
          <Rsvp inviteCode={inviteCode || undefined} guest={guest} />

          {/* Finale nocturne aux lanternes flottantes, Sourate Ar-Rûm & partage WhatsApp */}
          <Footer />
        </main>
      ) : (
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
      )}
    </>
  );
}

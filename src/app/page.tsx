import React from 'react';
import { getEffectiveWeddingState } from '@/lib/wedding-store';
import { getPublishedWishes } from '@/lib/wishes';
import { isEditorialDuskTheme } from '@/lib/wedding-helpers';
import { EnvelopeIntro } from '@/components/EnvelopeIntro';
import { AmbientMusicPlayer } from '@/components/AmbientMusicPlayer';
import { Hero } from '@/components/Hero';
import { EditorialCouplePortrait } from '@/components/EditorialCouplePortrait';
import { EditorialPourVousDeux } from '@/components/EditorialPourVousDeux';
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
          {/* Écran d'ouverture Aube dorée haute couture : rayonnement solaire, 4 coins floraux, arche royale ivoire-or */}
          <div className="relative flex min-h-[100svh] w-full flex-col items-center justify-center overflow-hidden px-3 py-5 sm:px-6 sm:py-7">
            {/* Rayonnement solaire d'aube dorée multi-couches */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 76% 12%, rgba(255,254,248,0.98) 0%, rgba(250,229,186,0.74) 18%, rgba(245,220,178,0.34) 42%, rgba(252,247,238,0) 70%), radial-gradient(circle at 18% 86%, rgba(248,224,208,0.52) 0%, rgba(252,247,238,0) 56%)',
              }}
            />

            {/* Rayons matinaux obliques très doux */}
            <svg
              aria-hidden="true"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 h-full w-full opacity-45"
            >
              <defs>
                <linearGradient id="dawnRayGrad" x1="85%" y1="0%" x2="25%" y2="100%">
                  <stop offset="0%" stopColor="#FFFDF5" stopOpacity="0.85" />
                  <stop offset="50%" stopColor="#F5DBA6" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#F5DBA6" stopOpacity="0" />
                </linearGradient>
              </defs>
              <polygon points="78,0 96,0 52,100 26,100" fill="url(#dawnRayGrad)" />
              <polygon points="62,0 72,0 18,100 4,100" fill="url(#dawnRayGrad)" opacity="0.6" />
            </svg>

            {/* Fin cadre architectural doré périphérique (écho à l'enveloppe royale) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-3 rounded-[24px] border border-[#CFA968]/28 sm:inset-6 sm:rounded-[30px]"
            />

            {/* Bouquets aquarelle hydrangées & roses aux 4 coins (mix-blend-multiply direct sans boîte blanche) */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/decor/hero-floral-corner.jpg"
              alt=""
              aria-hidden="true"
              fetchPriority="high"
              decoding="async"
              className="watercolor-blend pointer-events-none absolute -right-5 -top-5 h-auto w-[230px] select-none object-contain sm:w-[325px] lg:w-[395px]"
            />

            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/decor/hero-floral-corner.jpg"
              alt=""
              aria-hidden="true"
              loading="lazy"
              decoding="async"
              className="watercolor-blend pointer-events-none absolute -bottom-5 -left-5 h-auto w-[230px] rotate-180 select-none object-contain sm:w-[325px] lg:w-[395px]"
            />

            {/* Échos floraux plus délicats aux coins opposés sur écran large */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/decor/hero-floral-corner.jpg"
              alt=""
              aria-hidden="true"
              loading="lazy"
              decoding="async"
              className="watercolor-blend pointer-events-none absolute -left-8 -top-8 hidden h-auto w-[210px] -scale-x-100 select-none object-contain opacity-65 md:block lg:w-[265px]"
            />

            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/decor/hero-floral-corner.jpg"
              alt=""
              aria-hidden="true"
              loading="lazy"
              decoding="async"
              className="watercolor-blend pointer-events-none absolute -bottom-8 -right-8 hidden h-auto w-[210px] -scale-x-100 rotate-180 select-none object-contain opacity-65 md:block lg:w-[265px]"
            />

            {/* Pétales rosés & poussières dorées flottantes dans la lumière matinale */}
            <span
              aria-hidden="true"
              className="animate-petal-drift pointer-events-none absolute left-[17%] top-[18%] h-3 w-2 rounded-full bg-gradient-to-b from-[#F4D6D9] to-[#C8848E] opacity-75"
              style={{ animationDelay: '0.4s' }}
            />
            <span
              aria-hidden="true"
              className="animate-petal-drift pointer-events-none absolute left-[11%] top-[52%] h-2.5 w-1.5 rotate-45 rounded-full bg-gradient-to-b from-[#F4D6D9] to-[#BE7782] opacity-65"
              style={{ animationDelay: '1.8s' }}
            />
            <span
              aria-hidden="true"
              className="animate-petal-drift pointer-events-none absolute right-[15%] top-[68%] h-2.5 w-1.5 -rotate-12 rounded-full bg-gradient-to-b from-[#F7E0E2] to-[#C7858F] opacity-60"
              style={{ animationDelay: '2.9s' }}
            />
            <span
              aria-hidden="true"
              className="animate-gold-dust pointer-events-none absolute left-[24%] top-[28%] h-1.5 w-1.5 rounded-full bg-[#DFB86B]/75"
              style={{ animationDelay: '0.8s' }}
            />
            <span
              aria-hidden="true"
              className="animate-gold-dust pointer-events-none absolute right-[23%] top-[34%] h-2 w-2 rounded-full bg-[#E6C278]/70"
              style={{ animationDelay: '2.1s' }}
            />
            <span
              aria-hidden="true"
              className="animate-gold-dust pointer-events-none absolute right-[28%] top-[78%] h-1.5 w-1.5 rounded-full bg-[#DFB86B]/65"
              style={{ animationDelay: '1.4s' }}
            />

            {/* Arche royale translucide ivoire & or 24k enveloppant le Hero et le Compte à rebours */}
            <div className="relative z-10 mx-auto w-full max-w-[630px] overflow-hidden rounded-t-[315px] rounded-b-[34px] border border-[#CFA968]/50 bg-[linear-gradient(180deg,rgba(255,253,249,0.78)_0%,rgba(255,251,244,0.62)_58%,rgba(254,248,238,0.42)_100%)] px-4 pb-6 pt-8 shadow-[0_34px_90px_-34px_rgba(128,82,42,0.24),inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-[6px] sm:px-10 sm:pb-7 sm:pt-9">
              {/* Double filet doré intérieur en arche */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-2.5 rounded-t-[310px] rounded-b-[28px] border border-[#CFA968]/28"
              />
              {/* Fine bordure perlée en arche */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-[16px] rounded-t-[304px] rounded-b-[22px] border border-dashed border-[#CFA968]/20"
              />
              {/* Halo doux au sommet intérieur de l'arche */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-0 h-56 w-80 -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,249,232,0.92)_0%,rgba(246,222,174,0.26)_55%,transparent_75%)] blur-xl"
              />

              <Hero hasCouplePhoto={hasCouplePhoto} guest={guest} />
              <CompteARebours />
            </div>
          </div>

          {/* 4 chapitres décoratifs en arches alternées avec fil d'or central */}
          <EditorialCouplePortrait />

          {/* La date (avec cases à gratter optionnelles & boutons calendrier) */}
          <DateHeure config={config} />

          {/* Transition douce du fond crème vers le ciel velours bordeaux */}
          <div aria-hidden="true" className="h-14 bg-gradient-to-b from-transparent to-[#4B1323] sm:h-20" />

          {/* Ciel velours bordeaux étoilé continu : Pour vous deux -> Le grand jour -> Lieux -> Vœux -> RSVP -> Finale */}
          <div className="editorial-starry-velvet">
            {/* Bénédiction « Pour vous deux » dans la nuit étoilée */}
            <EditorialPourVousDeux />

            {/* Galerie décorative & Affiche officielle téléchargeable */}
            <Affiche hasCouplePhoto={hasCouplePhoto} />

            {/* Le grand jour : mise en page 2 colonnes sur ordinateur (Programme + Contact à gauche | Arche des lieux à droite) */}
            <div className="mx-auto max-w-[1040px] lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(380px,460px)] lg:items-start lg:gap-12 lg:px-8 lg:py-12">
              <div>
                <Programme />
                <InfosPratiques />
              </div>
              <Lieu />
            </div>

            {/* Vos mots pour nous : cartes papeterie crème lignées */}
            <MurDeVoeux wishes={publishedWishes} />

            {/* Confirmer votre présence : enveloppe bordeaux & formulaire velours */}
            <Rsvp inviteCode={inviteCode || undefined} guest={guest} />

            {/* Finale nocturne : constellation d'initiales, lanternes flottantes & partage WhatsApp */}
            <Footer />
          </div>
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

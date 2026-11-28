# Faire-part de mariage digital

Application mobile-first Next.js 14 (App Router) + TypeScript permettant de partager un faire-part de mariage sur WhatsApp avec affiche PNG générée automatiquement, aperçu Open Graph, carte interactive Leaflet + liens GPS, calendrier `.ics` / Google Agenda et confirmation de présence (RSVP) sécurisée sur Supabase.

## Principe clé

Toutes les données du mariage et tous les textes de l'interface vivent dans un seul fichier : **`src/config/wedding.ts`**.
La liste complète des champs `TODO_…` à compléter est suivie dans **`TODO.md`**.

## Architecture

```text
src/
  config/wedding.ts            Source unique des données, du thème et des textes
  app/layout.tsx               Métadonnées Open Graph, noindex, polices et variables CSS
  app/page.tsx                 Page d'invitation (9 blocs + support ?invite=<code>)
  app/robots.ts                Interdit l'indexation par les moteurs de recherche
  app/opengraph-image.tsx      Image d'aperçu WhatsApp 1200×630 PNG
  app/affiche/route.tsx        Affiche PNG 1080×1350 (+ ?format=story 1080×1920)
  app/calendrier.ics/route.ts  Fichier calendrier RFC 5545 (.ics)
  app/api/rsvp/route.ts        Enregistrement RSVP (Zod, honeypot, rate-limit, anti-doublon)
  app/api/rsvp/export/route.ts Export CSV / JSON protégé par secret Bearer
  components/                  Hero, Affiche, CompteARebours, DateHeure, Lieu,
                               LocationModal, LeafletMap, Programme, InfosPratiques,
                               Rsvp, Footer, Ornaments, Reveal
  lib/                         navigation.ts, calendar.ts, share.ts, wedding-helpers.ts,
                               couple-photo.ts, rsvp-schema.ts, rate-limit.ts, supabase-admin.ts
public/images/
  couple.jpg                   À ajouter : photo HD des mariés (< 200 Ko recommandé)
  couple-placeholder.svg       Visuel de repli automatique tant que couple.jpg est absent
supabase/migrations/
  001_create_rsvp.sql          Table rsvp + index unique + Row Level Security (RLS)
tests/e2e/
  invitation.spec.ts           Tests Playwright mobile (Android & iPhone)
scripts/
  export-affiche.mjs           Exporte l'affiche PNG (4:5 et Story 9:16) dans exports/
```

## Démarrage local

1. Installer les dépendances :
   ```bash
   npm install
   ```
2. Copier `.env.example` vers `.env.local` et renseigner les variables (ou laisser `RSVP_MOCK_MODE=true` en aperçu local sans Supabase).
3. Compléter `src/config/wedding.ts` et placer la photo des mariés dans `public/images/couple.jpg` (voir `TODO.md`).
4. Lancer le serveur de développement :
   ```bash
   npm run dev
   ```
5. Vérifier le typage, le build et les tests Playwright mobile :
   ```bash
   npm run typecheck
   npm run build
   npx playwright install chromium webkit
   npm run test:e2e
   ```

## Générer les fichiers PNG de l'affiche

Une fois le serveur lancé (`npm run dev` ou `npm run start`) :

```bash
npm run export:affiche
```

Les fichiers suivants sont enregistrés dans `exports/` :
- `exports/affiche-mariage-1080x1350.png` (format portrait 4:5 pour WhatsApp)
- `exports/affiche-mariage-story-1080x1920.png` (format Story 9:16 optionnel)

## Configuration Supabase (RSVP sécurisé)

1. Créez un projet sur Supabase.
2. Exécutez `supabase/migrations/001_create_rsvp.sql` dans **SQL Editor** :
   - Crée la table `public.rsvp`
   - Active et force **Row Level Security (RLS)**
   - Révoque tous les droits publics (`anon`, `authenticated`)
3. Ajoutez `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `RSVP_EXPORT_SECRET` et `RSVP_IP_SALT` dans `.env.local` puis dans Vercel.

### Exporter les réponses RSVP

```bash
# Export CSV (compatible Excel avec accents)
curl -H "Authorization: Bearer VOTRE_RSVP_EXPORT_SECRET" \
  "https://votre-domaine.com/api/rsvp/export" -o rsvp-mariage.csv

# Export JSON avec totaux
curl -H "Authorization: Bearer VOTRE_RSVP_EXPORT_SECRET" \
  "https://votre-domaine.com/api/rsvp/export?format=json"
```

## Déploiement Vercel & partage WhatsApp

1. Initialisez Git et poussez le dépôt sur GitHub / GitLab.
2. Importez le dépôt dans Vercel et renseignez les variables d'environnement (`.env.example`), notamment `NEXT_PUBLIC_SITE_URL` en **HTTPS**.
3. Testez le lien sur WhatsApp entre deux téléphones. Après une modification de titre, description ou photo, contournez le cache WhatsApp en ajoutant `?v=2` à l'URL lors du test.
4. Partagez dans WhatsApp l'image PNG générée accompagnée du texte d'annonce (accessible via le bouton « Copier le message d'annonce » ou « Partager sur WhatsApp » en bas de page).

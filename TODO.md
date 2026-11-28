# TODO — Informations du mariage à compléter

> **Règle du projet** : aucune donnée du mariage n'est inventée. Toutes les valeurs ci-dessous se modifient dans un seul fichier : `src/config/wedding.ts` (et la photo dans `public/images/couple.jpg`).

## 1. Bloquants pour la mise en ligne

- [ ] **Prénoms des mariés** (`TODO_PRENOM_1`, `TODO_PRENOM_2`) dans `src/config/wedding.ts` -> `couple.partner1`, `couple.partner2`
- [ ] **Date de la cérémonie** (`TODO_DATE`, format `AAAA-MM-JJ`) dans `src/config/wedding.ts` -> `event.date`
- [ ] **Heures** (`TODO_HEURE_ACCUEIL`, `TODO_HEURE`, `TODO_HEURE_FIN`, format `HH:mm`) dans `src/config/wedding.ts` -> `event.welcomeTime`, `event.startTime`, `event.endTime`
- [ ] **Fuseau horaire** (`Africa/Dakar` par défaut) — à confirmer dans `src/config/wedding.ts` -> `event.timezone`
- [ ] **Lieu exact** (`TODO_LIEU`, `TODO_ADRESSE`, `TODO_VILLE`, `TODO_PAYS`) dans `src/config/wedding.ts` -> `venue`
- [ ] **Coordonnées GPS exactes** (`TODO_LAT`, `TODO_LNG` — appui long sur Google Maps, au moins 5 décimales, validées sur place) dans `src/config/wedding.ts` -> `venue.lat`, `venue.lng`
- [ ] **Photo HD des mariés** : placer le fichier dans `public/images/couple.jpg` (viser < 200 Ko pour un chargement rapide en 4G, avec l'accord des mariés)
- [ ] **URL publique du site** (`TODO_URL`, en HTTPS) dans `src/config/wedding.ts` -> `siteUrl` ET dans Vercel (`NEXT_PUBLIC_SITE_URL`)

## 2. Contenu du mariage (recommandé avant partage)

- [ ] **Programme de la journée** (`TODO_PROGRAMME`, `TODO_PROGRAMME_ETAPE_1..3`) dans `src/config/wedding.ts` -> `schedule`
- [ ] **Contact WhatsApp du coordinateur** (`TODO_CONTACT_NOM`, `TODO_CONTACT` au format international sans `+`, ex. `221770000000`) dans `src/config/wedding.ts` -> `coordinator`
- [ ] **Formule d'invitation** (`TODO_FORMULE` : familles, parents, formule traditionnelle ou religieuse) dans `src/config/wedding.ts` -> `couple.invitationFormula`
- [ ] **Repère pour trouver le lieu** (`TODO_REPERE`, utile si le lieu n'a pas d'adresse formelle) dans `src/config/wedding.ts` -> `venue.landmark`
- [ ] **Dress code / couleurs demandées** (`TODO_DRESSCODE` et optionnellement `dressCodeColors`) dans `src/config/wedding.ts` -> `practicalInfo`
- [ ] **Date limite de confirmation RSVP** (`TODO_DATE_RSVP`) dans `src/config/wedding.ts` -> `rsvp.deadline`
- [ ] **Hébergement, transport, parking et notes** (`TODO_INFOS_HEBERGEMENT`, `TODO_INFOS_TRANSPORT`, `TODO_INFOS_PARKING`, `TODO_INFOS`) dans `src/config/wedding.ts` -> `practicalInfo`
- [ ] **Cagnotte / cadeaux** (`TODO_CAGNOTTE`, `TODO_CAGNOTTE_WAVE`, `TODO_CAGNOTTE_ORANGE_MONEY`, ou mettre `gifts.enabled: false`) dans `src/config/wedding.ts` -> `gifts`
- [ ] **Direction artistique / thème** : choisir `accentPreset: 'deep-green'` ou `'burgundy'` (ou ajuster `customOverrides`) dans `src/config/wedding.ts` -> `theme`
- [ ] **Phase 2 (optionnel)** : ajouter des invités dans `guests` pour activer les liens personnalisés `?invite=<code>`
- [ ] **Langue (optionnel)** : confirmer français seul ou préparer une déclinaison anglaise depuis `texts`

## 3. Infrastructure, tests et mise en ligne

- [ ] Créer le projet Supabase et exécuter les migrations `supabase/migrations/001_create_rsvp.sql` (table `rsvp` + RLS) et `supabase/migrations/002_create_wedding_settings.sql` (réglages & photo du tableau de bord `/admin` + RLS)
- [ ] Configurer les variables d'environnement dans `.env.local` (local) et Vercel (production) à partir de `.env.example` (`NEXT_PUBLIC_SITE_URL`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_PASSWORD`, `RSVP_EXPORT_SECRET`, `RSVP_IP_SALT`)
- [ ] Exécuter `npm install`, `npm run typecheck`, `npm run build` et `npm run test:e2e`
- [ ] Générer l'affiche PNG finale avec `npm run export:affiche` (ou télécharger depuis `/affiche`)
- [ ] Tester l'aperçu du lien sur WhatsApp sur deux téléphones réels (utiliser `?v=2` en cas de cache WhatsApp)
- [ ] Vérifier les boutons Google Maps, Waze, Apple Maps (iPhone) et `geo:` (Android) + l'import `.ics` sur iPhone et Android
- [ ] Exécuter Lighthouse mobile (Performance >= 90, Accessibilité >= 90, LCP < 2,5 s en 4G simulée)

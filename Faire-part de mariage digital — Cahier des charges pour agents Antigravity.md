# Faire-part de mariage digital — Cahier des charges pour agents Antigravity

Nov 27, 2026 · @Samba Sow

## Contexte et objectif

On construit un faire-part de mariage numérique : une affiche et un texte à partager sur WhatsApp, avec un lien qui ouvre une page web mobile-first contenant toutes les informations du mariage.

- **Livrable** : un dépôt Git complet, déployable sur Vercel, plus l'affiche en PNG générée à partir des données du mariage.
- **Public** : les invités, qui ouvrent le lien depuis WhatsApp, presque tous sur téléphone.
- **Principe clé** : toutes les informations vivent dans un seul fichier, `src/config/wedding.ts`. Changer un prénom, une heure ou un lieu ne demande jamais de toucher au code des pages.
- **Règle pour les agents** : ne jamais inventer une donnée du mariage. Tout champ inconnu reçoit une valeur `TODO_…` et figure dans `TODO.md`.
- **Langue** : français, avec des textes isolés dans la config pour une traduction éventuelle.

## Parcours utilisateur

De l'affiche sur WhatsApp à la confirmation de présence, l'invité fait six gestes, tous au pouce.

1. L'ami publie sur WhatsApp l'affiche (image) avec le texte d'annonce et, juste en dessous, le lien.
2. L'invité voit l'aperçu du lien : titre, description et image (Open Graph, section 6).
3. Il touche le lien : la page s'ouvre sur la photo des deux mariés, avec l'affiche décorative juste dessous.
4. En faisant défiler : compte à rebours, date et heure, lieu, programme de la journée, informations pratiques.
5. Il touche le lieu : une carte s'ouvre avec la position exacte et des boutons pour l'ouvrir dans Google Maps, Waze ou Apple Maps (section 7).
6. Il confirme sa présence (RSVP) et peut ajouter la date à son calendrier.

## Données du mariage

Ce tableau décrit les champs de `src/config/wedding.ts`. Complète la colonne « Valeur » avec ton ami ; les agents utilisent `TODO_…` pour tout ce qui reste vide.

| Champ | Valeur à compléter | Obligatoire |
| --- | --- | --- |
| Prénom marié / mariée (x2) | TODO\_PRENOM\_1, TODO\_PRENOM\_2 | Oui |
| Formule d'invitation (familles, parents) | TODO\_FORMULE | Non |
| Date de la cérémonie (AAAA-MM-JJ) | TODO\_DATE | Oui |
| Heure d'accueil et heure de début | TODO\_HEURE | Oui |
| Fuseau horaire | Africa/Dakar par défaut, à confirmer | Oui |
| Nom du lieu, adresse, ville, pays | TODO\_LIEU | Oui |
| Coordonnées GPS exactes (latitude, longitude) | TODO\_LAT, TODO\_LNG | Oui |
| Repère pour trouver le lieu (si pas d'adresse) | TODO\_REPERE | Non |
| Programme de la journée (heure + étape + lieu) | TODO\_PROGRAMME | Oui |
| Dress code ou couleurs demandées | TODO\_DRESSCODE | Non |
| Contact WhatsApp du coordinateur | TODO\_CONTACT | Oui |
| Date limite de confirmation (RSVP) | TODO\_DATE\_RSVP | Non |
| Photo des mariés (fichier HD) | `public/images/couple.jpg` | Oui |
| Hébergement, transport, parking | TODO\_INFOS | Non |
| Cagnotte ou cadeaux (Wave, Orange Money) | TODO\_CAGNOTTE | Non |
| URL publique du site | TODO\_URL | Oui |

## Stack technique et architecture

Une seule application Next.js sert la page, l'aperçu WhatsApp, l'affiche PNG et l'enregistrement des réponses ; aucun serveur à gérer.

| Couche | Choix | Pourquoi |
| --- | --- | --- |
| Framework | Next.js 14 (App Router) + TypeScript | Rendu rapide, métadonnées Open Graph, routes API dans le même projet |
| Interface | Tailwind CSS + Framer Motion | Mobile-first, animations légères |
| Carte | Leaflet + OpenStreetMap | Aucune clé API à payer ou à protéger |
| Affiche et aperçu | `next/og` (ImageResponse) | PNG généré depuis la config, toujours à jour |
| Réponses RSVP | Supabase (table `rsvp`) + Zod | Stockage simple, validation côté serveur |
| Calendrier | Fichier `.ics` généré + lien Google Agenda | Compatible Android et iPhone |
| Hébergement | Vercel, domaine personnalisé en option | Déploiement depuis Git |
| Tests | Playwright (viewport mobile) + Lighthouse | Valide le parcours réel |

&#91;embedded content: architecture · 1 application, 3 services\]

L'invité ne parle qu'à l'application : elle lit la config, enregistre les réponses dans Supabase et renvoie vers les applications de cartes.

Structure attendue du dépôt :

```text
src/
  config/wedding.ts            données du mariage (source unique)
  app/layout.tsx               métadonnées Open Graph, noindex
  app/page.tsx                 page d'invitation
  app/opengraph-image.tsx      image d'aperçu 1200x630
  app/affiche/route.tsx        affiche PNG 1080x1350
  app/calendrier.ics/route.ts  fichier calendrier
  app/api/rsvp/route.ts        enregistrement des réponses
  components/                  Hero, Affiche, CompteÀRebours, Lieu, Programme, Rsvp
  lib/navigation.ts            liens Google Maps, Waze, Apple Maps
public/images/couple.jpg       photo des mariés
.env.example                   variables d'environnement
TODO.md                        champs à compléter
```

## Pages et fonctionnalités

Une seule page à défilement vertical, découpée en neuf blocs ; chaque bloc lit ses textes dans `wedding.ts`.

| Bloc | Contenu | Comportement |
| --- | --- | --- |
| 1. En-tête | Photo plein écran des mariés, prénoms, date | Bouton « Confirmer ma présence » qui descend au formulaire |
| 2. Affiche | Visuel de faire-part décoratif (ornements, bordure) | Zoom au toucher, bouton « Télécharger l'affiche » |
| 3. Compte à rebours | Jours, heures, minutes avant la cérémonie | Se met à jour chaque seconde, message le jour J |
| 4. Date et heure | Jour de la semaine, date, heure d'accueil et de début | Boutons « Ajouter au calendrier » (.ics et Google Agenda) |
| 5. Lieu | Nom, adresse, repère | Toucher ouvre la carte et les boutons de navigation (section 7) |
| 6. Programme | Chronologie verticale des étapes | Lecture seule |
| 7. Infos pratiques | Dress code, parking, hébergement, contact WhatsApp | Bouton « Écrire sur WhatsApp » vers le coordinateur |
| 8. Confirmation | Nom, présence oui ou non, nombre de personnes, message | Envoi vers `/api/rsvp`, message de remerciement |
| 9. Pied de page | Bouton « Partager sur WhatsApp », mention des mariés | Ouvre `wa.me` avec le texte d'annonce |

Option pour une phase 2 : liens personnalisés `?invite=<code>` qui affichent « Cher Fatou » et préremplissent le formulaire.

## Affiche WhatsApp et aperçu du lien

L'affiche attire l'œil dans la conversation ; l'aperçu du lien et la page font le reste. Les trois doivent partager la même identité visuelle.

- **Affiche** : PNG 1080 × 1350 px (portrait 4:5), généré par `/affiche` depuis la config. Contenu : photo des mariés, prénoms, « vous invitent à célébrer leur mariage », date, ville, ornements. Pas d'adresse complète ni de petit texte : tout cela est sur la page. Version Story 1080 × 1920 px en option.
- **Aperçu du lien (Open Graph)** : `og:title`, `og:description`, `og:image` (1200 × 630 px, viser moins de 300 Ko), `og:url`, `og:type=website`, `og:locale=fr_FR`. L'URL de l'image doit être absolue et en HTTPS (`metadataBase` dans `layout.tsx`).
- **Cache WhatsApp** : l'aperçu est mis en cache. Après une modification, tester avec un paramètre neuf, par exemple `?v=2`.
- **Texte d'annonce** : généré depuis la config, le lien toujours en dernière ligne pour que l'aperçu s'affiche en dessous.

```text
✨ Nous avons la joie de vous annoncer notre mariage ✨

💍 {Prénom 1} & {Prénom 2}
📅 {Jour} {date} · {heure}
📍 {Nom du lieu}, {ville}

Tous les détails, le plan d'accès et la confirmation de votre présence ici 👇
{URL}
```

## Lieu cliquable et localisation exacte

Le lieu est un bouton, jamais du texte simple. Au toucher, une fenêtre s'ouvre avec la carte (marqueur sur la latitude et la longitude de la config), l'adresse, un bouton « Copier l'adresse » et les boutons de navigation ci-dessous, construits par `lib/navigation.ts`.

| Application | Lien (avec `{lat}` et `{lng}` de la config) | Note |
| --- | --- | --- |
| Google Maps | `https://www.google.com/maps/dir/?api=1&destination={lat},{lng}` | Ouvre l'application si elle est installée |
| Waze | `https://waze.com/ul?ll={lat},{lng}&navigate=yes` | Lance directement la navigation |
| Apple Maps | `https://maps.apple.com/?daddr={lat},{lng}&dirflg=d` | Affiché sur iPhone et iPad |
| Android (choix de l'app) | `geo:{lat},{lng}?q={lat},{lng}({nom du lieu})` | Affiché sur Android seulement |

Règles :

- Les coordonnées viennent d'un appui long sur le lieu exact dans Google Maps, avec au moins cinq décimales, et sont validées sur place par l'ami.
- Si le lieu n'a pas d'adresse, afficher le repère texte (`TODO_REPERE`) sous le nom du lieu.
- Si le lieu doit s'ouvrir dans une autre application de localisation, ajouter un lien profond dans `buildNavigationLinks` : la liste de boutons est extensible.
- Sans connexion ou sans carte, les boutons de navigation et l'adresse restent utilisables.

## Direction artistique et design

Une ambiance élégante et chaleureuse, décrite dans un objet `theme` de la config pour que l'ami puisse changer de style sans toucher aux composants.

- **Palette par défaut** : ivoire en fond, or doux pour les ornements, vert profond ou bordeaux pour les accents. À valider avec l'ami (section 11).
- **Typographie** : une serif élégante pour les titres (Cormorant Garamond ou Playfair Display), une sans-serif lisible pour le texte (Inter ou Poppins).
- **Décoration** : ornements floraux ou motifs géométriques en SVG créés pour le projet, bordure dorée fine. Aucune image sous droits d'auteur.
- **Mobile d'abord** : conçu pour des écrans de 360 à 430 px de large, boutons d'au moins 44 px de haut.
- **Photos** : `next/image`, formats WebP ou AVIF, photo d'en-tête sous 200 Ko, texte toujours lisible sur la photo (voile dégradé).
- **Mouvement** : apparition douce au défilement ; l'option système `prefers-reduced-motion` désactive les animations.

## Plan de tâches par agent

L'agent 1 pose les fondations ; les agents 2 à 5 travaillent ensuite en parallèle sur des dossiers distincts ; l'agent 6 valide l'ensemble.

| Agent | Mission | Livrables | Dépend de |
| --- | --- | --- | --- |
| 1. Fondations | Initialiser Next.js, TypeScript, Tailwind ; créer `wedding.ts`, le thème, `.env.example`, `TODO.md` | Dépôt qui compile, config typée avec valeurs `TODO_` | Aucun |
| 2. Interface | Construire les neuf blocs de la page, responsive et animés | Page complète lue depuis la config | 1 |
| 3. Localisation | Fenêtre du lieu, carte Leaflet, `navigation.ts`, fichier `.ics` | Lieu cliquable et boutons de navigation fonctionnels | 1 |
| 4. Partage | Métadonnées Open Graph, image d'aperçu, affiche PNG, texte d'annonce, bouton de partage | Aperçu WhatsApp correct, `/affiche` téléchargeable | 1 |
| 5. RSVP et sécurité | Table Supabase, route `/api/rsvp`, validation, limitation de débit, export des réponses | Confirmations enregistrées et protégées | 1 |
| 6. Qualité | Tests Playwright mobile, Lighthouse, vérification des liens, checklist section 10 | Rapport de tests, correctifs, déploiement Vercel | 2, 3, 4, 5 |

Prompt de lancement à coller dans Antigravity, pour chaque agent (remplacer le numéro) :

```text
Tu es l'agent n°X du projet « Faire-part de mariage digital ».
Lis ce cahier des charges en entier, puis réalise uniquement la mission de l'agent X
dans le tableau « Plan de tâches par agent ».
Règles : n'invente aucune donnée du mariage (utilise TODO_… et note-le dans TODO.md),
lis tout depuis src/config/wedding.ts, ne modifie pas les dossiers des autres agents,
et termine en listant ce qui est fait, ce qui reste, et comment le vérifier.
```

## Critères d'acceptation, sécurité et performance

Le projet est livré quand chaque case ci-dessous est cochée par l'agent 6.

- [ ] Toutes les informations affichées viennent de `wedding.ts` ; aucune donnée du mariage n'est écrite en dur dans un composant.
- [ ] Partager le lien sur WhatsApp affiche titre, description et image (test réel sur deux téléphones).
- [ ] Toucher le lieu ouvre la carte et les boutons ; chaque bouton ouvre la bonne position sur Android et sur iPhone.
- [ ] Le fichier `.ics` s'ajoute au calendrier sur Android et sur iPhone avec la bonne heure.
- [ ] La confirmation est enregistrée, les doublons sont limités et l'invité voit un message de remerciement.
- [ ] L'affiche PNG 1080 × 1350 px se génère sans texte coupé ni photo déformée.
- [ ] La page fonctionne dans Chrome Android, Safari iOS et le navigateur intégré de WhatsApp.
- [ ] Lighthouse mobile : performance et accessibilité d'au moins 90 ; LCP sous 2,5 s en 4G simulée.

Sécurité et données :

- Aucune clé secrète côté navigateur : la clé de service Supabase reste côté serveur, les variables sont listées dans `.env.example`.
- Row Level Security activée sur Supabase ; les réponses ne se lisent que par un export protégé.
- Validation Zod de chaque champ, limitation de débit et champ piège anti-spam sur `/api/rsvp`.
- Données minimales : nom, nombre de personnes, message, téléphone en option ; aucun traceur tiers.
- Page privée : `noindex` pour ne pas apparaître sur Google.

## Informations à demander à ton ami

Tant que ces points manquent, les agents travaillent avec des valeurs `TODO_…`. Les trois premiers bloquent la mise en ligne.

- [ ] Prénoms des mariés, date et heure (accueil et début)
- [ ] Lieu exact : nom, adresse, et position GPS prise sur place (appui long dans Google Maps)
- [ ] Photo HD des deux mariés (portrait et, si possible, paysage) et accord pour la publier
- [ ] Programme de la journée, étape par étape
- [ ] Style souhaité : couleurs, ambiance, exemples d'affiches qu'il aime
- [ ] Formule d'invitation à utiliser (familles, parents, formule traditionnelle ou religieuse)
- [ ] Dress code ou couleurs demandées aux invités
- [ ] Contact WhatsApp du coordinateur et date limite de confirmation
- [ ] Hébergement, transport, parking pour les invités venant de loin
- [ ] Cagnotte ou liste de cadeaux (Wave, Orange Money), si souhaité
- [ ] Nom de domaine voulu (par exemple prenom1-et-prenom2.com) ou lien Vercel par défaut
- [ ] Langues souhaitées : français seul, ou français et anglais

export type ThemePresetName =
  | 'editorial-dusk'
  | 'ivory-royal'
  | 'deep-green'
  | 'burgundy';

export interface ThemePalette {
  background: string;
  surface: string;
  surfaceAlt: string;
  gold: string;
  goldLight: string;
  goldDark: string;
  accent: string;
  accentDark: string;
  accentSoft: string;
  text: string;
  textMuted: string;
}

export interface ScheduleStep {
  /** Format attendu : AAAA-MM-JJ (facultatif, sinon date principale du mariage) */
  date?: string;
  time: string;
  title: string;
  location: string;
  description?: string;
  address?: string;
  landmark?: string;
  lat?: number | string;
  lng?: number | string;
}

export interface GiftMethod {
  provider: string;
  details: string;
}

export interface PersonalizedGuest {
  displayName: string;
  greeting?: string;
  maxGuests?: number;
}

export interface WeddingConfig {
  locale: string;
  ogLocale: string;
  siteUrl: string;
  couple: {
    partner1: string;
    partner2: string;
    /** Monogramme personnalisé pour le sceau et la constellation (ex. « A & B ») */
    monogram?: string;
    /** Noms des deux familles (ex. « Famille Sow & Famille Ndiaye ») */
    familiesLabel?: string;
    /** Citation ou doua dédiée aux deux familles */
    familyDua?: string;
    /** Calligraphie ou invocation discrète au-dessus de la formule (ex. Bismillah) */
    invocation?: string;
    invitationFormula: string;
    photo: string;
    photoPlaceholder: string;
    photoAlt: string;
  };
  event: {
    /** Format attendu : AAAA-MM-JJ (ex. 2026-12-19) */
    date: string;
    /** Format attendu : HH:mm (ex. 15:30) */
    welcomeTime: string;
    /** Format attendu : HH:mm (ex. 16:00) */
    startTime: string;
    /** Format attendu : HH:mm (optionnel, utilisé pour la durée .ics) */
    endTime: string;
    /** Fuseau horaire IANA (Africa/Dakar par défaut, à confirmer) */
    timezone: string;
    /** Durée par défaut en heures si endTime est vide ou TODO_ */
    defaultDurationHours: number;
  };
  venue: {
    name: string;
    address: string;
    city: string;
    country: string;
    /** Latitude GPS exacte avec au moins 5 décimales (ex. 14.69278) */
    lat: number | string;
    /** Longitude GPS exacte avec au moins 5 décimales (ex. -17.44667) */
    lng: number | string;
    /** Repère texte si le lieu n'a pas d'adresse formelle */
    landmark: string;
  };
  schedule: ScheduleStep[];
  practicalInfo: {
    enabled: boolean;
    dressCode: string;
    dressCodeColors: string[];
    accommodation: string;
    transport: string;
    parking: string;
    notes: string;
  };
  gifts: {
    enabled: boolean;
    message: string;
    methods: GiftMethod[];
  };
  coordinator: {
    name: string;
    /** Numéro WhatsApp / téléphone au format international (ex. +221 77 000 00 00) */
    whatsapp: string;
    /** Libellé optionnel (ex. « Côté famille du marié ») */
    role?: string;
    /** 2e contact optionnel (ex. côté famille de la mariée) */
    secondaryName?: string;
    secondaryWhatsapp?: string;
    secondaryRole?: string;
    /** Contacts supplémentaires, un pour chaque famille */
    thirdName?: string;
    thirdWhatsapp?: string;
    thirdRole?: string;
    fourthName?: string;
    fourthWhatsapp?: string;
    fourthRole?: string;
    fifthName?: string;
    fifthWhatsapp?: string;
    fifthRole?: string;
    sixthName?: string;
    sixthWhatsapp?: string;
    sixthRole?: string;
  };
  rsvp: {
    deadline: string;
    maxGuests: number;
    askPhone: boolean;
  };
  theme: {
    accentPreset: ThemePresetName;
    presets: Record<ThemePresetName, ThemePalette>;
    customOverrides?: Partial<ThemePalette>;
    fonts: {
      heading: string;
      body: string;
    };
  };
  experience: {
    /** Affiche l'enveloppe gaufrée avec sceau de cire à ouvrir au toucher */
    envelopeEnabled: boolean;
    /** Affiche les 3 cases interactives à gratter au doigt pour découvrir la date */
    scratchDateEnabled: boolean;
    /** Affiche le bouton musique flottant en bas à droite */
    musicEnabled: boolean;
    /** URL audio MP3/M4A optionnelle (si vide, une douce mélodie harpe intégrée joue) */
    musicUrl: string;
    /** Affiche la carte interactive directement dans la page sous le lieu */
    inlineMapEnabled: boolean;
  };
  /**
   * Phase 2 (optionnel) : liens personnalisés ?invite=<code>
   * Exemple : { fatou: { displayName: 'Fatou Diallo', greeting: 'Chère Fatou', maxGuests: 2 } }
   */
  guests: Record<string, PersonalizedGuest>;
  /** Tous les textes de l'interface sont isolés ici pour faciliter une future traduction. */
  texts: {
    meta: {
      titleSuffix: string;
      descriptionPrefix: string;
    };
    envelope: {
      openHint: string;
      openAction: string;
      sealAriaLabel: string;
    };
    music: {
      playLabel: string;
      pauseLabel: string;
    };
    scratchDate: {
      title: string;
      prompt: string;
      dayLabel: string;
      monthLabel: string;
      yearLabel: string;
      revealAll: string;
    };
    hero: {
      eyebrow: string;
      ctaRsvp: string;
      scrollHint: string;
      photoTodoBadge: string;
    };
    poster: {
      sectionTitle: string;
      sectionSubtitle: string;
      inviteLine: string;
      zoomHint: string;
      zoomAction: string;
      closeZoom: string;
      downloadPng: string;
      downloadStory: string;
      photoTodoNote: string;
    };
    countdown: {
      sectionTitle: string;
      sectionSubtitle: string;
      days: string;
      hours: string;
      minutes: string;
      seconds: string;
      todayTitle: string;
      todayMessage: string;
      passedTitle: string;
      passedMessage: string;
      pendingDateNotice: string;
    };
    dateTime: {
      sectionTitle: string;
      welcomeLabel: string;
      startLabel: string;
      timezoneLabel: string;
      addToCalendarIcs: string;
      addToGoogleCalendar: string;
    };
    venue: {
      sectionTitle: string;
      tapToOpenMap: string;
      viewGoogleMapsCta: string;
      openFullscreenMap: string;
      otherAppsButton: string;
      landmarkLabel: string;
      modalTitle: string;
      closeModal: string;
      copyAddress: string;
      addressCopied: string;
      openInAppsTitle: string;
      offlineNotice: string;
      mapPendingCoords: string;
      mapLoadError: string;
      coordinatesLabel: string;
      navApps: {
        googleMaps: string;
        waze: string;
        appleMaps: string;
        androidGeo: string;
      };
    };
    schedule: {
      sectionTitle: string;
      sectionSubtitle: string;
      openStepMap: string;
    };
    wishes: {
      sectionTitle: string;
      sectionSubtitle: string;
    };
    practical: {
      sectionTitle: string;
      sectionSubtitle: string;
      dressCodeTitle: string;
      accommodationTitle: string;
      transportTitle: string;
      parkingTitle: string;
      notesTitle: string;
      giftsTitle: string;
      copyGiftDetails: string;
      copiedLabel: string;
      coordinatorTitle: string;
      coordinatorSubtitle: string;
      whatsappCta: string;
      whatsappPrefill: string;
      whatsappPending: string;
    };
    rsvp: {
      sectionTitle: string;
      sectionSubtitle: string;
      deadlinePrefix: string;
      fullNameLabel: string;
      fullNamePlaceholder: string;
      attendingLabel: string;
      attendingYes: string;
      attendingNo: string;
      guestsCountLabel: string;
      guestsCountHelper: string;
      phoneLabel: string;
      phonePlaceholder: string;
      phoneOptional: string;
      messageLabel: string;
      messagePlaceholder: string;
      messageOptional: string;
      submitButton: string;
      submittingButton: string;
      thankYouAttendingTitle: string;
      thankYouAttendingMessage: string;
      thankYouDeclinedTitle: string;
      thankYouDeclinedMessage: string;
      demoModeNotice: string;
      duplicateError: string;
      rateLimitError: string;
      genericError: string;
      newResponseAction: string;
    };
    footer: {
      shareTitle: string;
      shareSubtitle: string;
      shareWhatsAppButton: string;
      copyAnnouncementButton: string;
      announcementCopied: string;
      madeWithLove: string;
    };
    whatsappAnnouncement: {
      header: string;
      ctaLine: string;
    };
  };
}

export const wedding: WeddingConfig = {
  locale: 'fr-FR',
  ogLocale: 'fr_FR',
  siteUrl: 'TODO_URL',
  couple: {
    partner1: 'TODO_PRENOM_1',
    partner2: 'TODO_PRENOM_2',
    monogram: '',
    familiesLabel: '',
    familyDua: '',
    invocation: '',
    invitationFormula: `بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ

As-salamou alaykoum wa rahmatoullahi wa barakatouh 🤗

« Et parmi Ses signes, Il a créé de vous, pour vous, des épouses afin que vous trouviez auprès d’elles la tranquillité ; et Il a mis entre vous de l’affection et de la miséricorde. »

Sourate Ar-Rûm (30), verset 21. 🤍

C’est avec une immense joie et une profonde gratitude envers Allah SWT que nous vous annonçons notre mariage, qui sera célébré le samedi 26 décembre 2026, In Sha Allah, à la mosquée de HLM Grand Médine. 💍

À l’issue de la cérémonie, nous aurons le plaisir de vous accueillir à Ouest Foire, à côté de la pharmacie Khandar, chez la mariée. 🏡

Votre présence, vos prières et vos bénédictions rendront ce moment encore plus précieux. ❤️

Qu’Allah bénisse notre union, y mette amour, paix et miséricorde, et nous accorde un foyer rempli de baraka. 🤲🏽

Qu’Allah vous préserve et vous comble de Ses bienfaits.

Avec toute notre affection,

💍 BAMBA & ASTOU
📅 Samedi 26 décembre 2026 · 16h45
🕌 Takk Jakk, HLM grand Medine
🎇 celebration, Ouest Foire Pharmacie Xandar

📍 Retrouvez le programme de la journée et le plan d’accès ici :`,
    photo: '/images/couple.jpg',
    photoPlaceholder: '/images/couple-placeholder.svg',
    photoAlt: 'Photo des mariés',
  },
  event: {
    date: '2026-12-26',
    welcomeTime: 'TODO_HEURE_ACCUEIL',
    startTime: 'TODO_HEURE',
    endTime: 'TODO_HEURE_FIN',
    timezone: 'Africa/Dakar',
    defaultDurationHours: 6,
  },
  venue: {
    name: 'Ouest Foire',
    address: 'Ouest Foire, pharmacie Xandar',
    city: 'Dakar',
    country: 'Sénégal',
    lat: 14.75128,
    lng: -17.47232,
    landmark: 'Pharmacie Xandar',
  },
  schedule: [
    {
      time: '16:45',
      title: 'Takk Jakk',
      location: 'HLM Grand Médine',
      address: 'Mosquée HLM Grand Médine, Dakar, Sénégal',
      lat: 14.757699,
      lng: -17.449794,
    },
    {
      time: '18:00',
      title: 'Célébration',
      location: 'Ouest Foire, pharmacie Xandar',
      description: 'Avec la famille et les amis',
      address: 'Ouest Foire, Dakar',
      landmark: 'Pharmacie Xandar',
      lat: 14.75128,
      lng: -17.47232,
    },
    {
      date: '2026-12-27',
      time: 'Toute la journée',
      title: 'Thiétal chez le marié',
      location: 'Cité Gadaye, Guédiawaye',
      address: 'Cité Gadaye, Guédiawaye, Sénégal',
      landmark: 'Terminus des lignes 42 et 30',
    },
  ],
  practicalInfo: {
    enabled: false,
    dressCode: 'TODO_DRESSCODE',
    dressCodeColors: [],
    accommodation: 'TODO_INFOS_HEBERGEMENT',
    transport: 'TODO_INFOS_TRANSPORT',
    parking: 'TODO_INFOS_PARKING',
    notes: 'TODO_INFOS',
  },
  gifts: {
    enabled: false,
    message: 'TODO_CAGNOTTE',
    methods: [
      {
        provider: 'Wave',
        details: 'TODO_CAGNOTTE_WAVE',
      },
      {
        provider: 'Orange Money',
        details: 'TODO_CAGNOTTE_ORANGE_MONEY',
      },
    ],
  },
  coordinator: {
    name: 'TODO_CONTACT_NOM',
    whatsapp: 'TODO_CONTACT',
    role: 'Côté famille du marié',
    secondaryName: '',
    secondaryWhatsapp: '',
    secondaryRole: 'Côté famille de la mariée',
    thirdName: '',
    thirdWhatsapp: '',
    thirdRole: 'Côté famille du marié',
    fourthName: '',
    fourthWhatsapp: '',
    fourthRole: 'Côté famille de la mariée',
    fifthName: '',
    fifthWhatsapp: '',
    fifthRole: 'Côté famille du marié',
    sixthName: '',
    sixthWhatsapp: '',
    sixthRole: 'Côté famille du marié',
  },
  rsvp: {
    deadline: 'TODO_DATE_RSVP',
    maxGuests: 6,
    askPhone: true,
  },
  theme: {
    accentPreset: 'editorial-dusk',
    presets: {
      'editorial-dusk': {
        background: '#FCF6EC',
        surface: '#FFFDF9',
        surfaceAlt: '#F4E5DB',
        gold: '#D6B370',
        goldLight: '#EDD5A2',
        goldDark: '#9A7840',
        accent: '#6E2233',
        accentDark: '#3A0E19',
        accentSoft: '#F6E8E8',
        text: '#2B1B15',
        textMuted: '#735B52',
      },
      'ivory-royal': {
        background: '#FAF7F2',
        surface: '#FFFFFF',
        surfaceAlt: '#F2EBE0',
        gold: '#C7B299',
        goldLight: '#E5D8C7',
        goldDark: '#8C775E',
        accent: '#786550',
        accentDark: '#5E4E3D',
        accentSoft: '#F5EFE7',
        text: '#3B342D',
        textMuted: '#7A6F63',
      },
      'deep-green': {
        background: '#FAF6F0',
        surface: '#FFFFFF',
        surfaceAlt: '#F3ECE1',
        gold: '#C5A059',
        goldLight: '#DFC58B',
        goldDark: '#9A7835',
        accent: '#1E4235',
        accentDark: '#132C23',
        accentSoft: '#EBF2EE',
        text: '#23201C',
        textMuted: '#665E54',
      },
      burgundy: {
        background: '#FAF6F0',
        surface: '#FFFFFF',
        surfaceAlt: '#F4ECE8',
        gold: '#C5A059',
        goldLight: '#DFC58B',
        goldDark: '#9A7835',
        accent: '#6B2434',
        accentDark: '#4D1723',
        accentSoft: '#F6EAEB',
        text: '#261D1F',
        textMuted: '#6A5B5E',
      },
    },
    fonts: {
      heading: 'Cormorant Garamond',
      body: 'Inter',
    },
  },
  experience: {
    envelopeEnabled: true,
    scratchDateEnabled: true,
    musicEnabled: true,
    musicUrl: '',
    inlineMapEnabled: true,
  },
  guests: {},
  texts: {
    meta: {
      titleSuffix: 'Faire-part de mariage',
      descriptionPrefix: 'Vous êtes invité(e) à célébrer le mariage de',
    },
    envelope: {
      openHint: 'Touchez le sceau pour ouvrir',
      openAction: 'Ouvrir l’invitation',
      sealAriaLabel: 'Ouvrir l’enveloppe du faire-part de mariage',
    },
    music: {
      playLabel: 'Activer la musique d’ambiance',
      pauseLabel: 'Mettre la musique en pause',
    },
    scratchDate: {
      title: 'La date',
      prompt: 'Gratte les cases pour découvrir la date.',
      dayLabel: 'Jour',
      monthLabel: 'Mois',
      yearLabel: 'Année',
      revealAll: 'Tout révéler',
    },
    hero: {
      eyebrow: 'Faire-part de mariage',
      ctaRsvp: 'Confirmer ma présence',
      scrollHint: 'Découvrir le programme',
      photoTodoBadge: 'Photo à remplacer : public/images/couple.jpg',
    },
    poster: {
      sectionTitle: 'L’affiche du mariage',
      sectionSubtitle: 'Touchez l’affiche pour l’agrandir ou téléchargez-la pour la partager.',
      inviteLine: 'vous invitent à célébrer leur mariage',
      zoomHint: 'Toucher pour agrandir',
      zoomAction: 'Agrandir l’affiche',
      closeZoom: 'Fermer l’aperçu',
      downloadPng: 'Télécharger l’affiche',
      downloadStory: 'Format Story (9:16)',
      photoTodoNote: 'Placez la photo HD dans public/images/couple.jpg',
    },
    countdown: {
      sectionTitle: 'Compte à rebours',
      sectionSubtitle: 'Avant de célébrer ce grand jour ensemble',
      days: 'Jours',
      hours: 'Heures',
      minutes: 'Minutes',
      seconds: 'Secondes',
      todayTitle: 'C’est le grand jour !',
      todayMessage: 'Nous avons hâte de célébrer notre mariage avec vous aujourd’hui.',
      passedTitle: 'Merci d’avoir célébré avec nous',
      passedMessage: 'Votre présence et vos pensées ont rendu cette journée inoubliable.',
      pendingDateNotice: 'La date exacte reste à renseigner dans la configuration (TODO_DATE).',
    },
    dateTime: {
      sectionTitle: 'Date & Heure',
      welcomeLabel: 'Accueil des invités',
      startLabel: 'Début de la cérémonie',
      timezoneLabel: 'Fuseau horaire',
      addToCalendarIcs: 'Ajouter au calendrier (.ics)',
      addToGoogleCalendar: 'Google Agenda',
    },
    venue: {
      sectionTitle: 'Le lieu',
      tapToOpenMap: 'Ouvrir la carte et l’itinéraire',
      viewGoogleMapsCta: 'Voir l’itinéraire sur Google Maps',
      openFullscreenMap: 'Ouvrir la carte complète',
      otherAppsButton: 'Waze, Apple Maps & adresse',
      landmarkLabel: 'Repère d’accès',
      modalTitle: 'Plan d’accès & Itinéraire',
      closeModal: 'Fermer la carte',
      copyAddress: 'Copier l’adresse',
      addressCopied: 'Adresse copiée',
      openInAppsTitle: 'Ouvrir l’itinéraire dans',
      offlineNotice: 'Même sans connexion à la carte, les boutons d’itinéraire et l’adresse restent utilisables.',
      mapPendingCoords: 'Carte en attente des coordonnées GPS exactes (TODO_LAT, TODO_LNG).',
      mapLoadError: 'La carte interactive n’a pas pu se charger. Utilisez les boutons d’itinéraire ci-dessous.',
      coordinatesLabel: 'Coordonnées GPS',
      navApps: {
        googleMaps: 'Google Maps',
        waze: 'Waze',
        appleMaps: 'Apple Maps',
        androidGeo: 'Choisir une application GPS',
      },
    },
    schedule: {
      sectionTitle: 'Programme de la journée',
      sectionSubtitle: 'Les temps forts de notre célébration',
      openStepMap: 'Voir la carte et l’itinéraire',
    },
    wishes: {
      sectionTitle: 'Prières & Vœux des proches',
      sectionSubtitle: 'Vos bénédictions et mots d’affection pour les mariés',
    },
    practical: {
      sectionTitle: 'Informations pratiques',
      sectionSubtitle: 'Tout ce qu’il faut savoir pour préparer votre venue',
      dressCodeTitle: 'Dress code',
      accommodationTitle: 'Hébergement',
      transportTitle: 'Transport',
      parkingTitle: 'Parking',
      notesTitle: 'À noter',
      giftsTitle: 'Cagnotte & Cadeaux',
      copyGiftDetails: 'Copier',
      copiedLabel: 'Copié',
      coordinatorTitle: 'Besoin d’un renseignement ?',
      coordinatorSubtitle: 'Contactez notre coordinateur sur WhatsApp.',
      whatsappCta: 'Écrire sur WhatsApp',
      whatsappPrefill: 'Bonjour, je vous écris au sujet du mariage de',
      whatsappPending: 'Numéro WhatsApp du coordinateur à renseigner (TODO_CONTACT).',
    },
    rsvp: {
      sectionTitle: 'Confirmer ma présence',
      sectionSubtitle: 'Merci de nous indiquer si vous serez parmi nous.',
      deadlinePrefix: 'Merci de répondre avant le',
      fullNameLabel: 'Votre nom et prénom',
      fullNamePlaceholder: 'Ex. Aminata Ndiaye',
      attendingLabel: 'Serez-vous présent(e) ?',
      attendingYes: 'Oui, avec joie',
      attendingNo: 'Non, malheureusement',
      guestsCountLabel: 'Nombre de personnes (vous compris)',
      guestsCountHelper: 'Indiquez le nombre total de participants pour votre réponse.',
      phoneLabel: 'Téléphone WhatsApp',
      phonePlaceholder: 'Ex. +221 77 000 00 00',
      phoneOptional: 'Optionnel',
      messageLabel: 'Un petit mot pour les mariés',
      messagePlaceholder: 'Vos vœux, une allergie alimentaire ou une précision…',
      messageOptional: 'Optionnel',
      submitButton: 'Envoyer ma confirmation',
      submittingButton: 'Envoi en cours…',
      thankYouAttendingTitle: 'Merci, votre présence est confirmée !',
      thankYouAttendingMessage: 'Nous avons très hâte de célébrer ce moment à vos côtés.',
      thankYouDeclinedTitle: 'Merci de nous avoir prévenus',
      thankYouDeclinedMessage: 'Nous penserons bien à vous en ce jour spécial.',
      demoModeNotice: 'Mode aperçu local : aucune base Supabase configurée (.env.local).',
      duplicateError: 'Une confirmation a déjà été enregistrée à ce nom. Pour la modifier, écrivez au coordinateur sur WhatsApp.',
      rateLimitError: 'Trop de tentatives en peu de temps. Merci de patienter quelques minutes avant de réessayer.',
      genericError: 'Impossible d’enregistrer votre réponse pour le moment. Merci de réessayer ou d’écrire sur WhatsApp.',
      newResponseAction: 'Enregistrer une autre réponse',
    },
    footer: {
      shareTitle: 'Partager le faire-part',
      shareSubtitle: 'Transmettez l’invitation en un geste sur WhatsApp.',
      shareWhatsAppButton: 'Partager sur WhatsApp',
      copyAnnouncementButton: 'Copier le message d’annonce',
      announcementCopied: 'Message copié',
      madeWithLove: 'Avec toute notre affection',
    },
    whatsappAnnouncement: {
      header: '✨ Nous avons la joie de vous annoncer notre mariage ✨',
      ctaLine: 'Tous les détails, le programme et le plan d’accès ici 👇',
    },
  },
};

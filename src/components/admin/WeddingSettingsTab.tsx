'use client';

import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Calendar,
  Camera,
  ExternalLink,
  Heart,
  Loader2,
  MapPin,
  Palette,
  Plus,
  Save,
  Settings,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  GiftMethod,
  ScheduleStep,
  ThemePresetName,
  WeddingConfig,
} from '@/config/wedding';
import type { WeddingOverrides } from '@/lib/wedding-config-schema';

interface WeddingSettingsTabProps {
  config: WeddingConfig;
  hasCouplePhoto: boolean;
  photoVersion: string;
  onSaved: (next: {
    config: WeddingConfig;
    hasCouplePhoto: boolean;
    photoVersion: string;
  }) => void;
  onNotify: (msg: string, isError?: boolean) => void;
}

/**
 * Redimensionne et compresse une image côté navigateur en JPEG <= 200 Ko
 * pour respecter les performances mobiles (LCP < 2,5 s en 4G).
 */
async function compressImageFile(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const maxDimension = 1400;
  const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas indisponible');
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  // Compression progressive pour rester sous ~200 Ko
  for (const quality of [0.84, 0.74, 0.64, 0.52]) {
    const dataUrl = canvas.toDataURL('image/jpeg', quality);
    if (dataUrl.length < 275_000) {
      return dataUrl;
    }
  }
  return canvas.toDataURL('image/jpeg', 0.45);
}

/**
 * Extrait latitude & longitude depuis un texte brut (« 14.69278, -17.44667 »)
 * ou une URL Google Maps (@lat,lng ou q=lat,lng ou destination=lat,lng).
 */
function parseCoordinatesFromInput(input: string): { lat: string; lng: string } | null {
  const patterns = [
    /@(-?\d{1,2}\.\d+),(-?\d{1,3}\.\d+)/,
    /[?&](?:q|ll|destination|daddr)=(-?\d{1,2}\.\d+),\s*(-?\d{1,3}\.\d+)/,
    /(-?\d{1,2}\.\d{3,})\s*[,;\s]\s*(-?\d{1,3}\.\d{3,})/,
  ];
  for (const re of patterns) {
    const m = re.exec(input.trim());
    if (m) {
      const lat = Number(m[1]);
      const lng = Number(m[2]);
      if (lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
        return { lat: m[1], lng: m[2] };
      }
    }
  }
  return null;
}

export function WeddingSettingsTab({
  config,
  hasCouplePhoto,
  photoVersion,
  onSaved,
  onNotify,
}: WeddingSettingsTabProps) {
  const [partner1, setPartner1] = useState(config.couple.partner1);
  const [partner2, setPartner2] = useState(config.couple.partner2);
  const [invitationFormula, setInvitationFormula] = useState(
    config.couple.invitationFormula
  );

  const [date, setDate] = useState(config.event.date);
  const [welcomeTime, setWelcomeTime] = useState(config.event.welcomeTime);
  const [startTime, setStartTime] = useState(config.event.startTime);
  const [endTime, setEndTime] = useState(config.event.endTime);
  const [timezone, setTimezone] = useState(config.event.timezone);

  const [venueName, setVenueName] = useState(config.venue.name);
  const [venueAddress, setVenueAddress] = useState(config.venue.address);
  const [venueCity, setVenueCity] = useState(config.venue.city);
  const [venueCountry, setVenueCountry] = useState(config.venue.country);
  const [venueLat, setVenueLat] = useState(String(config.venue.lat));
  const [venueLng, setVenueLng] = useState(String(config.venue.lng));
  const [venueLandmark, setVenueLandmark] = useState(config.venue.landmark);
  const [mapsPasteInput, setMapsPasteInput] = useState('');

  const [schedule, setSchedule] = useState<ScheduleStep[]>(config.schedule);

  const [coordinatorName, setCoordinatorName] = useState(config.coordinator.name);
  const [coordinatorWhatsapp, setCoordinatorWhatsapp] = useState(
    config.coordinator.whatsapp
  );
  const [rsvpDeadline, setRsvpDeadline] = useState(config.rsvp.deadline);
  const [rsvpMaxGuests, setRsvpMaxGuests] = useState(config.rsvp.maxGuests);
  const [rsvpAskPhone, setRsvpAskPhone] = useState(config.rsvp.askPhone);
  const [siteUrl, setSiteUrl] = useState(config.siteUrl);

  const [practicalEnabled, setPracticalEnabled] = useState(
    config.practicalInfo.enabled
  );
  const [dressCode, setDressCode] = useState(config.practicalInfo.dressCode);
  const [parking, setParking] = useState(config.practicalInfo.parking);
  const [transport, setTransport] = useState(config.practicalInfo.transport);
  const [accommodation, setAccommodation] = useState(
    config.practicalInfo.accommodation
  );
  const [notes, setNotes] = useState(config.practicalInfo.notes);

  const [giftsEnabled, setGiftsEnabled] = useState(config.gifts.enabled);
  const [giftsMessage, setGiftsMessage] = useState(config.gifts.message);
  const [giftMethods, setGiftMethods] = useState<GiftMethod[]>(config.gifts.methods);

  const [accentPreset, setAccentPreset] = useState<ThemePresetName>(
    config.theme.accentPreset
  );

  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    try {
      const dataUrl = await compressImageFile(file);
      const res = await fetch('/api/admin/photo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dataUrl }),
      });
      const payload = (await res.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
        hasCouplePhoto?: boolean;
        photoVersion?: string;
      } | null;

      if (!res.ok || !payload?.ok) {
        onNotify(payload?.error ?? 'Upload impossible.', true);
        return;
      }

      onSaved({
        config,
        hasCouplePhoto: Boolean(payload.hasCouplePhoto),
        photoVersion: payload.photoVersion ?? String(Date.now()),
      });
      onNotify('Photo des mariés enregistrée et optimisée pour mobile.');
    } catch {
      onNotify('Impossible de traiter cette image.', true);
    } finally {
      setUploadingPhoto(false);
      e.target.value = '';
    }
  };

  const handlePhotoDelete = async () => {
    if (!window.confirm('Supprimer la photo téléversée ?')) return;
    setUploadingPhoto(true);
    try {
      const res = await fetch('/api/admin/photo', { method: 'DELETE' });
      const payload = (await res.json().catch(() => null)) as {
        ok?: boolean;
        hasCouplePhoto?: boolean;
        photoVersion?: string;
      } | null;
      if (res.ok && payload?.ok) {
        onSaved({
          config,
          hasCouplePhoto: Boolean(payload.hasCouplePhoto),
          photoVersion: payload.photoVersion ?? String(Date.now()),
        });
        onNotify('Photo supprimée.');
      }
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleExtractCoords = () => {
    const parsed = parseCoordinatesFromInput(mapsPasteInput);
    if (!parsed) {
      onNotify(
        'Aucune coordonnée détectée. Collez un lien Google Maps ou « 14.69278, -17.44667 ».',
        true
      );
      return;
    }
    setVenueLat(parsed.lat);
    setVenueLng(parsed.lng);
    setMapsPasteInput('');
    onNotify(`Coordonnées extraites : ${parsed.lat}, ${parsed.lng}`);
  };

  const updateStep = (index: number, patch: Partial<ScheduleStep>) => {
    setSchedule((prev) =>
      prev.map((step, i) => (i === index ? { ...step, ...patch } : step))
    );
  };

  const moveStep = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= schedule.length) return;
    setSchedule((prev) => {
      const next = [...prev];
      const temp = next[index];
      next[index] = next[target];
      next[target] = temp;
      return next;
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const overrides: WeddingOverrides = {
      siteUrl: siteUrl.trim(),
      couple: {
        partner1: partner1.trim() || 'TODO_PRENOM_1',
        partner2: partner2.trim() || 'TODO_PRENOM_2',
        invitationFormula: invitationFormula.trim(),
      },
      event: {
        date: date.trim(),
        welcomeTime: welcomeTime.trim(),
        startTime: startTime.trim(),
        endTime: endTime.trim(),
        timezone: timezone.trim() || 'Africa/Dakar',
      },
      venue: {
        name: venueName.trim(),
        address: venueAddress.trim(),
        city: venueCity.trim(),
        country: venueCountry.trim(),
        lat: venueLat.trim(),
        lng: venueLng.trim(),
        landmark: venueLandmark.trim(),
      },
      schedule: schedule.filter((s) => s.title.trim().length > 0),
      coordinator: {
        name: coordinatorName.trim(),
        whatsapp: coordinatorWhatsapp.trim(),
      },
      rsvp: {
        deadline: rsvpDeadline.trim(),
        maxGuests: Math.max(1, Math.min(20, Number(rsvpMaxGuests) || 6)),
        askPhone: rsvpAskPhone,
      },
      practicalInfo: {
        enabled: practicalEnabled,
        dressCode: dressCode.trim(),
        parking: parking.trim(),
        transport: transport.trim(),
        accommodation: accommodation.trim(),
        notes: notes.trim(),
      },
      gifts: {
        enabled: giftsEnabled,
        message: giftsMessage.trim(),
        methods: giftMethods.filter(
          (m) => m.provider.trim().length > 0 && m.details.trim().length > 0
        ),
      },
      theme: {
        accentPreset,
      },
    };

    try {
      const res = await fetch('/api/admin/config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(overrides),
      });
      const payload = (await res.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
        config?: WeddingConfig;
        hasCouplePhoto?: boolean;
        photoVersion?: string;
      } | null;

      if (!res.ok || !payload?.ok || !payload.config) {
        onNotify(payload?.error ?? 'Enregistrement impossible.', true);
        return;
      }

      onSaved({
        config: payload.config,
        hasCouplePhoto: Boolean(payload.hasCouplePhoto),
        photoVersion: payload.photoVersion ?? photoVersion,
      });
      onNotify('Informations du mariage enregistrées !');
    } catch {
      onNotify('Erreur réseau lors de l’enregistrement.', true);
    } finally {
      setSaving(false);
    }
  };

  const validDateForPicker = /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : '';
  const validWelcomePicker = /^\d{2}:\d{2}$/.test(welcomeTime) ? welcomeTime : '';
  const validStartPicker = /^\d{2}:\d{2}$/.test(startTime) ? startTime : '';
  const validEndPicker = /^\d{2}:\d{2}$/.test(endTime) ? endTime : '';

  const previewMapUrl =
    /^-?\d+(\.\d+)?$/.test(venueLat.trim()) && /^-?\d+(\.\d+)?$/.test(venueLng.trim())
      ? `https://www.google.com/maps?q=${venueLat.trim()},${venueLng.trim()}`
      : null;

  return (
    <form onSubmit={handleSave} className="space-y-6 pb-24">
      {/* 1. Les mariés & photo */}
      <section className="rounded-2xl border border-gold/45 bg-surface p-5 shadow-card">
        <div className="mb-4 flex items-center gap-2">
          <Heart className="h-5 w-5 text-gold-dark" aria-hidden="true" />
          <h2 className="font-serif text-2xl font-semibold text-accent">
            Les mariés &amp; photo
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="cfg-partner1" className="mb-1 block text-xs font-semibold text-accent">
              Prénom 1 *
            </label>
            <input
              id="cfg-partner1"
              type="text"
              value={partner1}
              onChange={(e) => setPartner1(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-gold/45 bg-ivory px-3.5 text-sm"
            />
          </div>
          <div>
            <label htmlFor="cfg-partner2" className="mb-1 block text-xs font-semibold text-accent">
              Prénom 2 *
            </label>
            <input
              id="cfg-partner2"
              type="text"
              value={partner2}
              onChange={(e) => setPartner2(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-gold/45 bg-ivory px-3.5 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="cfg-formula" className="mb-1 block text-xs font-semibold text-accent">
              Formule d’invitation (familles, parents — optionnel)
            </label>
            <textarea
              id="cfg-formula"
              rows={2}
              value={invitationFormula}
              onChange={(e) => setInvitationFormula(e.target.value)}
              placeholder="Ex. Les familles X et Y ont la joie de vous convier au mariage de leurs enfants…"
              className="w-full rounded-xl border border-gold/45 bg-ivory px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        {/* Upload photo */}
        <div className="mt-5 flex flex-col gap-4 rounded-xl border border-gold/35 bg-ivory p-4 sm:flex-row sm:items-center">
          <div className="h-28 w-24 shrink-0 overflow-hidden rounded-xl border border-gold/60 bg-accent">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={
                hasCouplePhoto
                  ? `/api/couple-photo?v=${encodeURIComponent(photoVersion)}`
                  : config.couple.photoPlaceholder
              }
              alt="Aperçu photo des mariés"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="flex-1">
            <p className="flex items-center gap-1.5 text-sm font-semibold text-accent">
              <Camera className="h-4 w-4 text-gold-dark" aria-hidden="true" />
              <span>Photo des mariés (en-tête, affiche &amp; aperçu WhatsApp)</span>
            </p>
            <p className="mt-1 text-xs text-ink-muted">
              Compression automatique en JPEG optimisé (&lt; 200 Ko) pour un chargement rapide en 4G.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <label className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl bg-accent px-4 text-xs font-semibold text-ivory hover:bg-accent-dark">
                {uploadingPhoto ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Upload className="h-4 w-4 text-gold-light" aria-hidden="true" />
                )}
                <span>{uploadingPhoto ? 'Traitement…' : 'Choisir une photo'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handlePhotoUpload}
                  disabled={uploadingPhoto}
                  className="sr-only"
                />
              </label>
              {hasCouplePhoto && (
                <button
                  type="button"
                  onClick={() => void handlePhotoDelete()}
                  disabled={uploadingPhoto}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 text-xs font-medium text-rose-700 hover:bg-rose-100"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Retirer</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Date & horaires */}
      <section className="rounded-2xl border border-gold/45 bg-surface p-5 shadow-card">
        <div className="mb-4 flex items-center gap-2">
          <Calendar className="h-5 w-5 text-gold-dark" aria-hidden="true" />
          <h2 className="font-serif text-2xl font-semibold text-accent">
            Date &amp; horaires
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="cfg-date" className="mb-1 block text-xs font-semibold text-accent">
              Date de la cérémonie (AAAA-MM-JJ) *
            </label>
            <input
              id="cfg-date"
              type="date"
              value={validDateForPicker}
              onChange={(e) => setDate(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-gold/45 bg-ivory px-3.5 text-sm"
            />
            {!validDateForPicker && (
              <p className="mt-1 text-[11px] text-ink-muted">Valeur actuelle : {date}</p>
            )}
          </div>

          <div>
            <label htmlFor="cfg-tz" className="mb-1 block text-xs font-semibold text-accent">
              Fuseau horaire
            </label>
            <input
              id="cfg-tz"
              type="text"
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              placeholder="Africa/Dakar"
              className="min-h-[44px] w-full rounded-xl border border-gold/45 bg-ivory px-3.5 text-sm"
            />
          </div>

          <div>
            <label htmlFor="cfg-welcome" className="mb-1 block text-xs font-semibold text-accent">
              Heure d’accueil
            </label>
            <input
              id="cfg-welcome"
              type="time"
              value={validWelcomePicker}
              onChange={(e) => setWelcomeTime(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-gold/45 bg-ivory px-3.5 text-sm"
            />
          </div>

          <div>
            <label htmlFor="cfg-start" className="mb-1 block text-xs font-semibold text-accent">
              Heure de début *
            </label>
            <input
              id="cfg-start"
              type="time"
              value={validStartPicker}
              onChange={(e) => setStartTime(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-gold/45 bg-ivory px-3.5 text-sm"
            />
          </div>

          <div>
            <label htmlFor="cfg-end" className="mb-1 block text-xs font-semibold text-accent">
              Heure de fin (pour le fichier .ics)
            </label>
            <input
              id="cfg-end"
              type="time"
              value={validEndPicker}
              onChange={(e) => setEndTime(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-gold/45 bg-ivory px-3.5 text-sm"
            />
          </div>
        </div>
      </section>

      {/* 3. Lieu & localisation GPS */}
      <section className="rounded-2xl border border-gold/45 bg-surface p-5 shadow-card">
        <div className="mb-4 flex items-center gap-2">
          <MapPin className="h-5 w-5 text-gold-dark" aria-hidden="true" />
          <h2 className="font-serif text-2xl font-semibold text-accent">
            Lieu &amp; localisation GPS
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="cfg-venue-name" className="mb-1 block text-xs font-semibold text-accent">
              Nom du lieu *
            </label>
            <input
              id="cfg-venue-name"
              type="text"
              value={venueName}
              onChange={(e) => setVenueName(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-gold/45 bg-ivory px-3.5 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="cfg-venue-address" className="mb-1 block text-xs font-semibold text-accent">
              Adresse complète
            </label>
            <input
              id="cfg-venue-address"
              type="text"
              value={venueAddress}
              onChange={(e) => setVenueAddress(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-gold/45 bg-ivory px-3.5 text-sm"
            />
          </div>
          <div>
            <label htmlFor="cfg-venue-city" className="mb-1 block text-xs font-semibold text-accent">
              Ville *
            </label>
            <input
              id="cfg-venue-city"
              type="text"
              value={venueCity}
              onChange={(e) => setVenueCity(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-gold/45 bg-ivory px-3.5 text-sm"
            />
          </div>
          <div>
            <label htmlFor="cfg-venue-country" className="mb-1 block text-xs font-semibold text-accent">
              Pays
            </label>
            <input
              id="cfg-venue-country"
              type="text"
              value={venueCountry}
              onChange={(e) => setVenueCountry(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-gold/45 bg-ivory px-3.5 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="cfg-venue-landmark" className="mb-1 block text-xs font-semibold text-accent">
              Repère pour trouver le lieu (si pas d’adresse précise)
            </label>
            <input
              id="cfg-venue-landmark"
              type="text"
              value={venueLandmark}
              onChange={(e) => setVenueLandmark(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-gold/45 bg-ivory px-3.5 text-sm"
            />
          </div>

          {/* Extraction rapide Google Maps */}
          <div className="rounded-xl border border-gold/40 bg-ivory p-3.5 sm:col-span-2">
            <label className="mb-1.5 block text-xs font-semibold text-gold-dark">
              Astuce : coller un lien Google Maps ou « latitude, longitude »
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                value={mapsPasteInput}
                onChange={(e) => setMapsPasteInput(e.target.value)}
                placeholder="Ex. 14.69278, -17.44667 ou URL Google Maps"
                className="min-h-[42px] flex-1 rounded-lg border border-gold/45 bg-surface px-3 text-xs"
              />
              <button
                type="button"
                onClick={handleExtractCoords}
                className="min-h-[42px] rounded-lg bg-accent px-4 text-xs font-semibold text-ivory hover:bg-accent-dark"
              >
                Extraire lat / lng
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="cfg-lat" className="mb-1 block text-xs font-semibold text-accent">
              Latitude (5 décimales min.) *
            </label>
            <input
              id="cfg-lat"
              type="text"
              value={venueLat}
              onChange={(e) => setVenueLat(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-gold/45 bg-ivory px-3.5 font-mono text-sm"
            />
          </div>
          <div>
            <label htmlFor="cfg-lng" className="mb-1 block text-xs font-semibold text-accent">
              Longitude (5 décimales min.) *
            </label>
            <input
              id="cfg-lng"
              type="text"
              value={venueLng}
              onChange={(e) => setVenueLng(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-gold/45 bg-ivory px-3.5 font-mono text-sm"
            />
          </div>
        </div>

        {previewMapUrl && (
          <a
            href={previewMapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-accent underline underline-offset-4"
          >
            <span>Vérifier ce point dans Google Maps</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        )}
      </section>

      {/* 4. Programme de la journée */}
      <section className="rounded-2xl border border-gold/45 bg-surface p-5 shadow-card">
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 className="font-serif text-2xl font-semibold text-accent">
            Programme de la journée
          </h2>
          <button
            type="button"
            onClick={() =>
              setSchedule((prev) => [
                ...prev,
                { time: '', title: '', location: venueName },
              ])
            }
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-accent px-3.5 text-xs font-semibold text-ivory hover:bg-accent-dark"
          >
            <Plus className="h-4 w-4 text-gold-light" aria-hidden="true" />
            <span>Ajouter une étape</span>
          </button>
        </div>

        <div className="space-y-3">
          {schedule.map((step, index) => (
            <div
              key={index}
              className="rounded-xl border border-gold/40 bg-ivory p-3.5"
            >
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold text-gold-dark">
                  Étape {index + 1}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => moveStep(index, -1)}
                    disabled={index === 0}
                    aria-label="Monter"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-gold/40 bg-surface text-accent disabled:opacity-40"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveStep(index, 1)}
                    disabled={index === schedule.length - 1}
                    aria-label="Descendre"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-gold/40 bg-surface text-accent disabled:opacity-40"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setSchedule((prev) => prev.filter((_, i) => i !== index))
                    }
                    aria-label="Supprimer l'étape"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <div className="grid gap-2.5 sm:grid-cols-3">
                <input
                  type="text"
                  placeholder="Heure (ex. 16:00)"
                  value={step.time}
                  onChange={(e) => updateStep(index, { time: e.target.value })}
                  className="min-h-[42px] rounded-lg border border-gold/45 bg-surface px-3 text-sm"
                />
                <input
                  type="text"
                  placeholder="Titre de l’étape *"
                  value={step.title}
                  onChange={(e) => updateStep(index, { title: e.target.value })}
                  className="min-h-[42px] rounded-lg border border-gold/45 bg-surface px-3 text-sm sm:col-span-2"
                />
                <input
                  type="text"
                  placeholder="Lieu"
                  value={step.location}
                  onChange={(e) => updateStep(index, { location: e.target.value })}
                  className="min-h-[42px] rounded-lg border border-gold/45 bg-surface px-3 text-sm"
                />
                <input
                  type="text"
                  placeholder="Détails (optionnel)"
                  value={step.description ?? ''}
                  onChange={(e) => updateStep(index, { description: e.target.value })}
                  className="min-h-[42px] rounded-lg border border-gold/45 bg-surface px-3 text-sm sm:col-span-2"
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Coordinateur, RSVP & Site */}
      <section className="rounded-2xl border border-gold/45 bg-surface p-5 shadow-card">
        <div className="mb-4 flex items-center gap-2">
          <Settings className="h-5 w-5 text-gold-dark" aria-hidden="true" />
          <h2 className="font-serif text-2xl font-semibold text-accent">
            Coordinateur, RSVP &amp; lien du site
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="cfg-coord-name" className="mb-1 block text-xs font-semibold text-accent">
              Nom du coordinateur
            </label>
            <input
              id="cfg-coord-name"
              type="text"
              value={coordinatorName}
              onChange={(e) => setCoordinatorName(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-gold/45 bg-ivory px-3.5 text-sm"
            />
          </div>
          <div>
            <label htmlFor="cfg-coord-wa" className="mb-1 block text-xs font-semibold text-accent">
              WhatsApp coordinateur (ex. 221770000000) *
            </label>
            <input
              id="cfg-coord-wa"
              type="text"
              value={coordinatorWhatsapp}
              onChange={(e) => setCoordinatorWhatsapp(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-gold/45 bg-ivory px-3.5 font-mono text-sm"
            />
          </div>
          <div>
            <label htmlFor="cfg-rsvp-deadline" className="mb-1 block text-xs font-semibold text-accent">
              Date limite RSVP
            </label>
            <input
              id="cfg-rsvp-deadline"
              type="text"
              value={rsvpDeadline}
              onChange={(e) => setRsvpDeadline(e.target.value)}
              placeholder="Ex. 10 décembre 2026"
              className="min-h-[44px] w-full rounded-xl border border-gold/45 bg-ivory px-3.5 text-sm"
            />
          </div>
          <div>
            <label htmlFor="cfg-rsvp-max" className="mb-1 block text-xs font-semibold text-accent">
              Personnes max par réponse
            </label>
            <input
              id="cfg-rsvp-max"
              type="number"
              min={1}
              max={20}
              value={rsvpMaxGuests}
              onChange={(e) => setRsvpMaxGuests(Number(e.target.value))}
              className="min-h-[44px] w-full rounded-xl border border-gold/45 bg-ivory px-3.5 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="cfg-site-url" className="mb-1 block text-xs font-semibold text-accent">
              URL publique du site (HTTPS) *
            </label>
            <input
              id="cfg-site-url"
              type="text"
              value={siteUrl}
              onChange={(e) => setSiteUrl(e.target.value)}
              placeholder="https://prenom1-et-prenom2.vercel.app"
              className="min-h-[44px] w-full rounded-xl border border-gold/45 bg-ivory px-3.5 text-sm"
            />
          </div>
          <label className="flex cursor-pointer items-center gap-2.5 sm:col-span-2">
            <input
              type="checkbox"
              checked={rsvpAskPhone}
              onChange={(e) => setRsvpAskPhone(e.target.checked)}
              className="h-4 w-4 accent-accent"
            />
            <span className="text-sm text-ink">
              Proposer le champ téléphone (optionnel) dans le formulaire RSVP
            </span>
          </label>
        </div>
      </section>

      {/* 6. Sections optionnelles (activables / désactivables) */}
      <section className="rounded-2xl border border-gold/45 bg-surface p-5 shadow-card">
        <h2 className="font-serif text-2xl font-semibold text-accent">
          Blocs optionnels (Infos pratiques &amp; Cagnotte)
        </h2>
        <p className="mt-1 text-xs text-ink-muted">
          Activez ces blocs uniquement lorsque vous souhaitez les afficher sur le faire-part.
        </p>

        {/* Informations pratiques */}
        <div className="mt-4 rounded-xl border border-gold/40 bg-ivory p-4">
          <label className="flex cursor-pointer items-center justify-between gap-3">
            <span className="text-sm font-semibold text-accent">
              Afficher les Informations pratiques (dress code, parking, transport…)
            </span>
            <input
              type="checkbox"
              checked={practicalEnabled}
              onChange={(e) => setPracticalEnabled(e.target.checked)}
              className="h-5 w-5 accent-accent"
            />
          </label>

          {practicalEnabled && (
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                placeholder="Dress code"
                value={dressCode}
                onChange={(e) => setDressCode(e.target.value)}
                className="min-h-[42px] rounded-lg border border-gold/45 bg-surface px-3 text-sm"
              />
              <input
                type="text"
                placeholder="Parking"
                value={parking}
                onChange={(e) => setParking(e.target.value)}
                className="min-h-[42px] rounded-lg border border-gold/45 bg-surface px-3 text-sm"
              />
              <input
                type="text"
                placeholder="Transport"
                value={transport}
                onChange={(e) => setTransport(e.target.value)}
                className="min-h-[42px] rounded-lg border border-gold/45 bg-surface px-3 text-sm"
              />
              <input
                type="text"
                placeholder="Hébergement"
                value={accommodation}
                onChange={(e) => setAccommodation(e.target.value)}
                className="min-h-[42px] rounded-lg border border-gold/45 bg-surface px-3 text-sm"
              />
              <textarea
                rows={2}
                placeholder="Autres précisions"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="rounded-lg border border-gold/45 bg-surface px-3 py-2 text-sm sm:col-span-2"
              />
            </div>
          )}
        </div>

        {/* Cagnotte / cadeaux */}
        <div className="mt-3 rounded-xl border border-gold/40 bg-ivory p-4">
          <label className="flex cursor-pointer items-center justify-between gap-3">
            <span className="text-sm font-semibold text-accent">
              Afficher la Cagnotte &amp; Cadeaux (Wave, Orange Money…)
            </span>
            <input
              type="checkbox"
              checked={giftsEnabled}
              onChange={(e) => setGiftsEnabled(e.target.checked)}
              className="h-5 w-5 accent-accent"
            />
          </label>

          {giftsEnabled && (
            <div className="mt-4 space-y-3">
              <textarea
                rows={2}
                placeholder="Message cagnotte / liste de cadeaux"
                value={giftsMessage}
                onChange={(e) => setGiftsMessage(e.target.value)}
                className="w-full rounded-lg border border-gold/45 bg-surface px-3 py-2 text-sm"
              />
              {giftMethods.map((method, i) => (
                <div key={i} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Service (ex. Wave)"
                    value={method.provider}
                    onChange={(e) =>
                      setGiftMethods((prev) =>
                        prev.map((m, idx) =>
                          idx === i ? { ...m, provider: e.target.value } : m
                        )
                      )
                    }
                    className="min-h-[42px] w-1/3 rounded-lg border border-gold/45 bg-surface px-3 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Numéro ou lien"
                    value={method.details}
                    onChange={(e) =>
                      setGiftMethods((prev) =>
                        prev.map((m, idx) =>
                          idx === i ? { ...m, details: e.target.value } : m
                        )
                      )
                    }
                    className="min-h-[42px] flex-1 rounded-lg border border-gold/45 bg-surface px-3 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setGiftMethods((prev) => prev.filter((_, idx) => idx !== i))
                    }
                    className="inline-flex h-[42px] w-[42px] items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() =>
                  setGiftMethods((prev) => [...prev, { provider: '', details: '' }])
                }
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-gold/50 bg-surface px-3 text-xs font-semibold text-accent"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Ajouter un moyen</span>
              </button>
            </div>
          )}
        </div>
      </section>

      {/* 7. Thème & palette */}
      <section className="rounded-2xl border border-gold/45 bg-surface p-5 shadow-card">
        <div className="mb-4 flex items-center gap-2">
          <Palette className="h-5 w-5 text-gold-dark" aria-hidden="true" />
          <h2 className="font-serif text-2xl font-semibold text-accent">
            Ambiance &amp; couleurs
          </h2>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {(
            [
              {
                id: 'deep-green' as const,
                title: 'Vert profond, Ivoire & Or',
                colors: ['#FAF6F0', '#C5A059', '#1E4235'],
              },
              {
                id: 'burgundy' as const,
                title: 'Bordeaux, Ivoire & Or',
                colors: ['#FAF6F0', '#C5A059', '#6B2434'],
              },
            ]
          ).map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => setAccentPreset(preset.id)}
              className={`flex items-center justify-between rounded-xl border-2 p-4 text-left transition ${
                accentPreset === preset.id
                  ? 'border-accent bg-ivory shadow-sm'
                  : 'border-gold/40 bg-surface hover:bg-ivory/60'
              }`}
            >
              <div>
                <p className="text-sm font-semibold text-accent">{preset.title}</p>
                <p className="mt-0.5 text-xs text-ink-muted">
                  Appliqué à la page, à l’affiche et à l’aperçu WhatsApp
                </p>
              </div>
              <div className="flex gap-1.5">
                {preset.colors.map((hex) => (
                  <span
                    key={hex}
                    className="h-6 w-6 rounded-full border border-gold/60"
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Barre fixe d'enregistrement */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-gold/50 bg-ivory/95 px-4 py-3 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3">
          <p className="hidden text-xs text-ink-muted sm:block">
            Les changements sont appliqués immédiatement sur le faire-part et les affiches.
          </p>
          <button
            type="submit"
            disabled={saving}
            data-testid="admin-save-config"
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-accent px-7 text-sm font-semibold text-ivory shadow-card transition hover:bg-accent-dark disabled:opacity-60 sm:w-auto"
          >
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Enregistrement…</span>
              </>
            ) : (
              <>
                <Save className="h-4 w-4 text-gold-light" aria-hidden="true" />
                <span>Enregistrer les informations</span>
              </>
            )}
          </button>
        </div>
      </div>
    </form>
  );
}

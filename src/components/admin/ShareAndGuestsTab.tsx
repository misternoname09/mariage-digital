'use client';

import React, { useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Plus,
  Share2,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { PersonalizedGuest, WeddingConfig } from '@/config/wedding';
import { buildWhatsAppAnnouncement, buildWhatsAppShareUrl } from '@/lib/share';
import { getDisplaySiteUrl } from '@/lib/wedding-helpers';
import type { RemainingTodoItem } from '@/lib/wedding-config-schema';

interface ShareAndGuestsTabProps {
  config: WeddingConfig;
  todos: RemainingTodoItem[];
  photoVersion: string;
  onGuestsUpdated: (nextConfig: WeddingConfig) => void;
  onNotify: (msg: string, isError?: boolean) => void;
}

export function ShareAndGuestsTab({
  config,
  todos,
  photoVersion,
  onGuestsUpdated,
  onNotify,
}: ShareAndGuestsTabProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Ajout invité VIP (?invite=<code>)
  const [code, setCode] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [greeting, setGreeting] = useState('');
  const [maxGuests, setMaxGuests] = useState(2);
  const [savingGuest, setSavingGuest] = useState(false);

  const origin =
    typeof window !== 'undefined' ? window.location.origin : getDisplaySiteUrl(config);
  const baseShareUrl =
    /^https?:\/\//i.test(config.siteUrl) ? config.siteUrl.replace(/\/+$/, '') : origin;

  const announcement = buildWhatsAppAnnouncement(config, baseShareUrl);
  const shareUrl = buildWhatsAppShareUrl(config, baseShareUrl);

  const copyText = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 2200);
    } catch {
      onNotify('Copie impossible dans ce navigateur.', true);
    }
  };

  const saveGuestsMap = async (nextGuests: Record<string, PersonalizedGuest>) => {
    setSavingGuest(true);
    try {
      const res = await fetch('/api/admin/config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ guests: nextGuests }),
      });
      const payload = (await res.json().catch(() => null)) as {
        ok?: boolean;
        config?: WeddingConfig;
        error?: string;
      } | null;
      if (!res.ok || !payload?.ok || !payload.config) {
        onNotify(payload?.error ?? 'Impossible de mettre à jour les invités VIP.', true);
        return;
      }
      onGuestsUpdated(payload.config);
      onNotify('Liste des liens personnalisés enregistrée.');
    } finally {
      setSavingGuest(false);
    }
  };

  const handleAddGuest = async (e: React.FormEvent) => {
    e.preventDefault();
    const normalizedCode = code
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, '');
    if (!normalizedCode || displayName.trim().length < 2) {
      onNotify('Indiquez un code court (ex. fatou) et un nom complet.', true);
      return;
    }
    const nextGuests: Record<string, PersonalizedGuest> = {
      ...config.guests,
      [normalizedCode]: {
        displayName: displayName.trim(),
        greeting: greeting.trim() || undefined,
        maxGuests: Math.max(1, Math.min(20, Number(maxGuests) || 2)),
      },
    };
    await saveGuestsMap(nextGuests);
    setCode('');
    setDisplayName('');
    setGreeting('');
    setMaxGuests(2);
  };

  const handleRemoveGuest = async (guestCode: string) => {
    const nextGuests = { ...config.guests };
    delete nextGuests[guestCode];
    await saveGuestsMap(nextGuests);
  };

  const guestEntries = Object.entries(config.guests);
  const blockingTodos = todos.filter((t) => t.blocking);
  const optionalTodos = todos.filter((t) => !t.blocking);

  return (
    <div className="space-y-6">
      {/* Checklist de préparation */}
      <section className="rounded-2xl border border-gold/45 bg-surface p-5 shadow-card">
        <h2 className="font-serif text-2xl font-semibold text-accent">
          État de préparation avant diffusion
        </h2>
        {todos.length === 0 ? (
          <div className="mt-3 flex items-center gap-2 rounded-xl bg-emerald-50 p-3.5 text-sm font-medium text-emerald-900">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
            <span>Toutes les informations essentielles sont renseignées !</span>
          </div>
        ) : (
          <div className="mt-3 space-y-2">
            {blockingTodos.map((item) => (
              <div
                key={item.key}
                className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-950"
              >
                <AlertCircle className="h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
                <span className="font-semibold">À compléter avant envoi :</span>
                <span>{item.label}</span>
              </div>
            ))}
            {optionalTodos.map((item) => (
              <div
                key={item.key}
                className="flex items-center gap-2 rounded-xl border border-gold/35 bg-ivory px-3.5 py-2 text-xs text-ink-muted"
              >
                <span>Optionnel : {item.label}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Texte d'annonce WhatsApp */}
      <section className="rounded-2xl border border-gold/45 bg-surface p-5 shadow-card">
        <h2 className="font-serif text-2xl font-semibold text-accent">
          Message d’annonce WhatsApp
        </h2>
        <p className="mt-1 text-xs text-ink-muted">
          Le lien est placé en dernière ligne pour afficher l’aperçu Open Graph en dessous.
          Après une retouche, testez avec <code className="font-mono">?v=2</code> pour contourner le cache WhatsApp.
        </p>

        <pre className="mt-3 whitespace-pre-wrap rounded-xl border border-gold/40 bg-ivory p-4 font-sans text-sm leading-relaxed text-ink">
          {announcement}
        </pre>

        <div className="mt-4 flex flex-wrap gap-2.5">
          <a
            href={shareUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-accent px-5 text-xs font-semibold text-ivory hover:bg-accent-dark"
          >
            <Share2 className="h-4 w-4 text-gold-light" aria-hidden="true" />
            <span>Ouvrir dans WhatsApp</span>
          </a>
          <button
            type="button"
            onClick={() => void copyText('announcement', announcement)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-gold bg-ivory px-5 text-xs font-semibold text-accent hover:bg-surface-alt"
          >
            {copiedKey === 'announcement' ? (
              <>
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>Message copié</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 text-gold-dark" aria-hidden="true" />
                <span>Copier le message</span>
              </>
            )}
          </button>
        </div>
      </section>

      {/* Affiches PNG & Open Graph */}
      <section className="rounded-2xl border border-gold/45 bg-surface p-5 shadow-card">
        <h2 className="font-serif text-2xl font-semibold text-accent">
          Affiches PNG &amp; Aperçu WhatsApp
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-gold/40 bg-ivory p-4 text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-gold-dark">
              Affiche portrait (1080 × 1350)
            </p>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`/affiche?v=${encodeURIComponent(photoVersion)}`}
              alt="Affiche portrait du mariage"
              className="mx-auto mt-3 max-h-72 rounded-xl border border-gold/45 shadow-sm"
            />
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              <a
                href="/affiche?download=1"
                download="faire-part-mariage.png"
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-accent px-4 text-xs font-semibold text-ivory"
              >
                <Download className="h-3.5 w-3.5 text-gold-light" />
                <span>Télécharger 4:5</span>
              </a>
              <a
                href="/affiche?format=story&download=1"
                download="faire-part-mariage-story.png"
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-gold bg-surface px-4 text-xs font-semibold text-accent"
              >
                <Download className="h-3.5 w-3.5 text-gold-dark" />
                <span>Story 9:16</span>
              </a>
            </div>
          </div>

          <div className="rounded-xl border border-gold/40 bg-ivory p-4 text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-gold-dark">
              Aperçu du lien WhatsApp (1200 × 630)
            </p>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`/opengraph-image?v=${encodeURIComponent(photoVersion)}`}
              alt="Image Open Graph WhatsApp"
              className="mx-auto mt-3 max-h-56 rounded-xl border border-gold/45 shadow-sm"
            />
            <p className="mt-3 text-xs text-ink-muted">
              Généré automatiquement à partir de vos informations enregistrées.
            </p>
          </div>
        </div>
      </section>

      {/* Phase 2 : Liens personnalisés (?invite=<code>) */}
      <section className="rounded-2xl border border-gold/45 bg-surface p-5 shadow-card">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-gold-dark" aria-hidden="true" />
          <h2 className="font-serif text-2xl font-semibold text-accent">
            Liens personnalisés par invité (optionnel)
          </h2>
        </div>
        <p className="mt-1 text-xs text-ink-muted">
          Créez un lien unique (ex. <code className="font-mono">?invite=fatou</code>) qui affiche un mot d’accueil personnalisé et préremplit le formulaire RSVP.
        </p>

        <form onSubmit={handleAddGuest} className="mt-4 grid gap-2.5 sm:grid-cols-4">
          <input
            type="text"
            placeholder="Code (ex. fatou) *"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="min-h-[42px] rounded-xl border border-gold/45 bg-ivory px-3 text-sm"
          />
          <input
            type="text"
            placeholder="Nom complet *"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="min-h-[42px] rounded-xl border border-gold/45 bg-ivory px-3 text-sm"
          />
          <input
            type="text"
            placeholder="Salutation (ex. Chère Fatou)"
            value={greeting}
            onChange={(e) => setGreeting(e.target.value)}
            className="min-h-[42px] rounded-xl border border-gold/45 bg-ivory px-3 text-sm"
          />
          <div className="flex gap-2">
            <input
              type="number"
              min={1}
              max={20}
              value={maxGuests}
              onChange={(e) => setMaxGuests(Number(e.target.value))}
              title="Places autorisées"
              className="min-h-[42px] w-20 rounded-xl border border-gold/45 bg-ivory px-3 text-sm"
            />
            <button
              type="submit"
              disabled={savingGuest}
              className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1 rounded-xl bg-accent px-3 text-xs font-semibold text-ivory hover:bg-accent-dark disabled:opacity-60"
            >
              <Plus className="h-4 w-4 text-gold-light" />
              <span>Ajouter</span>
            </button>
          </div>
        </form>

        {guestEntries.length > 0 && (
          <div className="mt-4 space-y-2">
            {guestEntries.map(([guestCode, g]) => {
              const personalUrl = `${baseShareUrl}/?invite=${encodeURIComponent(guestCode)}`;
              const personalWa = buildWhatsAppShareUrl(config, personalUrl);
              return (
                <div
                  key={guestCode}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-gold/35 bg-ivory px-3.5 py-2.5"
                >
                  <div>
                    <p className="text-sm font-semibold text-accent">
                      {g.displayName}{' '}
                      <span className="font-mono text-xs font-normal text-gold-dark">
                        ?invite={guestCode}
                      </span>
                    </p>
                    <p className="text-xs text-ink-muted">
                      {g.greeting ? `${g.greeting} · ` : ''}
                      Max {g.maxGuests ?? config.rsvp.maxGuests} pers.
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => void copyText(`guest-${guestCode}`, personalUrl)}
                      className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-gold/50 bg-surface px-3 text-xs font-medium text-accent"
                    >
                      {copiedKey === `guest-${guestCode}` ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          <span>Copié</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5 text-gold-dark" />
                          <span>Lien</span>
                        </>
                      )}
                    </button>
                    <a
                      href={personalWa}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[38px] items-center gap-1 rounded-lg bg-accent px-3 text-xs font-semibold text-ivory"
                    >
                      <Share2 className="h-3.5 w-3.5 text-gold-light" />
                      <span>WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => void handleRemoveGuest(guestCode)}
                      aria-label="Supprimer l'invité VIP"
                      className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

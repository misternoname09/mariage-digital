'use client';

import React, { useMemo, useState } from 'react';
import {
  Check,
  Download,
  Edit3,
  MessageCircle,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  UserCheck,
  UserX,
  Users,
  X,
} from 'lucide-react';
import { sanitizeWhatsAppPhone } from '@/lib/share';

export interface AdminRsvpRow {
  id: string;
  full_name: string;
  attending: boolean;
  guests_count: number;
  phone: string | null;
  message: string | null;
  invite_code: string | null;
  is_published_wish?: boolean;
  created_at: string;
}

export interface AdminRsvpSummary {
  totalResponses: number;
  attendingResponses: number;
  declinedResponses: number;
  totalGuestsConfirmed: number;
  publishedWishes?: number;
}

interface RsvpManagerTabProps {
  responses: AdminRsvpRow[];
  summary: AdminRsvpSummary;
  storage: 'supabase' | 'demo';
  loading: boolean;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string, isError?: boolean) => void;
}

export function RsvpManagerTab({
  responses,
  summary,
  storage,
  loading,
  onRefresh,
  onNotify,
}: RsvpManagerTabProps) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'yes' | 'no'>('all');
  const [showAddForm, setShowAddForm] = useState(false);

  // Formulaire ajout manuel
  const [newName, setNewName] = useState('');
  const [newAttending, setNewAttending] = useState(true);
  const [newGuests, setNewGuests] = useState(1);
  const [newPhone, setNewPhone] = useState('');
  const [newMessage, setNewMessage] = useState('');
  const [savingNew, setSavingNew] = useState(false);

  // Édition rapide d'une ligne
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editAttending, setEditAttending] = useState(true);
  const [editGuests, setEditGuests] = useState(1);
  const [editPhone, setEditPhone] = useState('');
  const [editMessage, setEditMessage] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);
  const [togglingWishId, setTogglingWishId] = useState<string | null>(null);

  const handleToggleWish = async (row: AdminRsvpRow) => {
    setTogglingWishId(row.id);
    const nextState = !row.is_published_wish;
    try {
      const res = await fetch('/api/admin/rsvp', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: row.id,
          isPublishedWish: nextState,
        }),
      });
      const payload = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
      if (!res.ok || !payload?.ok) {
        onNotify(payload?.error ?? 'Mise à jour impossible.', true);
        return;
      }
      onNotify(
        nextState
          ? `Vœu de ${row.full_name} publié sur le faire-part !`
          : `Vœu de ${row.full_name} retiré du mur.`
      );
      await onRefresh();
    } finally {
      setTogglingWishId(null);
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return responses.filter((row) => {
      if (filter === 'yes' && !row.attending) return false;
      if (filter === 'no' && row.attending) return false;
      if (!q) return true;
      return (
        row.full_name.toLowerCase().includes(q) ||
        (row.phone ?? '').toLowerCase().includes(q) ||
        (row.message ?? '').toLowerCase().includes(q) ||
        (row.invite_code ?? '').toLowerCase().includes(q)
      );
    });
  }, [responses, search, filter]);

  const handleAddManual = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newName.trim().length < 2) {
      onNotify('Indiquez un nom (2 caractères minimum).', true);
      return;
    }
    setSavingNew(true);
    try {
      const res = await fetch('/api/admin/rsvp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: newName.trim(),
          attending: newAttending,
          guestsCount: newAttending ? newGuests : 0,
          phone: newPhone.trim(),
          message: newMessage.trim(),
        }),
      });
      const payload = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
      if (!res.ok || !payload?.ok) {
        onNotify(payload?.error ?? 'Impossible d’ajouter cet invité.', true);
        return;
      }
      setNewName('');
      setNewAttending(true);
      setNewGuests(1);
      setNewPhone('');
      setNewMessage('');
      setShowAddForm(false);
      onNotify('Réponse ajoutée à la liste.');
      await onRefresh();
    } finally {
      setSavingNew(false);
    }
  };

  const startEdit = (row: AdminRsvpRow) => {
    setEditingId(row.id);
    setEditAttending(row.attending);
    setEditGuests(row.attending ? Math.max(1, row.guests_count) : 1);
    setEditPhone(row.phone ?? '');
    setEditMessage(row.message ?? '');
  };

  const handleSaveEdit = async (id: string) => {
    setSavingEdit(true);
    try {
      const res = await fetch('/api/admin/rsvp', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id,
          attending: editAttending,
          guestsCount: editAttending ? editGuests : 0,
          phone: editPhone.trim(),
          message: editMessage.trim(),
        }),
      });
      const payload = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
      if (!res.ok || !payload?.ok) {
        onNotify(payload?.error ?? 'Modification impossible.', true);
        return;
      }
      setEditingId(null);
      onNotify('Réponse mise à jour.');
      await onRefresh();
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async (row: AdminRsvpRow) => {
    if (!window.confirm(`Supprimer la réponse de « ${row.full_name} » ?`)) {
      return;
    }
    const res = await fetch(`/api/admin/rsvp?id=${encodeURIComponent(row.id)}`, {
      method: 'DELETE',
    });
    if (!res.ok) {
      onNotify('Suppression impossible.', true);
      return;
    }
    onNotify(`Réponse de ${row.full_name} supprimée.`);
    await onRefresh();
  };

  const formatDate = (iso: string) => {
    try {
      return new Intl.DateTimeFormat('fr-FR', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(iso));
    } catch {
      return iso;
    }
  };

  return (
    <div className="space-y-6">
      {/* Cartes KPI */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-gold/45 bg-surface p-4 shadow-card">
          <p className="text-xs font-medium uppercase tracking-wider text-ink-muted">
            Invités confirmés
          </p>
          <div className="mt-2 flex items-baseline gap-2">
            <span
              data-testid="kpi-total-guests"
              className="font-serif text-4xl font-semibold text-accent"
            >
              {summary.totalGuestsConfirmed}
            </span>
            <Users className="h-4 w-4 text-gold-dark" aria-hidden="true" />
          </div>
          <p className="mt-1 text-xs text-ink-muted">places au total</p>
        </div>

        <div className="rounded-2xl border border-gold/45 bg-surface p-4 shadow-card">
          <p className="text-xs font-medium uppercase tracking-wider text-ink-muted">
            Présents (Oui)
          </p>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-serif text-4xl font-semibold text-emerald-800">
              {summary.attendingResponses}
            </span>
            <UserCheck className="h-4 w-4 text-emerald-700" aria-hidden="true" />
          </div>
          <p className="mt-1 text-xs text-ink-muted">réponses positives</p>
        </div>

        <div className="rounded-2xl border border-gold/45 bg-surface p-4 shadow-card">
          <p className="text-xs font-medium uppercase tracking-wider text-ink-muted">
            Absents (Non)
          </p>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-serif text-4xl font-semibold text-rose-800">
              {summary.declinedResponses}
            </span>
            <UserX className="h-4 w-4 text-rose-700" aria-hidden="true" />
          </div>
          <p className="mt-1 text-xs text-ink-muted">réponses négatives</p>
        </div>

        <div className="rounded-2xl border border-gold/45 bg-surface p-4 shadow-card">
          <p className="text-xs font-medium uppercase tracking-wider text-ink-muted">
            Total réponses
          </p>
          <div className="mt-2 flex items-baseline gap-2">
            <span
              data-testid="kpi-total-responses"
              className="font-serif text-4xl font-semibold text-accent"
            >
              {summary.totalResponses}
            </span>
          </div>
          <p className="mt-1 text-xs text-ink-muted">
            {storage === 'supabase' ? 'Base Supabase' : 'Mémoire locale (démo)'}
          </p>
        </div>
      </div>

      {/* Barre d'actions & filtres */}
      <div className="rounded-2xl border border-gold/45 bg-surface p-4 shadow-card">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher un nom, téléphone ou message…"
              className="min-h-[44px] w-full rounded-xl border border-gold/45 bg-ivory pl-10 pr-4 text-sm text-ink focus:border-accent focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm((v) => !v)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-accent px-4 text-xs font-semibold text-ivory hover:bg-accent-dark"
            >
              <Plus className="h-4 w-4 text-gold-light" aria-hidden="true" />
              <span>Ajouter un invité</span>
            </button>

            <a
              href="/api/admin/rsvp?format=csv"
              download="rsvp-mariage.csv"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-gold bg-ivory px-4 text-xs font-semibold text-accent hover:bg-surface-alt"
            >
              <Download className="h-4 w-4 text-gold-dark" aria-hidden="true" />
              <span>Exporter CSV</span>
            </a>

            <button
              type="button"
              onClick={() => void onRefresh()}
              disabled={loading}
              aria-label="Actualiser les réponses"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-gold/50 bg-ivory text-accent hover:bg-surface-alt"
            >
              <RefreshCw
                className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>

        {/* Filtres rapides */}
        <div className="mt-3 flex flex-wrap gap-2">
          {(
            [
              { id: 'all', label: `Tous (${summary.totalResponses})` },
              { id: 'yes', label: `Présents (${summary.attendingResponses})` },
              { id: 'no', label: `Absents (${summary.declinedResponses})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`min-h-[38px] rounded-full px-4 text-xs font-semibold transition ${
                filter === tab.id
                  ? 'bg-accent text-ivory'
                  : 'border border-gold/40 bg-ivory text-ink-muted hover:text-accent'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Formulaire d'ajout manuel */}
        {showAddForm && (
          <form
            onSubmit={handleAddManual}
            className="mt-4 rounded-2xl border border-gold/50 bg-ivory p-4"
          >
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-serif text-lg font-semibold text-accent">
                Ajouter une confirmation manuellement
              </h3>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-ink-muted hover:text-accent"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                required
                placeholder="Nom et prénom *"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="min-h-[44px] rounded-xl border border-gold/45 bg-surface px-3.5 text-sm"
              />
              <input
                type="tel"
                placeholder="Téléphone (optionnel)"
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                className="min-h-[44px] rounded-xl border border-gold/45 bg-surface px-3.5 text-sm"
              />
              <select
                value={newAttending ? 'yes' : 'no'}
                onChange={(e) => setNewAttending(e.target.value === 'yes')}
                className="min-h-[44px] rounded-xl border border-gold/45 bg-surface px-3.5 text-sm"
              >
                <option value="yes">Présent(e)</option>
                <option value="no">Absent(e)</option>
              </select>
              {newAttending && (
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={newGuests}
                  onChange={(e) => setNewGuests(Number(e.target.value))}
                  placeholder="Nombre de personnes"
                  className="min-h-[44px] rounded-xl border border-gold/45 bg-surface px-3.5 text-sm"
                />
              )}
              <input
                type="text"
                placeholder="Note / message (optionnel)"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                className="min-h-[44px] rounded-xl border border-gold/45 bg-surface px-3.5 text-sm sm:col-span-2"
              />
            </div>
            <div className="mt-3 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="min-h-[44px] rounded-xl border border-gold/45 px-4 text-xs font-medium text-ink-muted"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={savingNew}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-accent px-5 text-xs font-semibold text-ivory hover:bg-accent-dark disabled:opacity-60"
              >
                <Check className="h-4 w-4 text-gold-light" aria-hidden="true" />
                <span>{savingNew ? 'Ajout…' : 'Enregistrer'}</span>
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Liste des réponses */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gold/60 bg-surface p-10 text-center">
          <Users className="mx-auto mb-2 h-8 w-8 text-gold-dark" aria-hidden="true" />
          <p className="font-serif text-xl font-semibold text-accent">
            Aucune réponse pour le moment
          </p>
          <p className="mt-1 text-sm text-ink-muted">
            Les confirmations envoyées depuis le faire-part apparaîtront automatiquement ici.
          </p>
        </div>
      ) : (
        <div className="space-y-3" data-testid="admin-rsvp-list">
          {filtered.map((row) => {
            const cleanPhone = row.phone ? sanitizeWhatsAppPhone(row.phone) : '';
            const isEditing = editingId === row.id;

            return (
              <div
                key={row.id}
                className="rounded-2xl border border-gold/40 bg-surface p-4 shadow-card"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-serif text-xl font-semibold text-accent">
                        {row.full_name}
                      </h3>
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          row.attending
                            ? 'bg-emerald-100 text-emerald-900'
                            : 'bg-rose-100 text-rose-900'
                        }`}
                      >
                        {row.attending
                          ? `Présent · ${row.guests_count} pers.`
                          : 'Absent'}
                      </span>
                      {row.invite_code && (
                        <span className="rounded-full border border-gold/40 bg-ivory px-2 py-0.5 font-mono text-[11px] text-gold-dark">
                          #{row.invite_code}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-ink-muted">
                      {formatDate(row.created_at)}
                      {row.phone ? ` · ${row.phone}` : ''}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {cleanPhone.length >= 7 && (
                      <a
                        href={`https://wa.me/${cleanPhone}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Contacter sur WhatsApp"
                        className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-gold/45 bg-ivory text-accent hover:bg-surface-alt"
                      >
                        <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => (isEditing ? setEditingId(null) : startEdit(row))}
                      title="Modifier"
                      className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-gold/45 bg-ivory text-accent hover:bg-surface-alt"
                    >
                      <Edit3 className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDelete(row)}
                      title="Supprimer"
                      className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {row.message && !isEditing && (
                  <div className="mt-3 rounded-xl bg-ivory px-3.5 py-2.5">
                    <p className="whitespace-pre-line text-sm italic text-ink">
                      « {row.message} »
                    </p>
                    <div className="mt-2 flex items-center justify-end">
                      <button
                        type="button"
                        disabled={togglingWishId === row.id}
                        onClick={() => void handleToggleWish(row)}
                        className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition ${
                          row.is_published_wish
                            ? 'bg-accent text-ivory hover:bg-accent-dark'
                            : 'border border-gold bg-surface text-accent hover:bg-surface-alt'
                        }`}
                      >
                        <Sparkles className="h-3.5 w-3.5 text-gold-light" aria-hidden="true" />
                        <span>
                          {row.is_published_wish
                            ? 'Publié sur le mur ✓ (Retirer)'
                            : 'Publier sur le mur de vœux'}
                        </span>
                      </button>
                    </div>
                  </div>
                )}

                {isEditing && (
                  <div className="mt-3 grid gap-2.5 rounded-xl border border-gold/45 bg-ivory p-3 sm:grid-cols-2">
                    <select
                      value={editAttending ? 'yes' : 'no'}
                      onChange={(e) => setEditAttending(e.target.value === 'yes')}
                      className="min-h-[42px] rounded-lg border border-gold/45 bg-surface px-3 text-sm"
                    >
                      <option value="yes">Présent(e)</option>
                      <option value="no">Absent(e)</option>
                    </select>
                    {editAttending && (
                      <input
                        type="number"
                        min={1}
                        max={20}
                        value={editGuests}
                        onChange={(e) => setEditGuests(Number(e.target.value))}
                        className="min-h-[42px] rounded-lg border border-gold/45 bg-surface px-3 text-sm"
                      />
                    )}
                    <input
                      type="tel"
                      value={editPhone}
                      onChange={(e) => setEditPhone(e.target.value)}
                      placeholder="Téléphone"
                      className="min-h-[42px] rounded-lg border border-gold/45 bg-surface px-3 text-sm"
                    />
                    <input
                      type="text"
                      value={editMessage}
                      onChange={(e) => setEditMessage(e.target.value)}
                      placeholder="Message"
                      className="min-h-[42px] rounded-lg border border-gold/45 bg-surface px-3 text-sm"
                    />
                    <div className="flex justify-end gap-2 sm:col-span-2">
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="min-h-[40px] rounded-lg border border-gold/40 px-3.5 text-xs text-ink-muted"
                      >
                        Annuler
                      </button>
                      <button
                        type="button"
                        disabled={savingEdit}
                        onClick={() => void handleSaveEdit(row.id)}
                        className="min-h-[40px] rounded-lg bg-accent px-4 text-xs font-semibold text-ivory hover:bg-accent-dark"
                      >
                        {savingEdit ? 'Sauvegarde…' : 'Enregistrer'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

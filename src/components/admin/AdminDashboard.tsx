'use client';

import React, { useCallback, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import {
  CheckCircle2,
  Database,
  ExternalLink,
  FileEdit,
  Loader2,
  LogOut,
  Share2,
  Users,
  XCircle,
} from 'lucide-react';
import type { WeddingConfig } from '@/config/wedding';
import {
  listRemainingTodos,
  type RemainingTodoItem,
} from '@/lib/wedding-config-schema';
import { getCoupleDisplayNames } from '@/lib/wedding-helpers';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { AdminLogin } from '@/components/admin/AdminLogin';
import {
  RsvpManagerTab,
  type AdminRsvpRow,
  type AdminRsvpSummary,
} from '@/components/admin/RsvpManagerTab';

const WeddingSettingsTab = dynamic(
  () =>
    import('@/components/admin/WeddingSettingsTab').then(
      (mod) => mod.WeddingSettingsTab
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex items-center justify-center py-16 text-sm text-ink-muted">
        <Loader2 className="mr-2 h-5 w-5 animate-spin text-gold-dark" />
        <span>Chargement des réglages…</span>
      </div>
    ),
  }
);

const ShareAndGuestsTab = dynamic(
  () =>
    import('@/components/admin/ShareAndGuestsTab').then(
      (mod) => mod.ShareAndGuestsTab
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex items-center justify-center py-16 text-sm text-ink-muted">
        <Loader2 className="mr-2 h-5 w-5 animate-spin text-gold-dark" />
        <span>Chargement du partage…</span>
      </div>
    ),
  }
);

export interface AdminInitialData {
  config: WeddingConfig;
  hasCouplePhoto: boolean;
  photoVersion: string;
  configStorage: 'supabase' | 'local';
  todos: RemainingTodoItem[];
  responses: AdminRsvpRow[];
  summary: AdminRsvpSummary;
  rsvpStorage: 'supabase' | 'demo';
}

export interface AdminDashboardProps {
  initialAuthenticated: boolean;
  authConfigured: boolean;
  devFallbackActive: boolean;
  authMode?: 'supabase' | 'local';
  adminEmail?: string | null;
  initialData?: AdminInitialData | null;
}

type AdminTab = 'rsvp' | 'settings' | 'share';

export function AdminDashboard({
  initialAuthenticated,
  authConfigured,
  devFallbackActive,
  authMode = 'local',
  adminEmail = null,
  initialData = null,
}: AdminDashboardProps) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [activeTab, setActiveTab] = useState<AdminTab>('rsvp');

  const [config, setConfig] = useState<WeddingConfig | null>(initialData?.config ?? null);
  const [hasCouplePhoto, setHasCouplePhoto] = useState(initialData?.hasCouplePhoto ?? false);
  const [photoVersion, setPhotoVersion] = useState(initialData?.photoVersion ?? '0');
  const [configStorage, setConfigStorage] = useState<'supabase' | 'local'>(
    initialData?.configStorage ?? 'local'
  );
  const [todos, setTodos] = useState<RemainingTodoItem[]>(initialData?.todos ?? []);

  const [responses, setResponses] = useState<AdminRsvpRow[]>(initialData?.responses ?? []);
  const [summary, setSummary] = useState<AdminRsvpSummary>(
    initialData?.summary ?? {
      totalResponses: 0,
      attendingResponses: 0,
      declinedResponses: 0,
      totalGuestsConfirmed: 0,
    }
  );
  const [rsvpStorage, setRsvpStorage] = useState<'supabase' | 'demo'>(
    initialData?.rsvpStorage ?? 'demo'
  );

  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ text: string; isError: boolean } | null>(null);

  const notify = useCallback((text: string, isError = false) => {
    setToast({ text, isError });
    window.setTimeout(() => {
      setToast((current) => (current?.text === text ? null : current));
    }, 4000);
  }, []);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [cfgRes, rsvpRes] = await Promise.all([
        fetch('/api/admin/config', { cache: 'no-store' }),
        fetch('/api/admin/rsvp', { cache: 'no-store' }),
      ]);

      if (cfgRes.status === 401 || rsvpRes.status === 401) {
        setAuthenticated(false);
        return;
      }

      if (cfgRes.ok) {
        const cfgPayload = (await cfgRes.json()) as {
          config: WeddingConfig;
          hasCouplePhoto: boolean;
          photoVersion: string;
          storage: 'supabase' | 'local';
          todos: RemainingTodoItem[];
        };
        setConfig(cfgPayload.config);
        setHasCouplePhoto(cfgPayload.hasCouplePhoto);
        setPhotoVersion(cfgPayload.photoVersion);
        setConfigStorage(cfgPayload.storage);
        setTodos(cfgPayload.todos ?? []);
      }

      if (rsvpRes.ok) {
        const rsvpPayload = (await rsvpRes.json()) as {
          responses: AdminRsvpRow[];
          summary: AdminRsvpSummary;
          storage: 'supabase' | 'demo';
        };
        setResponses(rsvpPayload.responses ?? []);
        setSummary(rsvpPayload.summary);
        setRsvpStorage(rsvpPayload.storage);
      }
    } catch {
      notify('Impossible de charger les données du tableau de bord.', true);
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    if (authenticated && !config) {
      void loadAll();
    }
  }, [authenticated, config, loadAll]);

  const handleLogout = async () => {
    if (authMode === 'supabase') {
      const supabase = createSupabaseBrowserClient();
      if (supabase) {
        await supabase.auth.signOut();
      }
      await fetch('/api/admin/auth', { method: 'DELETE' });
      window.location.assign('/login');
      return;
    }
    await fetch('/api/admin/auth', { method: 'DELETE' });
    setAuthenticated(false);
    setConfig(null);
  };

  if (!authenticated) {
    return (
      <AdminLogin
        authConfigured={authConfigured}
        devFallbackActive={devFallbackActive}
        onSuccess={() => setAuthenticated(true)}
      />
    );
  }

  const blockingCount = todos.filter((t) => t.blocking).length;

  return (
    <div className="min-h-screen bg-ivory text-ink">
      {/* Barre supérieure */}
      <header className="sticky top-0 z-20 border-b border-gold/45 bg-accent text-ivory shadow-sm">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-4 py-3.5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-light">
              Tableau de bord mariage
            </p>
            <h1 className="font-serif text-2xl font-semibold leading-tight text-white">
              {config ? getCoupleDisplayNames(config) : 'Chargement…'}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {adminEmail && (
              <span className="hidden items-center rounded-full border border-gold/35 bg-accent-dark/50 px-3 py-1.5 text-[11px] text-ivory/85 md:inline-flex">
                {adminEmail}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/45 bg-accent-dark/60 px-3 py-1.5 text-[11px] font-medium text-gold-light">
              <Database className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {configStorage === 'supabase' ? 'Supabase' : 'Stockage local'}
              </span>
            </span>

            <Link
              href="/"
              target="_blank"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-gold px-4 text-xs font-semibold text-accent-dark hover:bg-gold-light"
            >
              <span>Voir le site</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>

            <button
              type="button"
              onClick={() => void handleLogout()}
              aria-label="Se déconnecter"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-gold/45 px-3.5 text-xs font-medium text-ivory hover:bg-accent-dark"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Déconnexion</span>
            </button>
          </div>
        </div>

        {/* Navigation par onglets */}
        <nav
          aria-label="Sections du tableau de bord"
          className="mx-auto flex max-w-4xl gap-1 overflow-x-auto px-4 pb-2"
        >
          {(
            [
              {
                id: 'rsvp' as const,
                label: `Réponses (${summary.totalResponses})`,
                icon: Users,
              },
              {
                id: 'settings' as const,
                label:
                  blockingCount > 0
                    ? `Informations (${blockingCount} à remplir)`
                    : 'Informations & Photo',
                icon: FileEdit,
              },
              {
                id: 'share' as const,
                label: 'Partage & Invités VIP',
                icon: Share2,
              },
            ]
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                data-testid={`admin-tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-xl px-4 text-xs font-semibold transition ${
                  active
                    ? 'bg-ivory text-accent shadow-sm'
                    : 'text-ivory/80 hover:bg-accent-dark/60 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </header>

      {/* Notification toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-4 top-20 z-40 flex max-w-sm items-center gap-2 rounded-2xl border px-4 py-3 text-sm font-medium shadow-lg"
          style={{
            backgroundColor: toast.isError ? '#FEF2F2' : '#ECFDF5',
            borderColor: toast.isError ? '#FECACA' : '#A7F3D0',
            color: toast.isError ? '#991B1B' : '#065F46',
          }}
        >
          {toast.isError ? (
            <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          <span>{toast.text}</span>
        </div>
      )}

      {/* Contenu principal */}
      <main className="mx-auto max-w-4xl px-4 py-6">
        {!config ? (
          <div className="flex items-center justify-center py-20 text-sm text-ink-muted">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-gold-dark" />
            <span>Chargement du tableau de bord…</span>
          </div>
        ) : activeTab === 'rsvp' ? (
          <RsvpManagerTab
            responses={responses}
            summary={summary}
            storage={rsvpStorage}
            loading={loading}
            onRefresh={loadAll}
            onNotify={notify}
          />
        ) : activeTab === 'settings' ? (
          <WeddingSettingsTab
            config={config}
            hasCouplePhoto={hasCouplePhoto}
            photoVersion={photoVersion}
            onSaved={({ config: nextCfg, hasCouplePhoto: hasP, photoVersion: pv }) => {
              setConfig(nextCfg);
              setHasCouplePhoto(hasP);
              setPhotoVersion(pv);
              setTodos(listRemainingTodos(nextCfg, hasP));
            }}
            onNotify={notify}
          />
        ) : (
          <ShareAndGuestsTab
            config={config}
            todos={todos}
            photoVersion={photoVersion}
            onGuestsUpdated={(nextCfg) => {
              setConfig(nextCfg);
              setTodos(listRemainingTodos(nextCfg, hasCouplePhoto));
            }}
            onNotify={notify}
          />
        )}
      </main>
    </div>
  );
}

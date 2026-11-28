'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Eye, EyeOff, Loader2, Lock, ShieldAlert } from 'lucide-react';
import { BotanicalCrest } from '@/components/Ornaments';

interface AdminLoginProps {
  authConfigured: boolean;
  devFallbackActive: boolean;
  onSuccess: () => void;
}

export function AdminLogin({
  authConfigured,
  devFallbackActive,
  onSuccess,
}: AdminLoginProps) {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const passwordRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const domVal = passwordRef.current?.value ?? '';
    if (domVal) setPassword(domVal);
    setHydrated(true);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const payload = (await res.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
      } | null;

      if (!res.ok || !payload?.ok) {
        setError(payload?.error ?? 'Connexion impossible.');
        return;
      }

      onSuccess();
    } catch {
      setError('Erreur réseau. Réessayez.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-ivory px-4 py-10">
      <div className="w-full max-w-md rounded-3xl border border-gold/60 bg-surface p-6 shadow-card sm:p-8">
        <div className="text-center">
          <BotanicalCrest className="mx-auto mb-3 text-gold" />
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold-dark">
            Espace organisateur
          </p>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-accent">
            Tableau de bord
          </h1>
          <p className="mt-2 text-sm text-ink-muted">
            Modifiez les informations du mariage et consultez les réponses des invités.
          </p>
        </div>

        {!authConfigured && (
          <div className="mt-5 rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950">
            <div className="flex items-center gap-2 font-semibold">
              <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Mot de passe administrateur non configuré</span>
            </div>
            <p className="mt-1.5">
              Ajoutez la variable <code className="rounded bg-amber-100 px-1">ADMIN_PASSWORD</code>{' '}
              dans les paramètres Vercel (ou <code className="rounded bg-amber-100 px-1">.env.local</code>)
              pour activer la connexion en production.
            </p>
          </div>
        )}

        {devFallbackActive && (
          <div className="mt-5 rounded-xl border border-gold/50 bg-ivory p-3.5 text-xs leading-relaxed text-ink">
            <span className="font-semibold text-accent">Mode développement local :</span>{' '}
            mot de passe temporaire <code className="rounded bg-surface-alt px-1.5 py-0.5 font-mono font-semibold text-accent">admin</code>.
            Pensez à définir <code className="font-mono">ADMIN_PASSWORD</code> dans Vercel avant la mise en ligne.
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          data-hydrated={hydrated ? 'true' : 'false'}
          className="mt-6 space-y-4"
        >
          <div>
            <label
              htmlFor="admin-password"
              className="mb-1.5 block text-sm font-medium text-accent"
            >
              Mot de passe organisateur
            </label>
            <div className="relative">
              <input
                ref={passwordRef}
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Saisissez le mot de passe"
                className="min-h-[48px] w-full rounded-xl border border-gold/55 bg-ivory py-3 pl-4 pr-12 text-base text-ink focus:border-accent focus:outline-none focus:ring-2 focus:ring-gold/50"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Masquer' : 'Afficher'}
                className="absolute right-1.5 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-ink-muted hover:text-accent"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !authConfigured}
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-ivory shadow-card transition hover:bg-accent-dark disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Connexion…</span>
              </>
            ) : (
              <>
                <Lock className="h-4 w-4 text-gold-light" aria-hidden="true" />
                <span>Accéder au tableau de bord</span>
              </>
            )}
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-accent"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Retour au faire-part</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

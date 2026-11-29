'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  LogOut,
  Mail,
  ShieldAlert,
} from 'lucide-react';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { BotanicalCrest } from '@/components/Ornaments';

export interface SupabaseLoginFormProps {
  nextPath: string;
  initialError?: string | null;
  signedInEmail?: string | null;
}

export function SupabaseLoginForm({
  nextPath,
  initialError,
  signedInEmail,
}: SupabaseLoginFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState<string | null>(() => {
    if (initialError === 'forbidden') {
      return 'Ce compte n’a pas le rôle administrateur requis pour accéder au tableau de bord.';
    }
    if (initialError === 'auth_callback') {
      return 'Le lien de connexion a expiré ou est invalide. Reconnectez-vous ci-dessous.';
    }
    return null;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError('Supabase Auth n’est pas configuré dans cet environnement.');
      return;
    }

    setLoading(true);
    try {
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInError) {
        if (/invalid login credentials/i.test(signInError.message)) {
          setError('Adresse e-mail ou mot de passe incorrect.');
        } else if (/email not confirmed/i.test(signInError.message)) {
          setError('Votre adresse e-mail n’est pas encore confirmée dans Supabase Auth.');
        } else {
          setError(signInError.message);
        }
        return;
      }

      const role = data.user?.app_metadata?.role;
      if (role !== 'admin') {
        setError(
          'Compte connecté, mais sans rôle « admin » dans app_metadata. Attribuez le rôle admin dans Supabase avant de continuer.'
        );
        return;
      }

      const safeTarget =
        nextPath.startsWith('/') && !nextPath.startsWith('//')
          ? nextPath
          : '/admin';
      window.location.assign(safeTarget);
    } catch {
      setError('Erreur réseau lors de la connexion. Réessayez.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      const supabase = createSupabaseBrowserClient();
      if (supabase) {
        await supabase.auth.signOut();
      }
      await fetch('/api/admin/auth', { method: 'DELETE' });
      window.location.assign('/login');
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-ivory px-4 py-10">
      <div className="w-full max-w-md rounded-3xl border border-gold/60 bg-surface p-6 shadow-card sm:p-8">
        <div className="text-center">
          <BotanicalCrest className="mx-auto mb-3 text-gold" />
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold-dark">
            Espace organisateur · Supabase Auth
          </p>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-accent">
            Connexion au tableau de bord
          </h1>
          <p className="mt-2 text-sm text-ink-muted">
            Accès strictement réservé aux organisateurs du mariage.
          </p>
        </div>

        {signedInEmail && (
          <div className="mt-5 rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950">
            <div className="flex items-center gap-2 font-semibold">
              <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Connecté en tant que {signedInEmail} (sans rôle admin)</span>
            </div>
            <p className="mt-1.5">
              Seuls les comptes dotés du rôle <code className="rounded bg-amber-100 px-1">admin</code>{' '}
              dans <code className="rounded bg-amber-100 px-1">app_metadata</code> peuvent accéder à{' '}
              <code className="rounded bg-amber-100 px-1">/admin</code>.
            </p>
            <button
              type="button"
              disabled={signingOut}
              onClick={() => void handleSignOut()}
              className="mt-3 inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-amber-400 bg-white px-3.5 text-xs font-semibold text-amber-950 hover:bg-amber-100"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{signingOut ? 'Déconnexion…' : 'Se déconnecter'}</span>
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="login-email"
              className="mb-1.5 block text-sm font-medium text-accent"
            >
              Adresse e-mail
            </label>
            <div className="relative">
              <Mail
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
                aria-hidden="true"
              />
              <input
                id="login-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="organisateur@exemple.com"
                className="min-h-[48px] w-full rounded-xl border border-gold/55 bg-ivory py-3 pl-10 pr-4 text-base text-ink focus:border-accent focus:outline-none focus:ring-2 focus:ring-gold/50"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="mb-1.5 block text-sm font-medium text-accent"
            >
              Mot de passe
            </label>
            <div className="relative">
              <input
                id="login-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Votre mot de passe"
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
            disabled={loading}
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
                <span>Se connecter</span>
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

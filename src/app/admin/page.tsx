import React from 'react';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import {
  isAdminAuthConfigured,
  isDevFallbackPasswordActive,
  verifyAdminAccess,
} from '@/lib/admin-auth';
import { fetchAdminRsvpList } from '@/lib/admin-rsvp-store';
import { listRemainingTodos } from '@/lib/wedding-config-schema';
import { getEffectiveWeddingState } from '@/lib/wedding-store';
import { isSupabaseAuthEnabled } from '@/lib/supabase/env';
import { AdminClientShell } from '@/components/admin/AdminClientShell';
import type { AdminInitialData } from '@/components/admin/AdminDashboard';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Tableau de bord — Faire-part de mariage',
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

export default async function AdminPage() {
  const access = await verifyAdminAccess();
  const supabaseAuthEnabled = isSupabaseAuthEnabled();

  // Défense en profondeur (en plus du middleware) :
  // redirige côté serveur si Supabase Auth est actif et l'utilisateur n'est pas admin.
  if (supabaseAuthEnabled && !access.authorized) {
    if (access.forbidden) {
      redirect('/login?error=forbidden');
    }
    redirect('/login?next=/admin');
  }

  // Préchargement serveur en parallèle lorsque l'admin est déjà authentifié :
  // élimine les 2 appels client séquentiels et le spinner au chargement de /admin.
  let initialData: AdminInitialData | null = null;
  if (access.authorized) {
    const [weddingState, rsvpResult] = await Promise.all([
      getEffectiveWeddingState(access.supabaseClient),
      fetchAdminRsvpList(access.supabaseClient),
    ]);

    initialData = {
      config: weddingState.config,
      hasCouplePhoto: weddingState.hasCouplePhoto,
      photoVersion: weddingState.photoVersion,
      configStorage: weddingState.storage,
      todos: listRemainingTodos(weddingState.config, weddingState.hasCouplePhoto),
      responses: rsvpResult.responses,
      summary: rsvpResult.summary,
      rsvpStorage: rsvpResult.storage,
    };
  }

  const configured = isAdminAuthConfigured();
  const devFallbackActive = isDevFallbackPasswordActive();

  return (
    <AdminClientShell
      initialAuthenticated={access.authorized}
      authConfigured={configured}
      devFallbackActive={devFallbackActive}
      authMode={access.mode}
      adminEmail={access.email}
      initialData={initialData}
    />
  );
}

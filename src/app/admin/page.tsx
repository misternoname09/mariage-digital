import React from 'react';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import {
  isAdminAuthConfigured,
  isDevFallbackPasswordActive,
  verifyAdminAccess,
} from '@/lib/admin-auth';
import { isSupabaseAuthEnabled } from '@/lib/supabase/env';
import { AdminClientShell } from '@/components/admin/AdminClientShell';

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

  const configured = isAdminAuthConfigured();
  const devFallbackActive = isDevFallbackPasswordActive();

  return (
    <AdminClientShell
      initialAuthenticated={access.authorized}
      authConfigured={configured}
      devFallbackActive={devFallbackActive}
      authMode={access.mode}
      adminEmail={access.email}
    />
  );
}

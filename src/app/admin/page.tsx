import React from 'react';
import type { Metadata } from 'next';
import {
  isAdminAuthConfigured,
  isAdminRequestAuthorized,
  isDevFallbackPasswordActive,
} from '@/lib/admin-auth';
import { AdminDashboard } from '@/components/admin/AdminDashboard';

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

export default function AdminPage() {
  const initialAuthenticated = isAdminRequestAuthorized();
  const configured = isAdminAuthConfigured();
  const devFallbackActive = isDevFallbackPasswordActive();

  return (
    <AdminDashboard
      initialAuthenticated={initialAuthenticated}
      authConfigured={configured}
      devFallbackActive={devFallbackActive}
    />
  );
}

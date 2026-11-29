'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { Loader2 } from 'lucide-react';
import type { AdminDashboardProps } from '@/components/admin/AdminDashboard';

const AdminDashboardClient = dynamic(
  () =>
    import('@/components/admin/AdminDashboard').then(
      (mod) => mod.AdminDashboard
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex min-h-screen items-center justify-center bg-ivory text-sm text-ink-muted">
        <Loader2 className="mr-2 h-5 w-5 animate-spin text-gold-dark" />
        <span>Chargement du tableau de bord…</span>
      </div>
    ),
  }
);

export function AdminClientShell(props: AdminDashboardProps) {
  return <AdminDashboardClient {...props} />;
}

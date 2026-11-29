'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { Loader2 } from 'lucide-react';
import type { SupabaseLoginFormProps } from '@/components/admin/SupabaseLoginForm';

const SupabaseLoginFormClient = dynamic(
  () =>
    import('@/components/admin/SupabaseLoginForm').then(
      (mod) => mod.SupabaseLoginForm
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex min-h-screen items-center justify-center bg-ivory text-sm text-ink-muted">
        <Loader2 className="mr-2 h-5 w-5 animate-spin text-gold-dark" />
        <span>Chargement…</span>
      </div>
    ),
  }
);

export function LoginClientShell(props: SupabaseLoginFormProps) {
  return <SupabaseLoginFormClient {...props} />;
}

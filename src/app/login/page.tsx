import React from 'react';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { verifyAdminAccess } from '@/lib/admin-auth';
import { isSupabaseAuthEnabled } from '@/lib/supabase/env';
import { LoginClientShell } from '@/components/admin/LoginClientShell';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Connexion organisateur — Faire-part de mariage',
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

interface LoginPageProps {
  searchParams?: {
    next?: string | string[];
    error?: string | string[];
  };
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  if (!isSupabaseAuthEnabled()) {
    redirect('/admin');
  }

  const access = await verifyAdminAccess();
  const rawNext = Array.isArray(searchParams?.next)
    ? searchParams?.next[0]
    : searchParams?.next;
  const nextPath =
    rawNext && rawNext.startsWith('/') && !rawNext.startsWith('//')
      ? rawNext
      : '/admin';

  if (access.authorized) {
    redirect(nextPath);
  }

  const rawError = Array.isArray(searchParams?.error)
    ? searchParams?.error[0]
    : searchParams?.error;

  return (
    <LoginClientShell
      nextPath={nextPath}
      initialError={rawError ?? (access.forbidden ? 'forbidden' : null)}
      signedInEmail={access.forbidden ? access.email : null}
    />
  );
}

-- ============================================================================
-- Migration 001 : Table RSVP pour le faire-part de mariage digital
-- Sécurité : Row Level Security (RLS) activée, aucun accès public/anonyme.
-- Seule l'API Next.js (clé service_role côté serveur) lit et écrit dans cette table.
-- ============================================================================

create extension if not exists pgcrypto;

create table if not exists public.rsvp (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(trim(full_name)) between 2 and 120),
  normalized_name text not null,
  attending boolean not null,
  guests_count integer not null default 1 check (guests_count >= 0 and guests_count <= 20),
  phone text check (phone is null or char_length(phone) <= 30),
  message text check (message is null or char_length(message) <= 500),
  invite_code text check (invite_code is null or char_length(invite_code) <= 64),
  ip_hash text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Limitation des doublons sur le nom normalisé (insensible aux accents et à la casse)
create unique index if not exists rsvp_normalized_name_unique_idx
  on public.rsvp (normalized_name);

create index if not exists rsvp_created_at_idx
  on public.rsvp (created_at desc);

-- Mise à jour automatique de updated_at
create or replace function public.set_rsvp_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_rsvp_updated_at on public.rsvp;
create trigger trg_rsvp_updated_at
  before update on public.rsvp
  for each row
  execute function public.set_rsvp_updated_at();

-- Activation obligatoire de Row Level Security (RLS)
alter table public.rsvp enable row level security;
alter table public.rsvp force row level security;

-- Aucune politique publique : révocation explicite des droits anon / authenticated
revoke all on table public.rsvp from anon, authenticated, public;

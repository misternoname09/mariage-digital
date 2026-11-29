-- ============================================================================
-- Migration 001 : Table RSVP pour le faire-part de mariage digital
-- Sécurité : Row Level Security (RLS) activée et forcée.
-- - Aucun accès public/anonyme (anon révoqué) : les invités passent uniquement
--   par POST /api/rsvp (validation Zod, honeypot, rate-limit, anti-doublon).
-- - Seuls les utilisateurs Supabase Auth avec app_metadata.role = 'admin'
--   (ou le serveur avec clé secrète/service_role) peuvent lire/gérer les RSVP.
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

-- Mise à jour automatique de updated_at (search_path verrouillé)
create or replace function public.set_rsvp_updated_at()
returns trigger
language plpgsql
set search_path = ''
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

-- Aucun droit pour anon / public ; droits strictement limités à SELECT/INSERT/UPDATE/DELETE pour authenticated (filtré par RLS admin)
revoke all on table public.rsvp from anon, authenticated, public;
grant select, insert, update, delete on table public.rsvp to authenticated;

drop policy if exists "rsvp_admin_select" on public.rsvp;
create policy "rsvp_admin_select"
  on public.rsvp
  for select
  to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "rsvp_admin_insert" on public.rsvp;
create policy "rsvp_admin_insert"
  on public.rsvp
  for insert
  to authenticated
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "rsvp_admin_update" on public.rsvp;
create policy "rsvp_admin_update"
  on public.rsvp
  for update
  to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "rsvp_admin_delete" on public.rsvp;
create policy "rsvp_admin_delete"
  on public.rsvp
  for delete
  to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

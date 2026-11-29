-- ============================================================================
-- Migration 002 : Table de configuration dynamique du mariage (tableau de bord /admin)
-- Sécurité : Row Level Security (RLS) activée et forcée.
-- - Aucun accès public/anonyme (anon révoqué).
-- - Seuls les utilisateurs Supabase Auth avec app_metadata.role = 'admin'
--   (ou le serveur avec clé secrète/service_role) peuvent lire/modifier cette table.
-- ============================================================================

create table if not exists public.wedding_settings (
  id text primary key default 'default' check (id = 'default'),
  config jsonb not null default '{}'::jsonb,
  photo_data_url text,
  updated_at timestamptz not null default now()
);

create or replace function public.set_wedding_settings_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_wedding_settings_updated_at on public.wedding_settings;
create trigger trg_wedding_settings_updated_at
  before update on public.wedding_settings
  for each row
  execute function public.set_wedding_settings_updated_at();

alter table public.wedding_settings enable row level security;
alter table public.wedding_settings force row level security;

revoke all on table public.wedding_settings from anon, authenticated, public;
grant select, insert, update, delete on table public.wedding_settings to authenticated;

drop policy if exists "wedding_settings_admin_select" on public.wedding_settings;
create policy "wedding_settings_admin_select"
  on public.wedding_settings
  for select
  to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "wedding_settings_admin_insert" on public.wedding_settings;
create policy "wedding_settings_admin_insert"
  on public.wedding_settings
  for insert
  to authenticated
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "wedding_settings_admin_update" on public.wedding_settings;
create policy "wedding_settings_admin_update"
  on public.wedding_settings
  for update
  to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "wedding_settings_admin_delete" on public.wedding_settings;
create policy "wedding_settings_admin_delete"
  on public.wedding_settings
  for delete
  to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

-- ============================================================================
-- Migration 002 : Table de configuration dynamique du mariage (tableau de bord /admin)
-- Sécurité : Row Level Security (RLS) activée et forcée, aucun accès public/anonyme.
-- Seule l'API Next.js (clé service_role côté serveur) lit et écrit dans cette table.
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

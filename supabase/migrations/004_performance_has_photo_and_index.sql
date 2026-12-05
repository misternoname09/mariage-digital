-- ============================================================================
-- Migration 004 : Colonne générée `has_photo` sur `public.wedding_settings`
-- Évite de transférer ~200 Ko de base64 `photo_data_url` depuis Postgres
-- à chaque rendu SSR du faire-part et à chaque chargement de /admin.
-- ============================================================================

alter table public.wedding_settings
  add column if not exists has_photo boolean
  generated always as (
    photo_data_url is not null and left(photo_data_url, 11) = 'data:image/'
  ) stored;

-- ============================================================================
-- Migration 003 : Modération des prières & vœux sur la table RSVP
-- Permet à l'organisateur de publier sélectivement les meilleurs vœux
-- dans le bloc « Prières & Vœux » du faire-part depuis /admin.
-- ============================================================================

alter table public.rsvp
  add column if not exists is_published_wish boolean not null default false;

create index if not exists rsvp_published_wishes_idx
  on public.rsvp (created_at desc)
  where is_published_wish = true and message is not null;

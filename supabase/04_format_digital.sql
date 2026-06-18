-- ============================================================
-- Mi Biblioteca — Fase 3 (1C): formato físico/digital + link al ebook
-- Correr en Supabase SQL Editor. Idempotente.
-- ============================================================

alter table books
  add column if not exists format text not null default 'physical'
    check (format in ('physical', 'digital', 'both'));

alter table books
  add column if not exists ebook_url text;

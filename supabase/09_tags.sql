-- ============================================================
-- Mi Biblioteca — Fase 3 (3C): etiquetas/géneros por libro
-- Correr en Supabase SQL Editor. Idempotente.
-- ============================================================

alter table books
  add column if not exists tags text[] not null default '{}';

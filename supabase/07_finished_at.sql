-- ============================================================
-- Mi Biblioteca — Fase 3 (3A): fecha en que se terminó de leer
-- Correr en Supabase SQL Editor. Idempotente.
-- Los libros ya marcados como leídos quedan con finished_at = null (desconocido).
-- ============================================================

alter table books
  add column if not exists finished_at timestamptz;

-- ============================================================
-- Mi Biblioteca — Fase 3 (3B): biblioteca pública por usuario
-- Correr en Supabase SQL Editor. Idempotente.
-- ============================================================

-- Visibilidad por libro (por defecto privado).
alter table books
  add column if not exists is_public boolean not null default false;

create index if not exists books_is_public_idx on books (user_id) where is_public;

-- Lectura pública SOLO de los libros marcados como públicos.
-- Coexiste con books_select_own (un usuario ve sus libros + los públicos de otros).
drop policy if exists "books_public_read" on books;
create policy "books_public_read" on books
  for select to anon, authenticated
  using (is_public = true);

-- Lectura pública de perfiles (resolver username -> id y mostrar nombre/bio).
drop policy if exists "profiles_public_read" on profiles;
create policy "profiles_public_read" on profiles
  for select to anon, authenticated
  using (true);

-- ============================================================
-- Mi Biblioteca — esquema v1.0
-- Correr en: Supabase -> SQL Editor -> New query -> Run
-- ============================================================

create extension if not exists "pgcrypto";

create table if not exists books (
  id           uuid primary key default gen_random_uuid(),
  title        text not null,
  author       text,
  publisher    text,
  status       text not null check (status in ('to_read', 'read', 'want_to_buy')),
  position     integer,                 -- orden físico en la estantería (solo to_read)
  rating       smallint check (rating between 1 and 5),
  saga_name    text,
  saga_volume  smallint,
  missing_prev boolean not null default false,
  buy_reason   text check (buy_reason in ('saga', 'new')),
  cover_url    text,
  isbn         text,
  notes        text,
  created_at   timestamptz not null default now()
);

create index if not exists books_status_position_idx on books (status, position);
create index if not exists books_saga_idx on books (saga_name, saga_volume);

-- ------------------------------------------------------------
-- RLS — OPCIÓN A (v1.0 personal, sin login)
-- La clave anónima puede leer y escribir todo. Riesgo asumido:
-- quien obtenga la URL + anon key puede modificar la biblioteca.
-- En la v2.0 esto se reemplaza por Supabase Auth + policies por usuario.
-- ------------------------------------------------------------
alter table books enable row level security;

drop policy if exists "anon full access" on books;
create policy "anon full access"
  on books
  for all
  to anon, authenticated
  using (true)
  with check (true);

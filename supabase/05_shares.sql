-- ============================================================
-- Mi Biblioteca — Fase 3 (2A): compartir un libro como recomendación
-- Correr en Supabase SQL Editor. Idempotente.
-- ============================================================

-- Cada "share" es un SNAPSHOT del libro al momento de compartir, para que el
-- link sea estable aunque luego cambies o borres el libro original.
create table if not exists shares (
  id         uuid primary key default gen_random_uuid(),
  token      text not null unique default replace(gen_random_uuid()::text, '-', ''),
  owner_id   uuid not null references auth.users(id) on delete cascade default auth.uid(),
  title      text not null,
  author     text,
  publisher  text,
  cover_url  text,
  isbn       text,
  synopsis   text,
  note       text,
  created_at timestamptz not null default now()
);

create index if not exists shares_owner_idx on shares (owner_id);

alter table shares enable row level security;

-- El dueño gestiona (crea/lee/borra) solo sus propios shares.
drop policy if exists "shares_owner_all" on shares;
create policy "shares_owner_all" on shares
  for all to authenticated
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

-- Lectura pública SOLO por token, vía función (evita enumerar la tabla).
create or replace function public.get_shared_book(p_token text)
returns table (
  title text, author text, publisher text,
  cover_url text, isbn text, synopsis text, note text
)
language sql
security definer set search_path = public
as $$
  select title, author, publisher, cover_url, isbn, synopsis, note
  from shares
  where token = p_token
  limit 1;
$$;

revoke all on function public.get_shared_book(text) from public, anon;
grant execute on function public.get_shared_book(text) to anon, authenticated;

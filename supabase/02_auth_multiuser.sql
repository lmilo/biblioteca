-- ============================================================
-- Mi Biblioteca — Fase 2.0: auth + multiusuario
-- Correr en Supabase SQL Editor DESPUÉS de schema.sql + seed.sql.
--
-- ⚠️ IMPORTANTE: tras correr esto, la app EXIGE login. La v1.0 abierta
-- dejará de funcionar hasta desplegar el frontend nuevo. Corre esta
-- migración junto con el deploy de la v2.0, no antes.
-- ============================================================

-- 1. Propietario de cada libro --------------------------------
alter table books
  add column if not exists user_id uuid references auth.users(id) on delete cascade
  default auth.uid();

create index if not exists books_user_idx on books (user_id);

-- 2. Perfiles -------------------------------------------------
create table if not exists profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  username     text unique,
  display_name text,
  avatar_url   text,
  bio          text,
  created_at   timestamptz not null default now()
);

-- Crear el perfil automáticamente al registrarse un usuario.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 3. RLS por usuario en books (reemplaza la policy permisiva v1.0) ----
drop policy if exists "anon full access" on books;

create policy "books_select_own" on books
  for select to authenticated using (user_id = auth.uid());

create policy "books_insert_own" on books
  for insert to authenticated with check (user_id = auth.uid());

create policy "books_update_own" on books
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "books_delete_own" on books
  for delete to authenticated using (user_id = auth.uid());

-- 4. RLS en profiles -----------------------------------------
alter table profiles enable row level security;

-- El insert lo hace el trigger (security definer); el usuario solo lee/edita el suyo.
create policy "profiles_select_own" on profiles
  for select to authenticated using (id = auth.uid());

create policy "profiles_update_own" on profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- 5. Borrar la propia cuenta ----------------------------------
-- El usuario no puede borrar de auth.users directamente; esta función
-- elevada borra SU usuario y, por las FK on delete cascade, arrastra
-- sus libros y su perfil.
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer set search_path = public
as $$
begin
  delete from auth.users where id = auth.uid();
end;
$$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

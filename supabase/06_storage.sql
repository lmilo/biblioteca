-- ============================================================
-- Mi Biblioteca — Fase 3 (2B): bucket de Storage para fotos de portada
-- Correr en Supabase SQL Editor. Idempotente.
-- (También se puede crear el bucket desde Storage → New bucket, público.)
-- ============================================================

-- Bucket público (las portadas se leen sin auth).
insert into storage.buckets (id, name, public)
values ('book-covers', 'book-covers', true)
on conflict (id) do nothing;

-- Lectura pública de las portadas.
drop policy if exists "covers_public_read" on storage.objects;
create policy "covers_public_read" on storage.objects
  for select to public
  using (bucket_id = 'book-covers');

-- Cada usuario solo sube/edita/borra dentro de su carpeta {uid}/...
drop policy if exists "covers_owner_insert" on storage.objects;
create policy "covers_owner_insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'book-covers' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "covers_owner_update" on storage.objects;
create policy "covers_owner_update" on storage.objects
  for update to authenticated
  using (bucket_id = 'book-covers' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "covers_owner_delete" on storage.objects;
create policy "covers_owner_delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'book-covers' and (storage.foldername(name))[1] = auth.uid()::text);

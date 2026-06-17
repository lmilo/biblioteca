-- ============================================================
-- Mi Biblioteca — Fase 2.0: migrar la biblioteca v1.0 a tu cuenta
-- Correr UNA sola vez, DESPUÉS de:
--   1) correr 02_auth_multiuser.sql, y
--   2) haber iniciado sesión al menos una vez (eso crea tu usuario).
--
-- Reemplaza el email por el que usaste para entrar.
-- ============================================================

update books
set user_id = (select id from auth.users where email = 'camiloarinconc@gmail.com')
where user_id is null;

-- Verificación: no debería quedar ningún libro sin dueño.
-- select count(*) as huerfanos from books where user_id is null;

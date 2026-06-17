<div align="center">

# 📚 Mi Biblioteca

**Una app web para catalogar, ordenar y seguir mi biblioteca física personal.**

No es un lector digital: es el inventario inteligente de los libros que tengo en la estantería —
qué falta por leer y en qué orden, qué ya leí y cuánto me gustó, y qué quiero comprar.

![React](https://img.shields.io/badge/React-18-149ECA?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-38BDF8?logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Postgres-3ECF8E?logo=supabase&logoColor=white)
![PWA](https://img.shields.io/badge/PWA-instalable-5A0FC8?logo=pwa&logoColor=white)

</div>

---

## ✨ Características

- **📚 Pila de lectura ordenada** — los libros "por leer" reflejan el orden físico de la
  estantería y se reordenan con **drag-and-drop** (funciona con mouse y táctil).
- **📖 Sagas inteligentes** — los tomos de una saga se agrupan, se mueven como un bloque y se
  leen en orden. Si te falta un tomo anterior, se marca con ⚠ y al conseguirlo se inserta en su
  lugar exacto.
- **⭐ Calificación de leídos** — puntúa de 1 a 5 estrellas y ordena por gusto.
- **🛒 Lista de deseos** — marca si un libro es para *completar una saga* o es *nuevo*.
- **🏛 Inventario completo** — vista global con búsqueda por título, autor, editorial o saga.
- **🔍 Autocompletado con Open Library** — busca un libro y llena título, autor, editorial,
  portada e ISBN de un clic. Sin API key.
- **☁️ Sincronizado** — la misma biblioteca en el celular y en el PC (Supabase).
- **📱 Instalable (PWA)** — "Agregar a pantalla de inicio" y se comporta como app nativa.
- **💾 Respaldo** — exporta e importa toda la colección en JSON.

## 🧱 Stack

| Capa | Tecnología |
|---|---|
| Frontend | React 18 · Vite · TypeScript |
| Estilos | Tailwind CSS |
| Estado de servidor | TanStack Query (optimistic updates) |
| Drag & drop | dnd-kit |
| Backend / DB | Supabase (PostgreSQL + REST) |
| Metadatos de libros | Open Library API |
| Distribución | PWA (`vite-plugin-pwa`) · Vercel |

> Construida íntegramente sobre *free tiers*: **costo de operación $0**.

## 🚀 Puesta en marcha

### Requisitos

- Node 18+ y `pnpm`
- Una cuenta gratuita de [Supabase](https://supabase.com)

### 1. Instalar dependencias

```bash
pnpm install
```

### 2. Configurar la base de datos

En tu proyecto Supabase → **SQL Editor**, ejecuta en orden:

1. [`supabase/schema.sql`](./supabase/schema.sql) — crea la tabla `books` y las políticas RLS.
2. [`supabase/seed.sql`](./supabase/seed.sql) — carga la colección inicial.

### 3. Variables de entorno

```bash
cp .env.example .env
```

```env
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=tu-publishable-key
```

> Las credenciales están en **Project Settings → API**.

### 4. Desarrollo

```bash
pnpm dev
```

El buscador de Open Library funciona aunque Supabase no esté configurado; la persistencia
requiere el `.env`.

### 5. Build de producción

```bash
pnpm build && pnpm preview
```

## ☁️ Despliegue (Vercel)

1. Importa el repositorio en [Vercel](https://vercel.com) (detecta **Vite** automáticamente).
2. Agrega `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` en *Environment Variables*.
3. **Deploy**. Cada `git push` redepliega solo.

## 🔑 Activar la v2.0 (cuentas + multiusuario)

> El orden importa: la migración SQL cambia las políticas de acceso. Si la corres **antes** de
> desplegar el frontend nuevo, la v1.0 abierta deja de funcionar. Haz los pasos en este orden.

### 1. Configurar Supabase Auth (Dashboard)

Autenticación por **correo + contraseña** (sin envío de correos → no requiere dominio ni SMTP):

- **Authentication → Providers → Email**: *Enabled*, y **desactiva "Confirm email"** (el usuario
  queda activo al instante, sin correo de confirmación).
- **Authentication → URL Configuration → Site URL**: `https://biblioteca-digital-dusky.vercel.app`.

> Sin verificación de correo no hay recuperación de contraseña (ese flujo necesita enviar email).
> Si en el futuro consigues un dominio, puedes añadir SMTP y activar magic link / reset.

### 2. Desplegar el frontend v2.0

`git push` → Vercel redespliega. La app ahora pide login.

### 3. Correr la migración

En **SQL Editor**, ejecuta [`supabase/02_auth_multiuser.sql`](./supabase/02_auth_multiuser.sql)
(agrega `user_id`, la tabla `profiles`, el trigger y las políticas RLS por usuario).

### 4. Iniciar sesión y migrar tu biblioteca

1. Entra con tu correo (magic link) y elige tu usuario.
2. En **SQL Editor**, ejecuta [`supabase/03_migrate_v1_data.sql`](./supabase/03_migrate_v1_data.sql)
   reemplazando el email por el tuyo. Eso asigna los libros de la v1.0 a tu cuenta.

Verifica con `select count(*) from books where user_id is null;` → debe dar **0**.

## 🗂 Estructura

```
src/
├─ lib/          # cliente Supabase, Open Library, respaldo, agrupación de sagas
├─ types/        # modelo de datos
├─ hooks/        # data fetching y mutaciones (TanStack Query)
├─ components/   # piezas de UI reutilizables
├─ sections/     # las 4 vistas: Por leer · Leídos · Quiero comprar · Colección
└─ App.tsx       # shell, navegación y orquestación
supabase/        # schema.sql + seed.sql
```

## 📐 Reglas de negocio

- El orden de **Por leer** refleja el orden físico en la estantería.
- Las sagas (`saga_name`) se agrupan, se mueven en bloque y se ordenan por `saga_volume`.
- Un tomo con tomo anterior faltante se marca con `missing_prev`; al agregar el faltante, entra
  automáticamente antes del que ya tenías.
- El nombre de la saga se elige de una lista para evitar duplicados por errores de tipeo.

## 🔐 Seguridad

La **v1.0** es de uso personal: usa la *publishable key* de Supabase con RLS permisivo, sin
login. Apropiado para datos no sensibles (una lista de libros).

> **Roadmap v2.0** — salida a público: autenticación con Supabase Auth, políticas RLS por
> usuario y soporte multiusuario.

## 🗺 Roadmap

- [x] v1.0 — biblioteca personal con sincronización y PWA
- [ ] v2.0 — autenticación y multiusuario
- [ ] Estadísticas de lectura (libros/año, autores favoritos)
- [ ] Escaneo de ISBN con la cámara

---

<div align="center">
<sub>Proyecto personal · construido con ☕ y demasiados libros sin leer.</sub>
</div>

# Mi Biblioteca

Inventario web de tu biblioteca personal: qué tienes por leer y en qué orden, qué ya leíste y cuánto te gustó, y qué quieres comprar. Es un catálogo, no un lector.

**Demo:** https://biblioteca-digital-dusky.vercel.app (pide cuenta; el hosting gratuito puede tardar unos segundos en responder)

| Escritorio | Móvil |
|---|---|
| ![Pila por leer en escritorio](docs/escritorio.png) | ![Pila por leer en móvil](docs/movil.png) |

## Qué resuelve

- **Pila por leer ordenada**, con drag-and-drop (mouse y táctil). Las sagas se agrupan, se mueven como bloque y se leen por tomo; se avisa si falta el tomo anterior.
- **Leídos** con calificación de 1 a 5, fecha de lectura y estadísticas.
- **Quiero comprar**, con motivo (completar saga o libro nuevo) y enlaces a librerías.
- **Colección**: búsqueda por título, autor, editorial o saga; filtros por estado, formato (físico, digital) y etiquetas.
- Autocompletado con Open Library, escaneo de ISBN con la cámara, foto de portada y sinopsis.
- Compartir un libro como recomendación (enlace público) y biblioteca pública por usuario en `/u/:username`.
- Modo oscuro, respaldo e importación en JSON, PWA instalable con shell disponible sin conexión.

## Stack

React 18, Vite 5, TypeScript, Tailwind 3, TanStack Query, dnd-kit, Supabase (Postgres, Auth, Storage), `vite-plugin-pwa`, Vitest + Testing Library. Deploy en Vercel.

## Modelo de datos y RLS

| Tabla | Contenido | Acceso |
|---|---|---|
| `books` | un registro por libro: estado (`to_read`, `read`, `want_to_buy`), posición, saga y tomo, calificación, formato, etiquetas, `is_public` | cada usuario lee y escribe solo los suyos; cualquiera puede leer los marcados `is_public` |
| `profiles` | usuario, nombre y bio; lo crea un trigger al registrarse | lectura pública, edición solo del dueño |
| `shares` | instantánea de un libro compartido, con token | el dueño gestiona los suyos; la lectura pública es solo por token, mediante la función `get_shared_book` |
| `storage` (portadas) | imágenes de portada | lectura pública, escritura solo del dueño |

El cliente usa únicamente la anon key; la service role no se usa ni se versiona. Las migraciones están en [`supabase/`](./supabase) y se corren en orden numérico.

## Cómo correrlo

Requisitos: Node 20+, pnpm y un proyecto de Supabase.

```bash
pnpm install
cp .env.example .env      # VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY
pnpm dev
```

En el SQL Editor de Supabase corre `schema.sql`, luego `02_...` a `09_...` en orden. `seed.sql` es opcional y carga 33 libros de ejemplo. En Auth activa correo y contraseña y desactiva la confirmación por correo, o la app no podrá registrar usuarios.

```bash
pnpm typecheck
pnpm test
pnpm build
```

## Estado

- Funciona: registro e inicio de sesión, las cinco vistas, búsqueda y filtros, reordenar, compartir, PWA y vista móvil. CI en GitHub Actions (typecheck, test, build).
- Pruebas: 16 con Vitest y Supabase mockeado (búsqueda y filtros, agrupación de sagas, marcar como leído, reordenar). No hay pruebas end-to-end automatizadas; el recorrido en navegador se hizo a mano con la red mockeada.
- Sin recuperación de contraseña: depende de enviar correo y el proyecto no tiene SMTP.
- El bundle principal pesa unos 535 kB (157 kB gzip); falta dividirlo por rutas.

## Licencia

MIT

<details>
<summary>English summary</summary>

**Mi Biblioteca** is a web inventory for a personal book collection: a reading queue you can reorder by drag and drop (series stay together and are read in order), a read list with ratings and stats, a wishlist, and a searchable collection with status, format and tag filters. It also offers Open Library autofill, ISBN scanning, shareable recommendation links, public per-user libraries, dark mode, JSON backup and an installable PWA whose shell works offline.

**Stack:** React 18, Vite, TypeScript, Tailwind, TanStack Query, Supabase (Postgres, Auth, Storage), Vitest, Vercel.

**Data and security:** each user reads and writes only their own rows (`books`, `profiles`, `shares`, cover storage); only books flagged `is_public` and profiles are publicly readable, and shares are readable by token through a function. Only the anon key is used client-side.

**Run it:** `pnpm install`, copy `.env.example` to `.env`, run the SQL files in `supabase/` in order, then `pnpm dev`. Checks: `pnpm typecheck`, `pnpm test`, `pnpm build`.

**Status:** works end to end; 16 unit/component tests with Supabase mocked; no automated E2E; no password reset (no SMTP); the main bundle is about 535 kB and not yet code-split.

</details>

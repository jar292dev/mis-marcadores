# mis-marcadores

Gestión personal de marcadores web, **agnóstica al navegador** y pensada para
**ejecución local**. Organiza marcadores y carpetas con perfiles (opcionalmente
protegidos por clave), acceso rápido, tags, descripciones y notas personales.

## Stack

- **Node.js** ≥ 18 (recomendado 20 LTS) — ESM (`"type": "module"`)
- **Express 5** — servidor HTTP
- **better-sqlite3** — driver SQLite sincrónico
- **EJS** — motor de plantillas (vistas HTML)
- **bcrypt** — hash de claves de perfil
- **express-session** + **cookie-parser** — sesión de desbloqueo
- **zod** — validación de entrada
- **helmet** · **morgan** · **dotenv**
- **ESLint** (flat config) + **Prettier** — calidad de código

## Requisitos

- Node.js 18+ y npm.
- Para `better-sqlite3` se necesita toolchain de compilación C++ (en Windows
  suele bastar con Python y Visual Studio Build Tools; en la mayoría de
  instalaciones modernas npm aporta binarios precompilados).

## Instalación

```bash
npm install
cp .env.example .env   # edita SESSION_SECRET antes de usarlo
npm run migrate        # crea el schema en db/mis-marcadores.sqlite
# (opcional) npm run seed   # crea perfil "Personal" con clave "admin"
npm run dev            # http://localhost:3000
```

## Scripts npm

| Script                 | Descripción                                  |
| ---------------------- | -------------------------------------------- |
| `npm run dev`          | Servidor de desarrollo con recarga (nodemon) |
| `npm start`            | Servidor de producción                       |
| `npm run migrate`      | Aplica migraciones SQL pendientes            |
| `npm run seed`         | Crea un perfil "Personal" de ejemplo         |
| `npm run lint`         | Linter ESLint                                |
| `npm run lint:fix`     | Linter con auto-fix                          |
| `npm run format`       | Prettier — formatea todo el repo             |
| `npm run format:check` | Prettier — verifica formato sin escribir     |

## Variables de entorno (`.env`)

| Variable         | Defecto                      | Descripción                    |
| ---------------- | ---------------------------- | ------------------------------ |
| `PORT`           | `3000`                       | Puerto HTTP                    |
| `DB_PATH`        | `./db/mis-marcadores.sqlite` | Ruta del archivo SQLite        |
| `SESSION_SECRET` | —                            | Secreto para cookies de sesión |
| `NODE_ENV`       | `development`                | Entorno                        |

## Estructura

```
mis-marcadores/
├─ docs/specs.md          especificación
├─ db/
│  ├─ migrations/         archivos .sql numerados
│  └─ seeds/              datos iniciales (opcional)
├─ public/                assets servidos al navegador
│  ├─ css/styles.css      tema oscuro neón (CSS propio, sin Tailwind)
│  └─ js/                 app.js, notes.js
├─ src/
│  ├─ app.js              configuración Express
│  ├─ server.js           arranque + DB + shutdown
│  ├─ routes.js           monta routers web y API
│  ├─ core/
│  │  ├─ config/          env, constants
│  │  ├─ db/              singleton better-sqlite3, migrate.js, seed.js
│  │  ├─ middleware/      logger, errorHandler, profileGuard
│  │  └─ errors/           AppError, httpStatusCode
│  ├─ features/
│  │  ├─ profiles/        CRUD de perfiles + auth (unlock/lock)
│  │  ├─ bookmarks/       carpetas, marcadores, tags, acceso rápido
│  │  └─ notes/           notas personales del perfil (lista plana)
│  └─ shared/
│     ├─ utils/           asyncHandler, pagination
│     ├─ validators/
│     └─ constants/
└─ src/views/             plantillas EJS
   ├─ partials/           header, footer, navbar
   └─ pages/              home, bookmarks, bookmark-search, notes, profiles,
                          profile-settings, profile-unlock, error
```

### Patrón por feature

Cada feature sigue el flujo **routes → controller → service → repository**,
validando con `schema.js` (zod). Las rutas HTML (`routes.js`) y las rutas
JSON (`routes.api.js`) comparten el `service.js` y `repository.js`.

### Sesión y perfiles

- `req.session.profileId` — perfil seleccionado.
- `req.session.unlockedProfileId` — perfil desbloqueado (si está protegido).
- `profileContextLoader` inyecta `req.profile`, `req.profileUnlocked` y
  `res.locals.profile` en cada petición.
- Rutas web: si el perfil está protegido y no desbloqueado → redirige a
  `/profiles/:id/unlock`.
- Rutas `/api/*`: si no hay perfil seleccionado → `401`; si está protegido y
  no desbloqueado → `401 { error: 'profile_locked' }`.

## API REST

Todas las rutas bajo `/api/*` devuelven JSON `{ data: ... }` y usan los mismos
services que las vistas.

| Método | Ruta                              | Descripción                                                                                           |
| ------ | --------------------------------- | ----------------------------------------------------------------------------------------------------- |
| GET    | `/api/profiles`                   | lista de perfiles                                                                                     |
| POST   | `/api/profiles`                   | crear perfil                                                                                          |
| POST   | `/api/profiles/:id/select`        | seleccionar perfil activo                                                                             |
| POST   | `/api/profiles/:id/unlock`        | validar clave                                                                                         |
| POST   | `/api/profiles/:id/lock`          | bloquear perfil                                                                                       |
| PATCH  | `/api/profiles/:id`               | renombrar                                                                                             |
| PUT    | `/api/profiles/:id/password`      | cambiar/establecer clave                                                                              |
| DELETE | `/api/profiles/:id/password`      | quitar clave                                                                                          |
| DELETE | `/api/profiles/:id`               | borrar perfil                                                                                         |
| GET    | `/api/bookmarks`                  | lista con filtros `?q,kind,tag,quick,folder_id,page,pageSize` — paginada `{data,page,pageSize,total}` |
| POST   | `/api/bookmarks`                  | crear marcador                                                                                        |
| PATCH  | `/api/bookmarks/:id`              | actualizar marcador                                                                                   |
| DELETE | `/api/bookmarks/:id`              | borrar marcador                                                                                       |
| GET    | `/api/bookmarks/quick`            | accesos rápidos                                                                                       |
| POST   | `/api/bookmarks/:id/toggle-quick` | alternar acceso rápido                                                                                |
| GET    | `/api/bookmarks/folders`          | carpetas por `?parent_id`                                                                             |
| POST   | `/api/bookmarks/folders`          | crear carpeta                                                                                         |
| PATCH  | `/api/bookmarks/folders/:id`      | actualizar carpeta                                                                                    |
| DELETE | `/api/bookmarks/folders/:id`      | borrar carpeta                                                                                        |
| GET    | `/api/bookmarks/tags/suggest`     | sugerencias de tags `?term`                                                                           |
| GET    | `/api/notes?q=`                   | listar notas                                                                                          |
| POST   | `/api/notes`                      | crear nota                                                                                            |
| GET    | `/api/notes/:id`                  | nota por id                                                                                           |
| PATCH  | `/api/notes/:id`                  | editar nota                                                                                           |
| DELETE | `/api/notes/:id`                  | borrar nota                                                                                           |

## Modelo de datos

- `profiles` — nombre único, `password_hash` opcional.
- `folders` — auto-referencia `parent_id`, `description`, `color`, UNIQUE por (profile, parent, name).
- `bookmarks` — `title`, `url`, `description`, `is_quick`, `favicon`, `folder_id`.
- `tags` — nombre único, N:M con bookmarks y carpetas.
- `notes` — `title`, `body` (lista plana por perfil, **sin** relación a marcadores).

## Interfaz

- CSS propio (estilos tipo Tailwind, **sin** Tailwind), tema **oscuro neón**,
  sin bordes para separar elementos — se distinguen por tonos de fondo.
- Navbar superior con la marca, items `Home` · `Marcadores` · `Notas` y a la
  derecha selector de perfil + configuración. Si el perfil activo está
  protegido y desbloqueado, aparece un botón **«Bloquear»** que cierra la sesión
  del perfil y redirige a la pantalla de desbloqueo (muestra un aviso
  «Sesión bloqueada»).
- **Migas de pan** presentes en todas las páginas excepto en Home. En
  Marcadores muestran la cadena completa de ancestros de la carpeta actual
  (`Marcadores › Carpeta1 › Subcarpeta2`).
- La vista **Marcadores** incluye una **navbar secundaria** con:
  - Buscador por título, URL, tags o descripción, con filtro de tipo
    (`all` / `bookmarks` / `folders`). En modo `all` se muestran dos secciones:
    Carpetas + Marcadores.
  - Botones **+ Carpeta** y **+ Marcador** que abren **modales** (como las
    notas) que consumen la API REST; al guardar recargan conservando los query
    params actuales.
  - Todos los filtros y la paginación viven en la **query string**
    (`?q,kind,folder_id,tag,quick,page,pageSize`); cambiar filtros resetea a
    `page=1`. Tamaños 20 / 50 / 100 (defecto 20).
- La lista de marcadores se renderiza en **tabla**: Título · URL acortada con
  `…` · Dominio · Tags · Quick (★) · Acciones (Editar/Borrar). Paginable.
- La vista **Notas** lista tarjetas; la edición se hace en un **modal** que
  consume la API REST por `fetch`.

## Seguridad

- Las claves de perfil se guardan con **bcrypt** (10 rondas). `password_hash`
  nunca se devuelve por la API (se omite explícitamente en `safe()`).
- Sesión en cookie `HttpOnly` + `SameSite=Lax`; `Secure` activo en producción.
- `helmet` refuerza cabeceras y CSP (script/style inline permitidos para EJS).
- **No** es una aplicación de acceso público: está pensada para ejecución
  local. Exponerla en red sin protección adicional no se recomienda.

## Licencia

ISC © jar292dev

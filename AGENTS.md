# AGENTS.md — guía para agentes IA sobre este repo

## Proyecto

`mis-marcadores`: gestor de marcadores web local (Node + Express 5 + SQLite).
ESM (`"type": "module"`). **Sin TypeScript**.

## Comandos clave

```bash
npm install                 # instalar deps (better-sqlite3 requiere build)
npm run dev                 # servidor con recarga (nodemon) en :3000
npm start                   # servidor de producción
npm run migrate             # aplicar migraciones SQL pendientes en db/migrations
npm run seed                 # seed: crea perfil "Personal" (clave: admin)
npm run lint                 # ESLint (flat config)
npm run lint:fix             # ESLint auto-fix
npm run format               # Prettier formatea todo
npm run format:check        # Prettier check
```

## Antes de finalizar una tarea

1. `npm run lint` — debe pasar sin errores.
2. `npm run format:check` — si cambia el formato, aplicar `npm run format`.
3. Si se toca el schema o una feature: arrancar el server y verificar el
   endpoint afectado (`curl http://localhost:3000/api/...`).
4. Nunca commitear `db/*.sqlite*`, `.env` ni `node_modules/`.

## Paginación y filtros (URL-driven)

- **Solo se pagina la lista de marcadores** (las carpetas se listan completas).
- Tamaño por defecto `DEFAULTS.PAGE_SIZE = 20`; opciones `[20, 50, 100]`.
- Todos los filtros y la paginación viven en la **query string**:
  `?q,kind,folder_id,tag,quick,page,pageSize`. Cambiar filtros debe resetear a
  `page=1` (el partial `pagination.ejs` y `bookmarks-toolbar.ejs` ya lo hacen
  con un `<input type="hidden" name="page" value="1" />`).
- `parsePagination(query)` → `{ page, pageSize, offset, limit }`.
- `buildPaginationMeta({ page, pageSize, total })` → añade `totalPages,
hasPrev, hasNext, from, to`. Úsalo antes de renderizar.
- **API REST paginada**: los controllers de API devuelven
  `{ data: items, page, pageSize, total }` (no el array suelto).
- `service.listBookmarks` devuelve
  `{ items, total, page, pageSize, totalPages }`; no devuelve array plano.

## Estructura y convenciones

- **Capas por feature**: `routes.js` (HTML) y `routes.api.js` (JSON) →
  `controller.js` / `controller.api.js` → `service.js` → `repository.js`, con
  `schema.js` (zod) para validación. NO devuelvas SQL desde el controller.
- **DB**: usa `getDb()` desde `src/core/db/index.js`. **Nunca** instancies
  `better-sqlite3` directamente en features. Reutiliza prepared statements
  dentro de repositorios cuando sea relevante.
- **Migraciones**: nuevos archivos `.sql` en `db/migrations/`, numerados
  (`NNNN_nombre.sql`). El migrador registra cada uno en `schema_migrations`.
  No modificar migraciones ya aplicadas — crear una nueva.
- **Sesión/perfiles**: el middleware `profileContextLoader` inyecta
  `req.profile`, `req.profileUnlocked`, `res.locals.profile` y
  `res.locals.profileUnlocked` (necesario para el botón de bloqueo en navbar).
  Usa los guards `requireUnlockedProfileWeb` / `requireSelectedProfileApi` /
  `requireUnlockedProfileApi` en routers nuevos.
- **Errores**: lanza `AppError` (`AppError.notFound('...')`, `.conflict`,
  `.badRequest`, `.unauthorized`). El handler central convierte `ZodError` a
  422 y `AppError` a su statusCode. **No** enviar `res.status(...).json(...)`
  manualmente desde un controller — lanza `AppError`.
- **Async**: envuelve handlers con `asyncHandler(...)` para capturar rechazos.
- **Claves**: `profilesService.safe(profile)` elimina `password_hash` antes
  de Devolver. NUNCA devuelvas `password_hash`.
- **Vistas**: EJS en `src/views/`. Usar `include('../partials/header')` y
  `include('../partials/footer')` para mantener el layout; el header incluye a
  su vez `partials/breadcrumb.ejs` (muestra las migas si el controller pasa
  `breadcrumbs`, excepto en Home). Para scripts cliente propios, definir
  `<% pageScripts = ['/js/algo.js'] %>` antes del footer.
- **Helpers EJS**: `truncate(str, n)` y `domainOf(url)` se definen inline al
  inicio de las vistas que los necesitan (`bookmarks.ejs`,
  `bookmark-search.ejs`) — los `<% %>` de un partial no comparten scope.
- **Modales bookmarks/folders**: siguen el patrón de `notes.js` (`public/js/`
  `bookmarks.js`); abren con `data-open-folder-modal`/`data-open-bookmark-modal`
  y usan la API REST. Al guardar, recargan la URL conservando todos los query
  params.
- **Navbar secundaria de Marcadores**: `partials/bookmarks-toolbar.ejs` con
  buscador (`q` + `kind` `all|bookmarks|folders`) y botones de creación de
  modal. Al cambiar filtros, resetea `page=1`.
- **Tabla de marcadores**: `pages/bookmarks.ejs` y `bookmark-search.ejs`
  renderizan `<table class="bookmarks-table">` con columnas Título · URL ·
  Dominio · Tags · Quick · Acciones. Paginación vía `partials/pagination.ejs`
  (recibe `pagination` + `filters`).
- **Estilos**: CSS propio en `public/css/styles.css` con variables del tema
  neón. **No** añadir Tailwind ni frameworks CSS. Sin bordes para separar
  elementos — usar tonos de fondo (`--bg-elev-1/2/3`).
- **JS cliente**: en `public/js/`. `window.api(method, url, body)` envuelve
  `fetch` con JSON y credenciales. `window.buildQuery(overrides)` construye una
  URL conservando los query params actuales (útil para paginación/filtros desde
  JS). Cerrar modales con `Esc` ya está cubierto en `app.js`.

## Reglas de estilo de código

- ESM (`import/export`), no CommonJS.
- Punto y coma, comillas simples, trailing comma `all`, width 100 (Prettier).
- `prefer-const`, `no-var`. `no-unused-vars` sensible a `_`.
- Sin comentarios explicativos en código salvo por una razón fuerte.

## Notas de seguridad

- App **local**: el modelo de amenazas asume el usuario sentado delante.
  No obstante, usar bcrypt para claves de perfil y `helmet`/cookies HttpOnly.
- No loguear datos sensibles. No exponer `.env`, DB SQLite ni `node_modules`.

## Puntos a recordar

- Las **notas** son lista plana por perfil — sin relación a marcadores.
- Tanto `bookmarks` como `folders` tienen `description`.
- API `/api/*` y vistas HTML coexisten; los services son compartidos.
- `description` en folders/bookmarks es `NULL` por defecto (opcional).
- `is_quick` es un booleano numérico (`INTEGER 0/1`) en SQLite.

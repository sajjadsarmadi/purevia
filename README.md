# Purevia

Purevia is a Persian RTL commerce foundation. This repository contains the stage 1.1 foundation and the stage 1.2 catalog/inventory core: a Next.js web app, an independent Fastify API, and a local SQLite database accessed only from the backend.

## Stack

- pnpm workspace
- Next.js App Router + TypeScript
- Fastify + TypeScript
- SQLite (`node:sqlite`) + Drizzle schema contract
- Vitest for API tests

## Reproducible local setup

Requirements are intentionally pinned to Node.js 24 and pnpm 11. The repository declares the supported range and pins pnpm through `packageManager`.

```bash
node --version       # v24.x
corepack enable
corepack prepare pnpm@11.25.0 --activate
pnpm --version       # 11.x
pnpm install --frozen-lockfile
pnpm setup:local
```

`setup:local` builds the API, applies the idempotent SQLite migration, and inserts the synthetic seed only when it is missing. It is safe to run repeatedly.

Run the two services in separate terminals:

```bash
pnpm dev:api
pnpm dev:web
```

Open <http://localhost:3000>. The web app reads the demo item through the API. Use the update form to change the record, then reload to verify the value came from SQLite.

## Verify

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```

Category-specific API checks are also available:

```bash
pnpm --filter @purevia/api test:api
pnpm --filter @purevia/api test:database
pnpm --filter @purevia/api test:security
pnpm --filter @purevia/api test:regression
```

For a clean verification run, use `pnpm install --frozen-lockfile` first. The lockfile has optional peer auto-installation disabled because this project uses Node 24's built-in `node:sqlite`; an unused native `better-sqlite3` package is not installed.

## Stage 1.3 design-system verification

The design system is code-first and reusable. The central tokens and primitives live in `apps/web/src/app/globals.css` and `apps/web/src/components/ui.tsx`; the interactive gallery is `/design-system` and is marked `noindex`. The local Vazirmatn v33.003 variable font, README and SIL OFL license are under `apps/web/public/fonts/`.

```bash
pnpm test:browser
pnpm test:browser:design-system
```

The second command requires a real Chromium installation and verifies RTL, local font loading, root overflow, axe-core, keyboard Tabs/Dialog/Drawer/Toast/Pagination/Table behavior, focus restoration and reduced motion. CI installs Chromium and uploads machine-readable JSON, screenshots and logs under the quality-gate artifact. Do not treat source inspection or a CSS-only check as a browser PASS.

To move the primitives to another React/Next.js project, copy `apps/web/src/components/ui.tsx`, the token and component sections of `apps/web/src/app/globals.css`, and the local font files/license. Preserve the required React runtime, import the primitives, set `dir="rtl"` (or adapt logical spacing for LTR), replace Purevia-specific colors through the semantic aliases, and keep the components independent from the API/database. Use the gallery as the behavioral reference.

The API is available at <http://localhost:4000>.

- `GET /health`
- `GET /api/v1/demo`
- `PATCH /api/v1/demo/:id` with `{ "name": "..." }`
- `GET /api/v1/products`, `/brands`, `/categories` for the public catalog
- `GET /api/v1/products/:slug` for product detail
- `POST/PATCH /api/v1/admin/products` for authorized product management
- `POST /api/v1/admin/inventory/batches` and `/inventory/movements` for series inventory
- `POST/DELETE /api/v1/admin/media` for local image storage

The health response intentionally does not expose database details or secrets. API access to SQLite is confined to `apps/api`.

## Stage boundary

This stage uses only synthetic demo data. It does not implement real authentication, OTP, payments, inventory operations, health data, or public staff routes. It does not publish or change DNS/hosting.

## Drizzle and SQL boundary

The source of truth for the demo table's names and nullability is `apps/api/src/db/schema.ts` (Drizzle schema). The committed SQL migration in `apps/api/src/db/migrations.sql` mirrors that table and is checked by an API test using `PRAGMA table_info`. The runtime repository uses Node 24's built-in `node:sqlite` prepared statements instead of a Drizzle driver because the built-in driver avoids a native dependency in this local stage. This is deliberate, not an accidental mix: add or rename a column in both files and keep the schema-alignment test green. The browser never opens SQLite; only the Fastify process owns the database connection.

## Local troubleshooting

- If port 4000 or 3000 is occupied, set `API_PORT` or pass `PORT` to the corresponding service.
- If the demo database needs to be reset, stop the API and remove `apps/api/data/purevia.sqlite*`, then run `pnpm setup:local` again.
- `pnpm --filter @purevia/api start` is a production start command and expects `pnpm build` to have run first.
- The cloud verification sandbox can deny Node's network-interface probe (`uv_interface_addresses`), which prevents `next start` from listening there. That is an environment limitation, not an application build failure; browser verification should be run on a normal local machine.

## Stage 1.2 local admin

Copy `.env.example` to `.env` and set a long, random local `ADMIN_TOKEN` (do not commit `.env`). The API stores only a SHA-256 hash of that token and checks permissions in the backend. Send it as `x-purevia-token` for admin API calls. Running `pnpm db:seed` with a new token rotates the local token hash and invalidates the previous one. The token is development-only, is never placed in a URL, and must not be logged or shared. The seeded local role is `super_admin`; the permission table separates catalog, inventory, cost, and media access for later role assignment.

Stage 1.2 uses synthetic catalog content only. The seeded Forever brand, category and sample product are unpublished so they cannot be indexed or presented as real goods; no real product claims, images, prices, or health claims are present. Test fixtures may create published records inside isolated test databases.

## Browser checks

The repository includes the browser acceptance plan and a repeatable smoke-test entry point under `tests/browser/`. A real Chromium installation and a Playwright-compatible runner are prerequisites. If the current execution environment has no browser binary or cannot route to the service, the report must say `BLOCKED`; curl, source inspection and CSS inspection are not browser PASS substitutes.

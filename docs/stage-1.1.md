# Purevia stage 1.1 delivery notes

## Approved decisions

- Purevia is a dedicated Persian RTL web app.
- The first slice uses a pnpm workspace with `apps/web` and `apps/api`.
- The frontend is Next.js App Router and the API is an independent Fastify service.
- Local persistence is SQLite with a Drizzle schema contract and a Node 24 runtime repository.
- Only synthetic demo data is used.

## Contracts

### Health

`GET /health`

```json
{ "status": "ok", "service": "purevia-api", "version": "0.1.0" }
```

The response contains no connection strings, filesystem paths, or database status.

### Demo read

`GET /api/v1/demo`

```json
{
  "data": {
    "id": 1,
    "name": "Purevia demo item",
    "description": "Synthetic data for stage 1.1"
  }
}
```

### Demo update

`PATCH /api/v1/demo/:id`

Request:

```json
{ "name": "Updated demo item" }
```

Validation errors return HTTP 400 with a stable `{ "error": { "code", "message" } }` envelope. Missing records return HTTP 404. Unexpected errors return HTTP 500 without an internal stack trace.

## Data ownership boundary

SQLite is opened only by the API process. The browser never receives a database path or credentials. The demo record is synthetic and is not a product, customer, health, payment, or staff record. Authentication and role ownership remain out of scope for stage 1.1.

## Open-source note

No third-party UI kit was added. The small RTL UI uses native HTML/CSS and React. The runtime dependencies are listed in the workspace lockfile and package manifests.

## Reproducible verification record

Run from the repository root with Node 24 and pnpm 11:

```bash
pnpm install --frozen-lockfile
pnpm setup:local
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```

The API chain to verify manually is:

```bash
curl -sS http://localhost:4000/health
curl -sS http://localhost:4000/api/v1/demo
curl -sS -X PATCH http://localhost:4000/api/v1/demo/1 \
  -H 'content-type: application/json' \
  --data '{"name":"Reviewed demo item"}'
curl -sS http://localhost:4000/api/v1/demo
```

Expected negative cases are HTTP 400 with `INVALID_REQUEST` for an invalid name and HTTP 404 with `DEMO_NOT_FOUND` for an unknown record. The API error handler does not return stack traces.

## Data-access decision

Drizzle remains the typed schema contract. Runtime reads and writes deliberately use prepared statements from Node 24 `node:sqlite`, while `migrations.sql` is the repeatable migration artifact. The test suite compares `PRAGMA table_info(demo_items)` with the exported Drizzle column list, so direct SQL cannot silently drift from the schema contract. No native SQLite driver is installed; `.npmrc` disables optional peer auto-installation and the lockfile therefore remains free of the unused `better-sqlite3` package.

## Verification limitations

The source, responsive RTL CSS, focus-visible states, and keyboard-friendly native controls are reviewable in the repository and the production build succeeds. In the cloud sandbox, starting Next.js can fail before listening with `uv_interface_addresses returned Unknown system error 1`; this prevents an honest live browser check at mobile and desktop widths. The API and production build are still executable and testable independently.

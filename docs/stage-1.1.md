# Purevia stage 1.1 delivery notes

## Approved decisions

- Purevia is a dedicated Persian RTL web app.
- The first slice uses a pnpm workspace with `apps/web` and `apps/api`.
- The frontend is Next.js App Router and the API is an independent Fastify service.
- Local persistence is SQLite through Drizzle ORM.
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

# Purevia

Purevia is a Persian RTL commerce foundation. This repository contains the stage 1.1 technical slice: a Next.js web app, an independent Fastify API, and a local SQLite database accessed only from the backend.

## Stack

- pnpm workspace
- Next.js App Router + TypeScript
- Fastify + TypeScript
- SQLite (`node:sqlite`) + Drizzle ORM
- Vitest for API tests

## Run locally

Requirements: Node.js 24+, pnpm 11+.

```bash
pnpm install --frozen-lockfile
pnpm db:migrate
pnpm db:seed
```

In two terminals:

```bash
pnpm --filter @purevia/api dev
pnpm --filter @purevia/web dev
```

Open <http://localhost:3000>. The web app reads the demo item through the API. Use the update form to change the record, then reload to verify the value came from SQLite.

## Verify

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```

The API is available at <http://localhost:4000>.

- `GET /health`
- `GET /api/v1/demo`
- `PATCH /api/v1/demo/:id` with `{ "name": "..." }`

The health response intentionally does not expose database details or secrets. API access to SQLite is confined to `apps/api`.

## Stage boundary

This stage uses only synthetic demo data. It does not implement real authentication, OTP, payments, inventory operations, health data, or public staff routes. It does not publish or change DNS/hosting.

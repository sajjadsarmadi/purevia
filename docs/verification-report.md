# Purevia stage 1.1 verification report

This report records the commands run against the existing source tree. No rebuild or replacement of the project structure was performed.

## Environment

- Node.js: 24.x
- pnpm: 11.25.0
- Workspace: `apps/api` and `apps/web`
- Database: local SQLite file owned by the API process

## Reproducible commands

```bash
pnpm install --frozen-lockfile
pnpm setup:local
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```

`pnpm setup:local` was run twice. Both migrations completed; the first seed inserted one record and the second seed reported that the record already existed. This verifies repeatability and avoids duplicate seed data.

## Actual results

- Clean frozen install: passed. The lockfile contains 497 entries and does not install the unused native `better-sqlite3` optional peer.
- TypeScript checks: passed for API and web.
- ESLint: passed for API and web with zero warnings enforced by the scripts.
- API tests: 4 passed, including the Drizzle-schema-to-SQL migration alignment check.
- Production build: passed for API and web. Next.js emitted only its existing ESLint-plugin advisory.
- API runtime: passed with `pnpm --filter @purevia/api start` after build.
- API chain: `/health`, demo read, PATCH update, and read-after-update all returned the expected responses.
- Error behavior: invalid name returned HTTP 400 `INVALID_REQUEST`; unknown record returned HTTP 404 `DEMO_NOT_FOUND`; no stack trace was exposed.

## Data-access consistency

`apps/api/src/db/schema.ts` is the Drizzle typed contract. `apps/api/src/db/migrations.sql` is the committed migration artifact. The API repository intentionally uses prepared statements from Node 24 `node:sqlite` so this stage does not require a native SQLite driver. The test compares SQLite `PRAGMA table_info` output with the exported Drizzle column list. The boundary and its maintenance rule are documented in the README and stage notes.

## Mobile and desktop review

The source includes a responsive breakpoint at 700px, a single-column mobile form layout, native keyboard controls, and `:focus-visible` outlines. The production build passed. A live cloud-browser capture could not be completed: the sandbox's Next.js process is affected by `uv_interface_addresses`, and the isolated browser could not connect to the local service (`ERR_CONNECTION_REFUSED`). This is recorded as an environment limitation rather than claimed as a successful visual check. On a normal local machine, run both services and inspect the same page at a desktop width and a width below 700px.

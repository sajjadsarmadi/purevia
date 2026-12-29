# Purevia Quality Gate 01 — Database Integrity Report

## Boundary

SQLite is owned by Fastify. Runtime queries use Node 24 `node:sqlite` prepared statements. `apps/api/src/db/schema.ts` remains the Drizzle schema contract; `apps/api/src/db/migrations.sql` is the executable migration. This deliberate boundary is documented in README and tested through SQLite PRAGMAs and behavior checks.

## Schema checks executed

Command: `pnpm --filter @purevia/api test:database` (also included in `pnpm test`).

PASS checks:

- Fresh migration creates all stage 1.1/1.2 tables.
- Re-running migration is idempotent.
- Re-running seed creates exactly one synthetic brand, category and product, plus one local admin token and the expected three roles/six permissions.
- `PRAGMA table_info` checks required columns for users, roles, permissions, media, brands, categories, products, inventory batches and movements.
- `PRAGMA foreign_key_check` returns zero rows on seeded data.
- Products, batches, movements and media enforce primary/foreign keys, unique slugs/SKUs/batch numbers, NOT NULL fields and CHECK constraints.
- Monetary values are integer minor units with non-negative checks. No Float calculation is used in repository writes.
- Deleting a media row referenced by `product_media` is restricted; deleting a product cascades its media link; deleting a referenced batch is restricted.

Evidence: `apps/api/test/database.test.ts`, `docs/evidence/quality-gate/setup.log`, `docs/evidence/quality-gate/setup-counts.txt`, `docs/evidence/quality-gate/test.log`.

## Inventory transaction checks

PASS checks:

- Batch creation and its initial movement are in one `BEGIN IMMEDIATE` transaction.
- Inventory movement and movement history insert are atomic, with rollback on failure.
- A movement that would make quantity negative returns 409 and leaves the quantity unchanged.
- Zero-delta movements are rejected by both Zod and the SQLite CHECK.
- Closed/expired batches cannot receive movement through the API.
- Active batch stock status is refreshed inside the same transaction.
- Batch purchase and sale prices are stored independently per batch.
- Inventory manager responses redact purchase cost without `cost.read`; super admin can read it.
- Restart persistence was verified by creating a product, stopping the API, starting it again and reading the same row through the admin API and SQLite.

## Migration with existing data

The migration uses `CREATE TABLE IF NOT EXISTS` and `CREATE INDEX IF NOT EXISTS`, so re-running it against the seeded database completed without data loss. No destructive migration was introduced in this gate. A future schema change still requires a versioned migration plan rather than silently changing existing columns.

## Known limitation

Expiry is stored and status-aware, but there is no scheduler that automatically changes an active row to `expired` at wall-clock time. An explicit `expired`/`closed` status is excluded from active stock and movement is rejected. Automatic expiry policy is outside this quality gate and should be decided before operational inventory use.

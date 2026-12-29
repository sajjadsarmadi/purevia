# Quality Gate 02 — Security and Regression

The existing 17 automated tests remain in place and are split into API, database, security and regression commands. They cover RBAC, token rotation, cost redaction, real PNG/fake media, path traversal, inventory transactions, database failures, migration/seed idempotency and unpublished product 404 behavior.

Local result before push: `pnpm test` = 17 PASS, 0 FAIL.

GitHub-hosted result: pending first workflow run.

# Purevia Quality Gate 01 — Regression Test Report

Environment: Node `v24.24.0`, pnpm `11.25.0`, pnpm lockfile install, Linux cloud workspace. Test database is in-memory unless a path is explicitly shown.

| Test ID | Requirement | Command | Expected | Actual | Status | Evidence |
|---|---|---|---|---|---|---|
| REG-01 | Clean install | `pnpm install --frozen-lockfile` | lockfile install succeeds | completed with pnpm 11.25.0 | PASS | `docs/evidence/quality-gate/install.log` |
| REG-02 | Migration + idempotent seed | `DATABASE_URL=./data/qg.sqlite ADMIN_TOKEN=... pnpm setup:local` twice | no duplicate rows | 1 brand, 1 category, 1 product, 1 token, 3 roles, 6 permissions; FK check empty | PASS | `setup.log`, `setup-counts.txt` |
| REG-03 | TypeScript | `pnpm typecheck` | no errors | API and web completed | PASS | `typecheck.log` |
| REG-04 | ESLint | `pnpm lint` | no lint errors | completed with zero warnings-as-errors | PASS | `lint.log` |
| REG-05 | Automated API/database/security/regression | `pnpm test` | all tests pass | 4 files, 17 tests passed, 0 failed | PASS | `test.log` |
| REG-06 | Production build | `pnpm build` | API and web build | API compiled; Next generated 9 routes | PASS | `build.log` |
| REG-07 | Health and public API | live curl against API | 200 health, safe public response | observed 200 health and empty public list because synthetic seed is unpublished | PASS | `live-http.log` |
| REG-08 | Auth and validation | live curl/API tests | 401/400/403 as appropriate | observed 401 unauth and 400 invalid product; RBAC tests cover 403 | PASS | `live-http.log`, `test.log` |
| REG-09 | API outage/recovery | stop API, curl, restart, read admin + SQLite | refusal while stopped, data after restart | connection refused after stop; same row returned after restart and directly from SQLite | PASS | `outage3.log`, `restart3-after.json`, `restart3-sqlite.json` |
| REG-10 | Database failure safety | `pnpm test` DB-close case | controlled 500, no internals | 500 `INTERNAL_ERROR` envelope | PASS | `test.log` |
| REG-11 | Browser E2E and viewport matrix | `pnpm test:browser` + CUA | real browser, screenshots, refresh persistence | no usable Playwright/Chromium or localhost route | BLOCKED | `browser-test-report.md`, `browser-run.log`, `playwright-install.log` |

No regression test was deleted to make this gate pass. The only acceptance blocker is the environment-dependent live browser run.

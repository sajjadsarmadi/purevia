# Purevia Quality Gate 01 — Audit (baseline)

- **Audit baseline:** commit `9d4e8ac` (before Quality Gate changes)
- **Audit date:** 2026-12-29
- **Environment:** Node `v24.24.0`, pnpm `11.25.0`, Linux cloud workspace `/workspace/scratch/31b24e2fee63/purevia`
- **Scope:** stages 1.1 and 1.2 only. Stage 1.3 is explicitly out of scope.

This document records findings from a source and executable audit before corrective changes. A finding is marked as a confirmed defect only where the source plus a reproducible check supports it. Environment limitations are not treated as application defects.

## Baseline inventory

- Workspace: pnpm monorepo with `apps/web` (Next.js App Router) and `apps/api` (Fastify + `node:sqlite`).
- Database: idempotent SQL migration in `apps/api/src/db/migrations.sql`; Drizzle table contracts in `apps/api/src/db/schema.ts`; runtime access uses prepared `node:sqlite` statements.
- Auth: local API token in `x-purevia-token`, SHA-256 hash stored in `api_tokens`, backend permission checks in `src/auth.ts`.
- Existing automated tests: `apps/api/test/app.test.ts` (Vitest).
- Existing browser evidence: no committed runnable Playwright project or screenshots; prior report records the cloud browser and Chromium limitations.

## Findings

### QG-AUD-001 — Client-declared MIME was accepted without content validation

- **Path/function:** `apps/api/src/routes/media.ts`, POST `/api/v1/admin/media`
- **Severity:** High
- **Evidence/reproduction:** the baseline test submits `mimeType: image/png` with Base64 for the ASCII string `test-image-bytes`; the endpoint returned `201` and served it as `image/png`. `Buffer.from(..., "base64")` also accepts malformed Base64 without throwing.
- **Impact:** a user with media permission could store arbitrary bytes under an image MIME. This can break consumers and weakens the active-content/file-validation boundary.
- **Correction:** validate canonical Base64 and magic bytes for PNG, JPEG, WebP and GIF; reject MIME/signature mismatches; keep random UUID storage keys and resolve paths under the configured media root.
- **Required proof:** real PNG/JPEG/WebP fixtures pass; fake MIME, malformed/corrupt bytes, oversized data and traversal attempts fail; stored bytes can be fetched back.

### QG-AUD-002 — Local admin token rotation was not implemented

- **Path/function:** `apps/api/src/db/client.ts`, `ensureLocalAdmin`
- **Severity:** Medium
- **Evidence/reproduction:** `INSERT OR IGNORE` on the fixed token row means running seed with a new `ADMIN_TOKEN` leaves the old hash active. There is no revoke/rotate operation.
- **Impact:** changing the development token does not revoke the previous token, which is surprising and unsafe if the old token was exposed.
- **Correction:** upsert the fixed local token row with the current hash and active state on each explicit local seed; document this as local-only auth and never log the raw token.
- **Required proof:** seed with token A, verify A; seed with token B, verify A is 401 and B is accepted; no raw token appears in logs or Git.

### QG-AUD-003 — Management page metadata was checked and already protected

- **Path/function:** `apps/web/src/app/admin/page.tsx`, route metadata
- **Severity:** Not a defect (verified control)
- **Evidence/reproduction:** `apps/web/src/app/admin/page.tsx` already exports `robots: { index: false, follow: false }`; backend routes still require permissions.
- **Impact:** no change required. This control must remain in regression checks.
- **Correction:** none.
- **Required proof:** retain the source/build check and unauthenticated API 401 test.

### QG-AUD-004 — Sitemap did not include catalog URLs (fixed)

- **Path/function:** `apps/web/src/app/sitemap.ts`
- **Severity:** Low
- **Evidence/reproduction:** baseline source returned only `/` and `/compare`, despite public product, brand and category routes.
- **Impact:** discoverability is incomplete. It does not expose private information.
- **Correction:** sitemap now adds published product, brand and category routes when the API is reachable and safely falls back to the deterministic base routes when it is offline.
- **Required proof:** sitemap output includes public catalog URLs in an environment with API access and never includes `/admin`.

### QG-AUD-005 — Browser evidence remained environment-blocked

- **Path/function:** execution environment, not application code
- **Severity:** High acceptance blocker (not a code defect)
- **Evidence/reproduction required:** attempt cloud CUA against the running web service; attempt shell HTTP; attempt Playwright with the installed browser path; preserve exact errors in `docs/evidence/`.
- **Impact:** without a real browser, mobile/desktop E2E and screenshots cannot be marked PASS.
- **Correction/mitigation:** use a reproducible same-environment browser script if a real Chromium binary exists; otherwise deliver the script and report `BLOCKED`, never substitute source review or curl for browser PASS.
- **Required proof:** actual browser run and screenshots, or exact blocked logs plus runnable script.

### QG-AUD-006 — Test taxonomy and independent evidence bundle were incomplete

- **Path/function:** repository test/report structure
- **Severity:** Medium
- **Evidence/reproduction:** only one Vitest file existed and no committed browser test configuration/evidence bundle was present. Existing reports mixed source review and execution results.
- **Impact:** independent reviewers cannot run category-specific checks or map each result to a stable evidence path.
- **Correction:** add repeatable scripts/configuration for database, API/security, regression and browser attempts; add evidence logs and a field-complete final report.
- **Required proof:** each report row includes Test ID, command, environment, expected, actual, status and evidence path.

## Non-findings confirmed during baseline review

- SQL statements use prepared parameters for user-controlled values; no dynamic identifier is built from request input in the reviewed paths.
- Admin authorization is checked in Fastify pre-handlers, not only in the web UI.
- Public product details reject unpublished products with 404.
- Inventory writes use `BEGIN IMMEDIATE`, rollback and a non-negative check.
- No secrets or `node_modules` belong in the source archive; final packaging must re-check this.

## Audit follow-up

QG-AUD-001, QG-AUD-002, QG-AUD-004 and QG-AUD-006 were corrected and rechecked. QG-AUD-005 was blocked during the original local-cloud attempt: localhost was refused, shared workspace addresses were browser-policy blocked, and the Chromium target was missing. That baseline limitation is retained as historical evidence, not reported as the final result. The subsequent GitHub-hosted run `52554454150` installed real Playwright Chromium and executed the browser suite successfully across all five viewports, resolving the acceptance blocker with independently stored evidence. The final gate separates source inspection, executable behavior and independently stored evidence.

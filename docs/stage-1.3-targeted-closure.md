# Purevia Stage 1.3 Targeted Final Closure

## Scope

This report addresses the independent review findings against base SHA `cdcc9947fbb2c945c96d59c39ed22c4db6aae0a7`:
Tabs group isolation and keyboard behavior, Dialog/Drawer focus trapping, Toast semantics, Pagination input normalization, Price/ExpiryDate edge cases, reduced-motion assertions, and fresh evidence separation.

No Stage 1.4 work, deployment, DNS, customer authentication, payments, or architecture rewrite was performed.

## Source changes

- `apps/web/src/components/ui.tsx`
  - Filters hidden, disabled, aria-hidden and non-rendered elements from modal focus traps.
  - Keeps Tab/Shift+Tab inside Dialog/Drawer, handles Escape, restores the trigger focus, and restores body scroll.
  - Makes Toast errors `role=alert`/assertive while informational states remain `role=status`/polite.
  - Normalizes zero, negative, fractional, non-finite and out-of-range Pagination inputs.
  - Makes ExpiryDate compare exact milliseconds instead of `Math.ceil`, including invalid reference dates.
  - Adds test IDs to Price and Tabs gallery surfaces.
- `apps/web/src/app/design-system/page.tsx`
  - Adds independent tab groups, invalid-default and empty-tab states, Toast error state, and deterministic Price/ExpiryDate edge examples.
- `tests/browser/design-system.mjs`
  - Scopes active-tab assertions to each tablist, checks group isolation, Arrow/Home/End, bidirectional ARIA links, modal focus containment, Toast close/roles, Pagination 1→2→3, Price/ExpiryDate edge states, and computed reduced-motion durations.

## Local verification on the modified working tree

Evidence directory: `docs/evidence/targeted-closure-20261231T065817Z/`

| Check | Command | Result | Evidence |
|---|---|---:|---|
| TypeScript | `pnpm typecheck` | PASS | `typecheck.log`, exit code 0 |
| ESLint | `pnpm lint` | PASS | `lint.log`, exit code 0 |
| API/database/security/regression tests | `pnpm test` | PASS, 17 tests / 4 files | `tests.log`, exit code 0 |
| Production web build | `pnpm --filter @purevia/web build` | PASS | `build.log`, exit code 0 |
| Browser test syntax | `node --check tests/browser/design-system.mjs` | PASS | `browser-syntax.log`, exit code 0 |
| Frozen install | `pnpm install --frozen-lockfile --store-dir .pnpm-store` | PASS | previous targeted evidence `targeted-closure-20261231T065704Z/install.log`, exit code 0 |
| Fresh migration + repeated seed | `pnpm db:migrate`, `pnpm db:seed` twice on temporary SQLite | PASS | previous targeted evidence `migrate.log`, `seed1.log`, `seed2.log`, exit code 0 |
| Local Playwright/Chromium | `pnpm exec playwright install chromium` then design-system browser test | BLOCKED | `browser-status.md`, `playwright-install.log`, `browser-local.log`; CDN returned HTTP 403 and no executable was available |

These local checks are not a substitute for the required GitHub-hosted Chromium run.

## CI state

- Previous run `52792713340` on `cdcc9947...` was cancelled after remaining queued.
- Previous successful run `52748439174` is for `00d02b59...` and is not evidence for these targeted changes.
- The final CI result for the new commit must be recorded here only after a run actually starts and completes.

## Acceptance decision

`BLOCKED — NOT READY FOR ACCEPTANCE` until the complete workflow runs on the final SHA, including Chromium, both browser suites, screenshots, axe, keyboard/focus, reduced-motion and overflow assertions. No PASS is claimed from an unexecuted browser test.

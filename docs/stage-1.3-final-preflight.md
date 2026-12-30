# Purevia Stage 1.3 Final Closure — Preflight

## Scope and baseline

- Repository: https://github.com/sajjadsarmadi/purevia
- Requested base commit: `00d02b59c4813bfa25af0b378d200828342d04ea`
- Current checkout at preflight: `00d02b59c4813bfa25af0b378d200828342d04ea`
- Working tree: clean
- Previous successful quality-gate run: `52748439174`, job `quality-gate`
- Runtime: Node `v24.24.0`, pnpm `11.25.0`
- Workspace: `apps/web` Next.js/TypeScript and `apps/api` Fastify/TypeScript; SQLite is owned by the API process.

## Baseline checks

- Existing Stage 1.3 design-system changes are present in `apps/web/src/app/globals.css`, `apps/web/src/components/ui.tsx`, `/design-system`, and browser tests.
- Existing API, database, security, regression, and browser acceptance suites are retained.
- Local typecheck, lint, build and automated tests were previously verified; final closure will re-run them in clean GitHub Actions.
- Roadmap v3 is not present in the checkout or prior acceptance bundle. This is recorded as a limitation, not treated as an approved roadmap match.

## Preflight findings

| ID | Finding | Severity | Files | Closure action |
|---|---|---:|---|---|
| DS-01 | Primitive inventory was incomplete for transfer-quality use and gallery coverage. | High | `components/ui.tsx`, gallery | Complete primitives and interactive examples. |
| DS-02 | Token groups needed explicit typography, sizing, layer, focus and semantic aliases. | High | `globals.css` | Centralize primitive/semantic tokens and consume them in live styles. |
| DS-03 | CSS named Vazirmatn without a locally bundled licensed font. | High | `globals.css`, `public/fonts` | Bundle official Vazirmatn WOFF2, README and SIL OFL license; assert browser load. |
| DS-04 | Root overflow needed behavioral proof at required viewports. | High | `globals.css`, browser tests | Fix intrinsic-width causes and assert root/main overflow. |
| DS-05 | axe results needed hard CI assertions. | High | browser tests | Fail browser jobs on violations in regression and gallery states. |
| DS-06 | Keyboard coverage needed real Tab/Arrow/Enter/Escape interactions. | High | design-system tests | Exercise Tabs, Dialog, Drawer, Toast and Pagination with keyboard. |
| DS-07 | No dedicated Stage 1.3 quality suite existed. | High | workflow/tests | Add `test:browser:design-system` and upload machine-readable evidence. |
| DS-08 | Component state examples and advanced primitives were incomplete. | Medium | UI/gallery | Add loading, empty, error, success, Tabs, Dialog, Drawer, Toast, Pagination, Table and Expiry examples. |
| DS-09 | Reduced motion needed behavioral evidence. | Medium | CSS/tests | Test reduced-motion contexts and ensure interaction remains usable. |
| DS-10 | Acceptance reports/artifacts could drift from the tested SHA. | High | docs/package workflow | Build the final bundle from the exact tested checkout and record SHA/run/artifact values. |
| DS-11 | Repeated hardcoded layout/color values existed outside semantic tokens. | Medium | `globals.css` | Move repeated values into token aliases where safe; leave justified one-off decorative values. |
| DS-12 | Transfer instructions were too brief. | Medium | design-system docs | Document required files, imports, font, RTL/LTR and independent use. |

## Out of scope

No DNS, hosting, deployment, customer authentication, OTP, payments, production identity, or Stage 1.4 work is included. Future business decisions are tracked separately in `docs/product-technical-backlog.md`.

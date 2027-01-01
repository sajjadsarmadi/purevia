# Stage 1.4 CI report

## Tested source

- Baseline inspected: `29a07b2e8c8921540872cd9112d2e643165cc85b`
- Working-tree changes are not represented by the older run `52942935666`.
- A new CI run is required after committing the changes in this closure.

## Local verification

- Node.js `v24.24.0`
- pnpm `11.25.0`
- TypeScript: PASS
- ESLint: PASS
- automated tests: 17 PASS
- production build: PASS
- HTTP smoke (`/health`, `/demo`, confirmed missing product 404): PASS
- Playwright Chromium install: BLOCKED by the executor's CDN HTTP 403
- Browser E2E / axe / screenshots / Lighthouse: NOT RUN because Chromium was unavailable

## Rule

No result from the prior CI run is reused as proof for code changed after that run. The next GitHub Actions run must publish stdout/stderr, exit codes, screenshots and the tested commit SHA together.

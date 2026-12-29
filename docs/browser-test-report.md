# Purevia Quality Gate 01 — Browser Test Report

## Required browser run

The repeatable bundle is `tests/browser/smoke.mjs` and `tests/browser/README.md`. It is designed to open `/demo`, edit the value through the UI, record the network-visible result through the page, refresh, check persistence, collect console errors, detect horizontal overflow and save screenshots at:

- 360×800
- 390×844
- 768×1024
- 1366×900
- 1920×1080

## Attempts and actual results

| Test ID | Command / attempt | Actual | Status | Evidence |
|---|---|---|---|---|
| BROWSER-01 | `pnpm test:browser` | Workspace has no `playwright` package; script exited 2 and wrote a blocker | BLOCKED | `docs/evidence/browser/browser-run.log` |
| BROWSER-02 | `next start` without shim | `uv_interface_addresses returned Unknown system error 1` | BLOCKED (environment) | `docs/evidence/quality-gate/web.log` |
| BROWSER-03 | `next start` with `scripts/next-network-shim.cjs` | Next served `/` and `/demo` with HTTP 200; this is shell HTTP evidence, not browser evidence | PASS for HTTP only | `docs/evidence/quality-gate/web-shim-http.log` |
| BROWSER-04 | CUA cloud tab `http://127.0.0.1:3100/demo` | `ERR_CONNECTION_REFUSED`; isolated browser could not route to the workspace localhost | BLOCKED | CUA attempt and `docs/evidence/quality-gate/live-web.log` |
| BROWSER-05 | Playwright Chromium install | `/usr/bin/chromium` points to missing `/usr/lib/chromium/chromium`; official download returned HTTP 403 / socket hang up | BLOCKED | `docs/evidence/quality-gate/playwright-install.log` |
| BROWSER-06 | Mobile/desktop screenshots and keyboard/axe checks | No real browser session was available, so no screenshot or accessibility PASS is claimed | BLOCKED | `docs/evidence/browser/` contains only the blocker log |
| BROWSER-07 | Retry after reattaching the cloud environment | `http://localhost:3000` was refused; workspace addresses `172.26.55.149` and `172.31.4.206` were blocked by the browser client; direct Playwright launch again failed because the Chromium target is missing | BLOCKED | `docs/evidence/quality-gate/playwright-local-attempt.log` |

## What is verified without a browser

- Web production output responds with HTTP 200 under the documented libuv shim.
- Server-rendered HTML has `lang="fa"`, `dir="rtl"` and the `/demo` route has `noindex` metadata.
- Source CSS contains responsive breakpoints and visible `:focus-visible` styles.
- API and database persistence, outage/recovery and safe error envelopes are covered by executable tests and logs.

These are not substitutes for the blocked browser criteria. A normal local machine or a connected environment with a real Chromium and access to the running services must run `pnpm test:browser` before visual acceptance.

## Additional screenshot retry (2026-12-29)

After reattaching the cloud workspace, API and Next were started again with the documented shim. The CUA browser still returned `net::ERR_CONNECTION_REFUSED` for `http://localhost:3000/demo`; no page state or screenshot was available. Evidence: `docs/evidence/quality-gate/screenshot-retry-20261229.log`. The screenshot criterion remains BLOCKED.

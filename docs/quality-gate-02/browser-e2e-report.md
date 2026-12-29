# Quality Gate 02 — Browser E2E Report

The browser suite is `tests/browser/smoke.mjs`. It uses Playwright 1.52.0 and axe-core Playwright 4.10.2. It covers `/`, `/demo`, `/admin`, product creation through the admin UI when `PUREVIA_ADMIN_TOKEN` is present, product detail, real PNG selection, five viewports, RTL/overflow checks, console/network failures, refresh persistence, screenshots and axe checks.

| Run | Environment | Status | Evidence |
|---|---|---|---|
| Local cloud workspace | Chromium binary unavailable and browser isolation previously blocked localhost | BLOCKED | prior Quality Gate 01 reports |
| GitHub-hosted runner | pending first workflow run | NOT RUN | workflow artifact will be linked after execution |

No screenshot is marked PASS until it is produced by a real Playwright Chromium run.

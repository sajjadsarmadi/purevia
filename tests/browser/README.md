# Browser acceptance bundle

Run from the repository root after starting both services:

```bash
pnpm dev:api
pnpm dev:web
pnpm test:browser
```

The script uses a real Playwright Chromium browser when the `playwright` package and browser binary are available. It exercises `/demo` at 360×800, 390×844, 768×1024, 1366×900 and 1920×1080, edits the value through the UI, refreshes, checks persistence, records console errors and writes screenshots under `docs/evidence/browser/`.

If the package or browser binary is unavailable, the script exits with status 2 and writes the exact blocker to `docs/evidence/browser/browser-run.log`. That result is BLOCKED, not PASS.

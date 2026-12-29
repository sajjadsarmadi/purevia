# Quality Gate 02 — Browser E2E Report

- Run: https://github.com/sajjadsarmadi/purevia/actions/runs/52554454150
- Status: **PASS**
- Browser: Playwright Chromium 1.66.1 on GitHub-hosted Ubuntu
- Evidence artifact: [purevia-quality-gate-02](https://api.github.com/repos/sajjadsarmadi/purevia/actions/artifacts/18158813446/zip)

All five viewports passed:

| Viewport | RTL | Overflow | `/demo` save + refresh | Admin product | Brand/category | Batch + movement | PNG upload + attach | Search | Compare | Product page | axe | Console/network |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 360×800 | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | 0 | 0 |
| 390×844 | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | 0 | 0 |
| 768×1024 | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | 0 | 0 |
| 1366×900 | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | 0 | 0 |
| 1920×1080 | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | 0 | 0 |

The artifact contains real screenshots for catalog, demo, admin shell/admin, and product pages, plus `browser-run.json`. The same evidence is included in this repository under `docs/evidence/browser/`. The flow also verified the real PNG upload, media-to-product attachment, inventory entry and inventory exit through the UI.

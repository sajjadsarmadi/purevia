# Quality Gate 02 — GitHub Actions Report

- Repository: https://github.com/sajjadsarmadi/purevia (private)
- Tested source commit: `c4f2d22`
- Workflow: `.github/workflows/quality-gate.yml`
- Successful run: https://github.com/sajjadsarmadi/purevia/actions/runs/52554454150
- Run conclusion: **success**
- Artifact: [purevia-quality-gate-02](https://api.github.com/repos/sajjadsarmadi/purevia/actions/artifacts/18159595464/zip) (ID `18159595464`, retained)

The hosted Ubuntu runner executed checkout, Node 24, pnpm 11.25.0, frozen install, fresh migration, seed twice, TypeScript, ESLint, 17 automated tests, full build, Playwright Chromium installation, API/web startup, health checks, browser E2E and artifact upload. No required step uses `continue-on-error`.

All workflow steps were PASS on run `52554454150`. GitHub reports an informational warning that checkout/setup/upload actions currently target Node 20 internally while being forced by GitHub to run on Node 24; it did not affect the result.

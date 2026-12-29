# Quality Gate 02 — GitHub Actions Report

- Repository: https://github.com/sajjadsarmadi/purevia (private)
- Workflow: `.github/workflows/quality-gate.yml`
- Trigger: push to `main`/`master`, pull request, manual dispatch
- Local source commit before push: pending
- GitHub Actions run: pending first push

The workflow installs Node 24 and pnpm 11.25.0, runs migration/seed twice, type/lint/unit/API/database/security/regression tests, builds both apps, installs Playwright Chromium on the hosted runner, starts API and web, waits for health, runs browser E2E and uploads logs/screenshots as an artifact. Required steps fail the job; no `continue-on-error` is used.

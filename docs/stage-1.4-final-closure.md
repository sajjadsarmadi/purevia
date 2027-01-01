# Purevia Stage 1.4 — Final Closure

## Scope

This closure covers **Stage 1.4 only**. Stage 1.5 (commerce engine, OTP, cart, checkout, orders, payments and deployment) was not started.

Repository: https://github.com/sajjadsarmadi/purevia  
Tested commit: `d28120646a8ef31fe0253e8ed1214f67215162e0`  
Workflow: [Purevia Quality Gate 02, Run 53132035262](https://github.com/sajjadsarmadi/purevia/actions/runs/53132035262)  
Job: `quality-gate`, SUCCESS, Run Attempt 1.

## Corrective work

- Centralized comparison state in `apps/web/src/lib/compare.ts`; selections survive filters, detail-page entry, URL updates, refresh and Local Storage updates, with a hard cap of three unique products.
- Added safe comparison loading/error handling and removal synchronization.
- Completed the purchase guide's loading, error, retry, empty, ready, back and reset states; preference selection changes a catalog-backed ranking and returns explainable links.
- Distinguished confirmed product 404 from temporary API failure in the product route.
- Removed the unconditional `InStock` claim from Product JSON-LD. Availability is emitted only from a valid public stock status and only valid public product fields are included.
- Added and executed the dedicated Storefront browser suite and retained the prior Regression and Design System suites.

## Final evidence from Run 53132035262

| Group | Records | PASS | FAIL | BLOCKED |
|---|---:|---:|---:|---:|
| Automated API/database/security/regression | 17 | 17 | 0 | 0 |
| Browser Regression (A–E) | 28 | 28 | 0 | 0 |
| Design System E2E | 10 | 10 | 0 | 0 |
| Stage 1.4 Storefront E2E | 10 | 10 | 0 | 0 |
| **Total recorded test records** | **65** | **65** | **0** | **0** |

- PNG screenshots: **50**.
- Axe violations: **0** in recorded tested states.
- Page errors / unexpected browser errors: **0**.
- The API outage's expected `ERR_CONNECTION_REFUSED` network events are recorded in the recovery scenarios; they are not reported as unexpected browser errors.
- Local Vazirmatn font request and font readiness passed in all ten Design System states.
- Root overflow passed in all eight Design System viewports.

## Lighthouse laboratory result

Run against the production build on the GitHub-hosted Chromium runner:

| Metric | Result |
|---|---:|
| Performance | 94/100 |
| Accessibility | 100/100 |
| Best Practices | 100/100 |
| SEO | 100/100 |
| LCP | 2424.37 ms |
| CLS | 0.0122 |
| TBT | 214.5 ms |

These are controlled laboratory values, not real-user field measurements.

## Acceptance

`READY FOR INDEPENDENT ACCEPTANCE`

This status means the required Stage 1.4 implementation and CI evidence are present. Owner and independent reviewer acceptance remain separate decisions. Stage 1.5 remains paused.

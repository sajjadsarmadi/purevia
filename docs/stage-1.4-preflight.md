# Purevia Stage 1.4 Preflight

- Accepted baseline: `1a87a9a7b6137fe92a47d53896a850dc328b6501`
- Accepted CI: [52922165286](https://github.com/sajjadsarmadi/purevia/actions/runs/52922165286)
- Stage: 1.4 Premium Storefront Design & Implementation
- Architecture: Next.js App Router + Fastify + SQLite + pnpm workspace
- Constraints preserved: no WordPress, no customer OTP, no payment, no deployment/DNS, no API contract rewrite.

## Existing surfaces reviewed

- Home/catalog: `apps/web/src/app/page.tsx`, `components/catalog-view.tsx`
- Product detail: `apps/web/src/app/products/[slug]/page.tsx`, `components/product-detail.tsx`
- Comparison: `apps/web/src/app/compare/page.tsx`, `components/compare-view.tsx`
- Shared design primitives: `components/ui.tsx`, `app/globals.css`
- API boundary: `lib/api.ts` remains unchanged.

## Stage 1.4 implementation direction

1. Add a reusable storefront header with mobile navigation and honest disabled states for future account/cart flows.
2. Build an editorial Purevia homepage around existing API-backed catalog data.
3. Improve catalog controls with real filtering, grid/list view and a mobile filter Drawer.
4. Improve product cards, product detail, comparison and batch-preview messaging without inventing inventory data.
5. Keep all existing selectors and user flows used by Stage 1.1–1.3 regression tests.
6. Validate typecheck, lint, build, API tests and browser regression at the CI runner.

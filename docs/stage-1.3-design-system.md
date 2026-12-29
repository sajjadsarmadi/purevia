# Purevia Stage 1.3 — Design System

## Roadmap alignment

The requested Version 3 roadmap document was not present in the checked-out repository at `50722a8`. The implementation therefore follows the Stage 1.3 scope supplied in the owner brief: a Purevia-owned RTL visual language, central tokens, reusable controls, real-page adoption, and an internal component gallery. No data, API boundary, authentication, payment, or customer-login behavior was changed.

## Tokens

Central tokens live in `apps/web/src/app/globals.css`:

- Brand colors: `--pv-emerald-*`, `--pv-champagne-*`, `--pv-navy-*`
- Semantic aliases: `--ink`, `--muted`, `--accent`, `--line`
- Shape: `--radius-sm`, `--radius-md`, `--radius-lg`, `--radius-pill`
- Elevation: `--shadow-sm`, `--shadow-md`
- Motion: `--ease`, `--motion-fast`, `--motion-base`

The stylesheet includes a `prefers-reduced-motion` override. The current repository has no licensed local font file; the stack uses `Vazirmatn` when installed by the host, then Tahoma/Arial fallbacks. Adding a bundled font requires an owner-approved font asset/license.

## Reusable primitives

`apps/web/src/components/ui.tsx` provides `Button`, `Input`, `Select`, `Check`, `Badge`, `Price`, `Breadcrumbs`, `EmptyState`, `Alert`, and `SectionHeader`. These primitives expose labels, invalid/help text, semantic roles, and visible focus styles.

The catalog, product-card, product-detail, compare, and demo flows now consume the primitives without changing API calls or product data. The gallery is available at `/design-system` and is marked `noindex`.

## Validation plan

Run `pnpm typecheck`, `pnpm lint`, `pnpm build`, and the existing Quality Gate browser suite. Review `/design-system`, `/`, `/products/[slug]`, `/compare`, `/admin`, and `/demo` at 360×800, 390×844, 768×1024, 1366×900, and 1920×1080. The Quality Gate suite remains the source of truth for regression behavior. A local Chromium binary was unavailable in this cloud workspace; CI is the required source for real-browser evidence.

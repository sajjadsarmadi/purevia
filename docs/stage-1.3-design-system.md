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

The stylesheet includes a `prefers-reduced-motion` override. Vazirmatn v33.003 is bundled locally as a variable WOFF2 under `apps/web/public/fonts/`, with its upstream README and SIL Open Font License file. CSS loads it through a local `@font-face` and falls back to Tahoma/Arial, so runtime rendering does not require a font CDN.

## Reusable primitives

`apps/web/src/components/ui.tsx` provides reusable `Button`, `Link`, `Input`, `Textarea`, `Select`, `Check`, `Badge`, `Card`, `Price`, `ExpiryDate`, `Breadcrumbs`, `SectionHeader`, `EmptyState`, `Loading`, `Skeleton`, `Alert`, `Tabs`, `Dialog`, `Drawer`, `Toast`, `Pagination`, and `Table`. These primitives expose typed props, labels, invalid/help text, semantic roles, visible focus styles, keyboard navigation, and reduced-motion-safe states.

The catalog, product-card, product-detail, compare, and demo flows now consume the primitives without changing API calls or product data. The gallery is available at `/design-system` and is marked `noindex`.

## Validation plan

Run `pnpm typecheck`, `pnpm lint`, `pnpm build`, `pnpm test:browser`, and `pnpm test:browser:design-system`. Review `/design-system`, `/`, `/products/[slug]`, `/compare`, `/admin`, and `/demo` at 360×800, 390×844, 768×1024, 1366×900, and 1920×1080. The design-system suite asserts axe violations, local font loading, root overflow, keyboard Tabs/Dialog/Drawer/Toast/Pagination, and reduced motion. A local Chromium binary was unavailable in this cloud workspace; CI is the required source for real-browser evidence.

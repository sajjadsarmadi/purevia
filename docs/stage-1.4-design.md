# Purevia Stage 1.4 Design Notes

## Visual direction

Purevia uses an editorial wellness storefront language: warm cream background, emerald primary actions, champagne details and navy structure. The layout uses generous whitespace, thin rules, restrained motion and a local Vazirmatn font. Forever remains the product brand; Purevia remains the storefront identity.

## Reusable surfaces

- `StorefrontHeader`: desktop navigation, mobile menu, compare link and explicit future-feature messaging.
- `FeaturedProducts`: API-backed homepage selection with loading, empty and error states.
- `CatalogView`: API-backed filters, mobile Drawer, grid/list view and compare dock.
- `ProductCard`: image, brand, price, stock, comparison and product link.
- `ProductDetail`: gallery fallback, structured attributes, comparison CTA and controlled batch-preview state.
- `CompareView`: aligned product columns and real removal controls.

## Data honesty

No image, discount, stock batch or medical claim is invented. When the current API does not expose a series contract, the product page presents a clearly labelled “در حال آماده‌سازی” preview rather than fake price or expiry data.

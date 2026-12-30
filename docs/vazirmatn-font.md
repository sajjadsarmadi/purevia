# Local Persian font

Purevia bundles **Vazirmatn v33.003** locally at `apps/web/public/fonts/Vazirmatn-wght.woff2` and loads it with a local `@font-face` declaration. There is no runtime font CDN dependency.

- Source release: https://github.com/rastikerdar/vazirmatn/releases/tag/v33.003
- Font source archive: `vazirmatn-v33.003.zip`
- License: SIL Open Font License 1.1, copied to `apps/web/public/fonts/Vazirmatn-OFL.txt`
- Upstream README: `apps/web/public/fonts/Vazirmatn-README.md`
- Weight range: variable `100–900`
- Fallbacks: Tahoma, Arial, sans-serif

The file is used by the root layout stylesheet and should remain local for reproducible rendering and offline-friendly deployments.

# Staging Decision — 2026-12-29

## Decision

The public staging attempt is deferred. The private GitHub repository and the hosted GitHub Actions Quality Gate 02 workflow remain the canonical, repeatable environment for Purevia.

## Evidence

- The owner approved a free staging attempt using the existing GitHub identity.
- Vercel did not find an existing account, so the free signup flow was started with GitHub.
- Vercel created the account but required phone verification before the dashboard could be used.
- The available Iranian phone number was not accepted by that verification step.
- No DNS record, nameserver, CDN, domain redirect or public endpoint was changed.

## Technical rationale

The project is not a static-only site: it requires Next.js, an independent Fastify API, SQLite and local media storage. A free frontend host alone cannot provide the complete application. A free API host with ephemeral storage would also invalidate the SQLite and media persistence guarantees after restart or redeploy. Therefore, switching providers without verifying persistent storage would create a misleading demo and would not satisfy the existing acceptance evidence.

## Current operating path

- Repository: `https://github.com/sajjadsarmadi/purevia`
- CI and browser evidence: GitHub Actions run `52554454150`
- Artifact: `https://api.github.com/repos/sajjadsarmadi/purevia/actions/artifacts/18159595464/zip`
- Local execution remains documented in `README.md`.
- `sarmadiweb.ir` is intentionally untouched.

## Conditions to resume public staging

Resume only when a host is available that can run the existing Next.js + Fastify stack and provide durable database/media storage, or after the owner explicitly approves a data-layer change. The provider must also support the required account verification and HTTPS custom-domain setup without exposing the admin token.

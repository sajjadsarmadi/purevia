# Purevia Stage 1.3 Regression Report

## Regression scope

The existing Quality Gate smoke suite remains unchanged in intent and now adds root overflow assertions to catalog, product, comparison, admin, demo and keyboard paths. It covers:

- Next.js → Fastify → SQLite demo persistence and API recovery.
- Product filtering, editing, comparison, media, inventory and permissions.
- Mobile/desktop browser flows and axe hard assertions.

The final closure run must report each record as PASS/FAIL/BLOCKED with its exact evidence path. No regression test is replaced by a design-system fixture.

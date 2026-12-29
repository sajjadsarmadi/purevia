import cors from "@fastify/cors";
import Fastify from "fastify";
import { registerDemoRoutes } from "./routes/demo.js";
import { registerHealthRoute } from "./routes/health.js";
import { registerCatalogRoutes } from "./routes/catalog.js";
import { registerAdminRoutes } from "./routes/admin.js";
import { registerMediaRoutes } from "./routes/media.js";
import type { AppDb } from "./db/client.js";

export async function buildApp(db: AppDb, corsOrigin = "http://localhost:3000") {
  const app = Fastify({ logger: false });
  await app.register(cors, { origin: corsOrigin, methods: ["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"] });
  await registerHealthRoute(app);
  await registerDemoRoutes(app, db);
  await registerCatalogRoutes(app, db);
  await registerAdminRoutes(app, db);
  await registerMediaRoutes(app, db);
  app.setErrorHandler((_error, _request, reply) => {
    reply.code(500).send({ error: { code: "INTERNAL_ERROR", message: "An unexpected error occurred." } });
  });
  return app;
}

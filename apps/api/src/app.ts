import cors from "@fastify/cors";
import Fastify from "fastify";
import { registerDemoRoutes } from "./routes/demo.js";
import { registerHealthRoute } from "./routes/health.js";
import type { AppDb } from "./db/client.js";

export async function buildApp(db: AppDb, corsOrigin = "http://localhost:3000") {
  const app = Fastify({ logger: false });
  await app.register(cors, { origin: corsOrigin });
  await registerHealthRoute(app);
  await registerDemoRoutes(app, db);
  app.setErrorHandler((_error, _request, reply) => {
    reply.code(500).send({ error: { code: "INTERNAL_ERROR", message: "An unexpected error occurred." } });
  });
  return app;
}

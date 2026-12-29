import type { FastifyInstance } from "fastify";
import { z } from "zod";
import type { AppDb } from "../db/client.js";

const paramsSchema = z.object({ id: z.coerce.number().int().positive() });
const updateSchema = z.object({ name: z.string().trim().min(1).max(120) }).strict();

function errorEnvelope(code: string, message: string) {
  return { error: { code, message } };
}

export async function registerDemoRoutes(app: FastifyInstance, db: AppDb) {
  app.get("/api/v1/demo", async (_request, reply) => {
    const item = db.getDemo(1);
    if (!item) return reply.code(404).send(errorEnvelope("DEMO_NOT_FOUND", "Demo item was not found."));
    return { data: item };
  });

  app.patch<{ Params: { id: string }; Body: unknown }>("/api/v1/demo/:id", async (request, reply) => {
    const params = paramsSchema.safeParse(request.params);
    const body = updateSchema.safeParse(request.body);
    if (!params.success || !body.success) return reply.code(400).send(errorEnvelope("INVALID_REQUEST", "Request data is invalid."));

    if (!db.getDemo(params.data.id)) return reply.code(404).send(errorEnvelope("DEMO_NOT_FOUND", "Demo item was not found."));
    const updated = db.updateDemo(params.data.id, body.data.name, new Date().toISOString());
    return { data: updated };
  });
}

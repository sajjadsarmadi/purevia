import type { FastifyRequest, FastifyReply } from "fastify";
import type { AppDb } from "./db/client.js";

export type AuthContext = ReturnType<AppDb["authContext"]>;

export function requirePermission(db: AppDb, permission: string) {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    const token = request.headers["x-purevia-token"];
    const value = Array.isArray(token) ? token[0] : token;
    const context = db.authContext(value);
    if (!context) return reply.code(401).send({ error: { code: "UNAUTHENTICATED", message: "ورود مدیریتی لازم است." } });
    if (!context.permissions.includes(permission)) return reply.code(403).send({ error: { code: "FORBIDDEN", message: "مجوز لازم برای این عملیات وجود ندارد." } });
    request.pureviaAuth = context;
  };
}

export function requirePermissions(db: AppDb, permissions: string[]) {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    const token = request.headers["x-purevia-token"];
    const value = Array.isArray(token) ? token[0] : token;
    const context = db.authContext(value);
    if (!context) return reply.code(401).send({ error: { code: "UNAUTHENTICATED", message: "ورود مدیریتی لازم است." } });
    if (permissions.some((permission) => !context.permissions.includes(permission))) return reply.code(403).send({ error: { code: "FORBIDDEN", message: "مجوزهای لازم برای این عملیات وجود ندارد." } });
    request.pureviaAuth = context;
  };
}

declare module "fastify" {
  interface FastifyRequest { pureviaAuth?: AuthContext; }
}

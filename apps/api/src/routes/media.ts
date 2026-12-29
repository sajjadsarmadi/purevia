import type { FastifyInstance } from "fastify";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import type { AppDb } from "../db/client.js";
import { config } from "../config.js";
import { requirePermission } from "../auth.js";
import { decodeAndValidateImage } from "../media-validation.js";

const mediaInput = z.object({ filename: z.string().trim().min(1).max(180), mimeType: z.enum(["image/jpeg", "image/png", "image/webp", "image/gif"]), dataBase64: z.string().min(20), altText: z.string().max(300).default("") }).strict();
function safeMediaPath(storageKey: string) { const root = path.resolve(config.mediaRoot); const filePath = path.resolve(root, storageKey); return filePath !== root && filePath.startsWith(`${root}${path.sep}`) ? filePath : undefined; }

export async function registerMediaRoutes(app: FastifyInstance, db: AppDb) {
  app.get<{ Params: { id: string } }>("/api/v1/media/:id", async (request, reply) => { const media = db.getMedia(request.params.id); if (!media) return reply.code(404).send({ error: { code: "MEDIA_NOT_FOUND", message: "تصویر پیدا نشد." } }); const filePath = safeMediaPath(String(media.storage_key)); if (!filePath || !fs.existsSync(filePath)) return reply.code(404).send({ error: { code: "MEDIA_NOT_FOUND", message: "فایل تصویر پیدا نشد." } }); return reply.type(String(media.mime_type)).send(fs.createReadStream(filePath)); });
  app.post<{ Body: unknown }>("/api/v1/admin/media", { preHandler: requirePermission(db, "media.write") }, async (request, reply) => {
    const parsed = mediaInput.safeParse(request.body); if (!parsed.success) return reply.code(400).send({ error: { code: "INVALID_MEDIA", message: "فایل تصویر معتبر نیست." } });
    const data = parsed.data; const decoded = decodeAndValidateImage(data.dataBase64, data.mimeType, config.maxMediaBytes); if (!decoded) return reply.code(400).send({ error: { code: "INVALID_MEDIA", message: "محتوای تصویر با نوع اعلام‌شده سازگار نیست." } });
    fs.mkdirSync(config.mediaRoot, { recursive: true }); const id = crypto.randomUUID(); const extension = data.mimeType === "image/jpeg" ? ".jpg" : data.mimeType === "image/png" ? ".png" : data.mimeType === "image/webp" ? ".webp" : ".gif"; const storageKey = `${id}${extension}`; const filePath = path.join(config.mediaRoot, storageKey); fs.writeFileSync(filePath, decoded.bytes, { flag: "wx" });
    try { const media = db.insertMedia({ id, filename: data.filename, storageKey, mimeType: data.mimeType, sizeBytes: decoded.bytes.length, altText: data.altText }); return reply.code(201).send({ data: { ...media, url: `/api/v1/media/${id}` } }); } catch (error) { fs.rmSync(filePath, { force: true }); throw error; }
  });
  app.delete<{ Params: { id: string } }>("/api/v1/admin/media/:id", { preHandler: requirePermission(db, "media.write") }, async (request, reply) => { const media = db.getMedia(request.params.id); if (!media) return reply.code(404).send({ error: { code: "MEDIA_NOT_FOUND", message: "تصویر پیدا نشد." } }); if (!db.deleteMedia(request.params.id)) return reply.code(409).send({ error: { code: "MEDIA_IN_USE", message: "این تصویر به محصول متصل است و قابل حذف نیست." } }); const filePath = safeMediaPath(String(media.storage_key)); if (filePath) fs.rmSync(filePath, { force: true }); return { data: { deleted: true } }; });
}

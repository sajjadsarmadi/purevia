import path from "node:path";
import { z } from "zod";

const envSchema = z.object({
  API_HOST: z.string().default("127.0.0.1"),
  API_PORT: z.coerce.number().int().positive().default(4000),
  DATABASE_URL: z.string().default("./data/purevia.sqlite"),
  CORS_ORIGIN: z.string().default("http://localhost:3000"),
  ADMIN_TOKEN: z.string().default(""),
  MEDIA_ROOT: z.string().default("./data/uploads"),
  MAX_MEDIA_BYTES: z.coerce.number().int().positive().default(5_000_000)
});

const parsed = envSchema.parse(process.env);
const apiRoot = path.basename(process.cwd()) === "api" ? process.cwd() : path.resolve(process.cwd(), "apps/api");
export const config = {
  host: parsed.API_HOST,
  port: parsed.API_PORT,
  databasePath: path.isAbsolute(parsed.DATABASE_URL)
    ? parsed.DATABASE_URL
    : path.resolve(apiRoot, parsed.DATABASE_URL),
  corsOrigin: parsed.CORS_ORIGIN,
  adminToken: parsed.ADMIN_TOKEN,
  mediaRoot: path.isAbsolute(parsed.MEDIA_ROOT) ? parsed.MEDIA_ROOT : path.resolve(apiRoot, parsed.MEDIA_ROOT),
  maxMediaBytes: parsed.MAX_MEDIA_BYTES
};

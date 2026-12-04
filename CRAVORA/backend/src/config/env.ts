import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { z } from 'zod';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(5000),
  API_PREFIX: z.string().default('/api/v1'),
  DATABASE_URL: z.string().min(1).optional(),
  JWT_ACCESS_SECRET: z.string().min(32).optional(),
  JWT_REFRESH_SECRET: z.string().min(32).optional(),
  JWT_ACCESS_EXPIRES_IN: z.string().default('15m'),
  JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),
  BCRYPT_SALT_ROUNDS: z.coerce.number().int().min(10).max(14).default(12),
  CORS_ORIGIN: z.string().default('http://localhost:3000,http://localhost:5173'),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(900_000),
  RATE_LIMIT_MAX_REQUESTS: z.coerce.number().int().positive().default(200),
  UPLOAD_MAX_FILE_SIZE_MB: z.coerce.number().int().positive().default(5),
  UPLOAD_DIR: z.string().default('uploads'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment configuration:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

const runtimeAccessSecret =
  parsed.data.JWT_ACCESS_SECRET ?? crypto.randomBytes(32).toString('hex');
const runtimeRefreshSecret =
  parsed.data.JWT_REFRESH_SECRET ?? crypto.randomBytes(32).toString('hex');

export const env = {
  ...parsed.data,
  JWT_ACCESS_SECRET: runtimeAccessSecret,
  JWT_REFRESH_SECRET: runtimeRefreshSecret,
  HAS_CONFIGURED_DATABASE: Boolean(parsed.data.DATABASE_URL?.trim()),
};

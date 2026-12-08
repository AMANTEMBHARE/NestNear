import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(5000),
  APP_NAME: z.string().default('NestNear'),
  APP_URL: z.string().url().default('http://localhost:5000'),
  FRONTEND_ORIGIN: z.string().min(1).default('http://localhost:3000'),
  MONGODB_URI: z.string().min(1),
  JWT_ACCESS_SECRET: z.string().min(32),
  JWT_REFRESH_SECRET: z.string().min(32),
  JWT_ACCESS_EXPIRES_IN: z.string().default('15m'),
  JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),
  JWT_ISSUER: z.string().default('nestnear'),
  JWT_AUDIENCE: z.string().default('nestnear-web'),
  COOKIE_SECURE: z
    .string()
    .optional()
    .transform((v) => v === 'true'),
  COOKIE_SAMESITE: z.enum(['lax', 'strict', 'none']).default('lax'),
  CURRENCY: z.string().default('INR'),
  UPLOAD_DIR: z.string().default('uploads'),
  PUBLIC_UPLOAD_URL: z.string().default('http://localhost:5000/uploads'),
  ADMIN_EMAIL: z.string().email().optional(),
  ADMIN_PASSWORD: z.string().min(8).optional(),
  ADMIN_NAME: z.string().optional(),
  LOG_LEVEL: z.string().default('info'),
});

let cached;

export function loadEnv() {
  if (cached) return cached;
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
    throw new Error(`Invalid environment configuration: ${issues}`);
  }
  const env = parsed.data;
  if (env.NODE_ENV === 'production' && env.COOKIE_SAMESITE === 'none' && !env.COOKIE_SECURE) {
    throw new Error('COOKIE_SAMESITE=none requires COOKIE_SECURE=true in production');
  }
  cached = env;
  return cached;
}

export function getEnv() {
  if (!cached) return loadEnv();
  return cached;
}

export function resetEnvForTests(overrides = {}) {
  cached = null;
  Object.assign(process.env, overrides);
  return loadEnv();
}

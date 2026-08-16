import { z } from "zod";

/**
 * Every environment variable the platform can ever read, in one place.
 *
 * SRS §20 policy: nothing is hardcoded. If a value differs between dev,
 * staging, and production, or is a secret, it lives here and only here.
 * Individual apps (api/worker/web) pick the subset they actually need
 * via `pickEnvSchema` below — a worker process should never even be
 * capable of reading a JWT secret it has no reason to touch.
 */
export const baseEnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "staging", "production"]).default("development"),

  // --- Database -----------------------------------------------------------
  DATABASE_URL: z.string().url().describe("Postgres connection string (via PgBouncer in prod)"),

  // --- Cache / Queue --------------------------------------------------------
  REDIS_URL: z.string().url().describe("Redis connection string — cache, sessions, BullMQ"),

  // --- Search -----------------------------------------------------------
  MEILISEARCH_HOST: z.string().url(),
  MEILISEARCH_API_KEY: z.string().min(1),

  // --- Object storage (S3-compatible — MinIO / AWS S3 / Arvan, §1.3) -----
  STORAGE_ENDPOINT: z.string().url(),
  STORAGE_REGION: z.string().default("us-east-1"),
  STORAGE_ACCESS_KEY_ID: z.string().min(1),
  STORAGE_SECRET_ACCESS_KEY: z.string().min(1),
  STORAGE_BUCKET_PRIVATE: z.string().min(1).describe("original .pptx files — never public"),
  STORAGE_BUCKET_PUBLIC: z.string().min(1).describe("preview images/thumbnails, served via CDN"),
  STORAGE_FORCE_PATH_STYLE: z.coerce.boolean().default(true).describe("required for MinIO"),

  // --- CDN ----------------------------------------------------------------
  CDN_BASE_URL: z.string().url(),

  // --- Auth -----------------------------------------------------------------
  JWT_ACCESS_SECRET: z.string().min(32),
  JWT_REFRESH_SECRET: z.string().min(32),
  JWT_ACCESS_TTL_SECONDS: z.coerce.number().int().positive().default(900),
  JWT_REFRESH_TTL_SECONDS: z.coerce.number().int().positive().default(2592000),
  ARGON2_MEMORY_COST_KB: z.coerce.number().int().positive().default(19456),

  // --- OTP / SMS provider ---------------------------------------------------
  SMS_PROVIDER: z.enum(["kavenegar", "ghasedak", "console"]).default("console"),
  SMS_API_KEY: z.string().optional(),
  OTP_TTL_SECONDS: z.coerce.number().int().positive().default(120),
  OTP_MAX_ATTEMPTS: z.coerce.number().int().positive().default(5),

  // --- Payments (§2 adapter pattern — provider chosen via this flag) --------
  PAYMENT_PROVIDER: z.enum(["zarinpal", "idpay", "mock"]).default("mock"),
  ZARINPAL_MERCHANT_ID: z.string().optional(),
  ZARINPAL_CALLBACK_URL: z.string().url().optional(),
  ZARINPAL_SANDBOX: z.coerce.boolean().default(true),

  // --- Rate limiting ----------------------------------------------------
  RATE_LIMIT_DEFAULT_TTL_SECONDS: z.coerce.number().int().positive().default(60),
  RATE_LIMIT_DEFAULT_MAX: z.coerce.number().int().positive().default(100),
  RATE_LIMIT_AUTH_MAX: z.coerce.number().int().positive().default(10),
  RATE_LIMIT_DOWNLOAD_MAX: z.coerce.number().int().positive().default(20),

  // --- i18n (§17) -----------------------------------------------------------
  DEFAULT_LOCALE: z.enum(["fa", "en"]).default("fa"),
  SUPPORTED_LOCALES: z
    .string()
    .default("fa")
    .transform((v) => v.split(",").map((s) => s.trim())),

  // --- Feature flags (§19) — safety-net defaults if the DB/cache is cold ---
  FEATURE_FLAGS_DEFAULT_ENABLED: z.coerce.boolean().default(false),

  // --- AI (§14) — off by default; NullAiProvider used until a real key exists
  AI_PROVIDER: z.enum(["none", "openai-compatible"]).default("none"),
  AI_API_KEY: z.string().optional(),
  AI_API_BASE_URL: z.string().url().optional(),

  // --- Observability --------------------------------------------------------
  LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace"]).default("info"),
  SENTRY_DSN: z.string().url().optional(),

  // --- Public-facing (safe to expose to the browser) -----------------------
  NEXT_PUBLIC_API_BASE_URL: z.string().url(),
  NEXT_PUBLIC_SITE_URL: z.string().url(),
});

export type BaseEnv = z.infer<typeof baseEnvSchema>;

/**
 * Per-app subsets. Each app only validates (and can therefore only ever
 * accidentally read) the variables it legitimately needs — a worker has
 * no business holding a JWT secret, the web app should never see storage
 * credentials directly since it never talks to storage except via the API.
 */
export const apiEnvKeys = baseEnvSchema.keyof().options; // API validates everything

export const workerEnvSchema = baseEnvSchema.pick({
  NODE_ENV: true,
  DATABASE_URL: true,
  REDIS_URL: true,
  MEILISEARCH_HOST: true,
  MEILISEARCH_API_KEY: true,
  STORAGE_ENDPOINT: true,
  STORAGE_REGION: true,
  STORAGE_ACCESS_KEY_ID: true,
  STORAGE_SECRET_ACCESS_KEY: true,
  STORAGE_BUCKET_PRIVATE: true,
  STORAGE_BUCKET_PUBLIC: true,
  STORAGE_FORCE_PATH_STYLE: true,
  SMS_PROVIDER: true,
  SMS_API_KEY: true,
  AI_PROVIDER: true,
  AI_API_KEY: true,
  AI_API_BASE_URL: true,
  LOG_LEVEL: true,
  SENTRY_DSN: true,
});

export const webEnvSchema = baseEnvSchema.pick({
  NODE_ENV: true,
  NEXT_PUBLIC_API_BASE_URL: true,
  NEXT_PUBLIC_SITE_URL: true,
  CDN_BASE_URL: true,
  DEFAULT_LOCALE: true,
  SUPPORTED_LOCALES: true,
});

/**
 * Per-app inferred types, computed here — where `zod` is a proper,
 * declared dependency — rather than in each consuming app. A consumer
 * (e.g. apps/worker) can then use `WorkerEnv` without importing `zod`
 * itself, which would otherwise be a phantom/undeclared dependency: it
 * would resolve locally in a hoisted node_modules layout but fail under
 * pnpm's strict, non-hoisted linking (exactly what happened here).
 */
export type WorkerEnv = z.infer<typeof workerEnvSchema>;
export type WebEnv = z.infer<typeof webEnvSchema>;


import { baseEnvSchema, validateEnv, type BaseEnv } from "@marketplace/env";

/**
 * Validated once, at module load time (i.e. before Nest's DI container
 * even starts wiring providers) — if a required variable is missing or
 * malformed, the process exits here with a readable error instead of
 * failing confusingly deep inside a service three requests into
 * production traffic. See SRS §20.
 */
export const env: BaseEnv = validateEnv(baseEnvSchema);

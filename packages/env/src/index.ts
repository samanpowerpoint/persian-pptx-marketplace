import type { z, ZodType } from "zod";

import { apiEnvKeys, baseEnvSchema, webEnvSchema, workerEnvSchema } from "./schema";

export { baseEnvSchema, workerEnvSchema, webEnvSchema, apiEnvKeys };
export type { BaseEnv, WorkerEnv, WebEnv } from "./schema";

/**
 * Validates `process.env` against a given schema and returns a fully typed,
 * parsed config object — or throws immediately with every violation listed,
 * before the app ever starts accepting traffic.
 *
 * Usage (in each app's main.ts / instrumentation entrypoint):
 *
 *   import { validateEnv, baseEnvSchema } from "@marketplace/env";
 *   export const env = validateEnv(baseEnvSchema);
 *
 * This is the ONLY place `process.env` should be read directly anywhere
 * in the codebase (§20 — enforced by an ESLint rule banning `process.env`
 * outside this package). Every other module imports the typed `env` object.
 */
export function validateEnv<TSchema extends ZodType>(schema: TSchema): z.infer<TSchema> {
  const result = schema.safeParse(process.env);

  if (!result.success) {
    const issues = result.error.issues
      .map((issue) => `  - ${issue.path.join(".")}: ${issue.message}`)
      .join("\n");

    // Intentionally a plain throw, not a logger call: at this point in the
    // boot sequence logging infrastructure may not be configured yet, and
    // a non-zero exit with a clear stderr message is exactly what a
    // container orchestrator's health check / restart policy expects.
    throw new Error(
      `\n❌ Invalid environment configuration — refusing to start.\n\n${issues}\n\n` +
        `See .env.example for the full list of required variables.\n`,
    );
  }

  return result.data;
}

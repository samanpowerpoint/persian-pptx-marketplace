import { validateEnv, workerEnvSchema, type WorkerEnv } from "@marketplace/env";

export type { WorkerEnv };

export const env: WorkerEnv = validateEnv(workerEnvSchema);

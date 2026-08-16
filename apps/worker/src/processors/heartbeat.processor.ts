import { Job, Worker } from "bullmq";
import type { Redis } from "ioredis";
import type { Logger } from "pino";

import { QUEUE_NAMES } from "../queues/queue-names";

export const HEARTBEAT_REDIS_KEY = "marketplace:worker:last_heartbeat";

export interface HeartbeatJobData {
  workerInstanceId: string;
}

/**
 * Records the current timestamp under a well-known Redis key every time
 * this job runs. `HttpHealthServer` (health/http-health-server.ts) reads
 * that key to decide whether the worker process is actually alive and
 * processing jobs, not just that the Node process itself hasn't crashed —
 * a meaningfully stronger liveness signal.
 */
export async function processHeartbeatJob(
  job: Job<HeartbeatJobData>,
  redis: Redis,
  logger: Logger,
): Promise<{ recordedAt: string }> {
  const recordedAt = new Date().toISOString();
  await redis.set(HEARTBEAT_REDIS_KEY, recordedAt);
  logger.debug({ jobId: job.id, workerInstanceId: job.data.workerInstanceId }, "heartbeat recorded");
  return { recordedAt };
}

export function createHeartbeatWorker(
  connection: Redis,
  heartbeatRedis: Redis,
  logger: Logger,
): Worker<HeartbeatJobData> {
  const worker = new Worker<HeartbeatJobData>(
    QUEUE_NAMES.HEARTBEAT,
    (job) => processHeartbeatJob(job, heartbeatRedis, logger),
    { connection, concurrency: 1 },
  );

  worker.on("failed", (job, error) => {
    logger.error({ jobId: job?.id, err: error }, "heartbeat job failed");
  });

  return worker;
}

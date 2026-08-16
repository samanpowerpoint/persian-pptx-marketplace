import { randomUUID } from "node:crypto";

import { Queue } from "bullmq";
import type { Redis } from "ioredis";

import { HeartbeatJobData } from "../processors/heartbeat.processor";

import { QUEUE_NAMES } from "./queue-names";

const HEARTBEAT_INTERVAL_MS = 30_000;

export async function scheduleHeartbeat(connection: Redis): Promise<Queue<HeartbeatJobData>> {
  const queue = new Queue<HeartbeatJobData>(QUEUE_NAMES.HEARTBEAT, { connection });

  await queue.add(
    "heartbeat",
    { workerInstanceId: randomUUID() },
    {
      repeat: { every: HEARTBEAT_INTERVAL_MS },
      removeOnComplete: { count: 10 },
      removeOnFail: { count: 50 },
    },
  );

  return queue;
}

import Redis from "ioredis";
import pino from "pino";

import { env } from "./config/env";
import { startHealthServer } from "./health/http-health-server";
import { createHeartbeatWorker } from "./processors/heartbeat.processor";
import { scheduleHeartbeat } from "./queues/heartbeat.queue";

const logger = pino({ level: env.LOG_LEVEL, name: "worker" });

async function main(): Promise<void> {
  logger.info("Worker starting…");

  // BullMQ requires maxRetriesPerRequest: null on its own connection.
  const bullConnection = new Redis(env.REDIS_URL, { maxRetriesPerRequest: null });
  const heartbeatDataConnection = new Redis(env.REDIS_URL);
  const healthCheckConnection = new Redis(env.REDIS_URL);

  const heartbeatQueue = await scheduleHeartbeat(bullConnection);
  const heartbeatWorker = createHeartbeatWorker(bullConnection, heartbeatDataConnection, logger);

  const healthServer = startHealthServer(Number(process.env["WORKER_HEALTH_PORT"] ?? 4100), healthCheckConnection, logger);

  logger.info("Worker ready — heartbeat processor running, health server listening.");

  let shuttingDown = false;
  const shutdown = async (signal: string): Promise<void> => {
    if (shuttingDown) return;
    shuttingDown = true;
    logger.info({ signal }, "Worker shutting down…");

    await heartbeatWorker.close();
    await heartbeatQueue.close();
    healthServer.close();
    bullConnection.disconnect();
    heartbeatDataConnection.disconnect();
    healthCheckConnection.disconnect();

    logger.info("Worker shut down cleanly.");
    process.exit(0);
  };

  process.on("SIGTERM", () => void shutdown("SIGTERM"));
  process.on("SIGINT", () => void shutdown("SIGINT"));
}

main().catch((error: unknown) => {
  logger.fatal({ err: error }, "Worker failed to start");
  process.exit(1);
});

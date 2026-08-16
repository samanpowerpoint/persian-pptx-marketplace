import { createServer, type Server } from "node:http";

import { prisma } from "@marketplace/database";
import type { Redis } from "ioredis";
import type { Logger } from "pino";

import { HEARTBEAT_REDIS_KEY } from "../processors/heartbeat.processor";

const STALE_THRESHOLD_MS = 90_000; // 3x the 30s heartbeat interval

export function startHealthServer(port: number, redis: Redis, logger: Logger): Server {
  const server = createServer((req, res) => {
    if (req.url !== "/health" || req.method !== "GET") {
      res.writeHead(404).end();
      return;
    }

    void (async () => {
      try {
        const [lastHeartbeat] = await Promise.all([
          redis.get(HEARTBEAT_REDIS_KEY),
          // Explicit type argument required: a bare tagged-template call
          // with no interpolated values is a known TypeScript generic-tag
          // inference edge case that resolves to `any` — which then
          // widens the ENTIRE Promise.all destructure to `any`, not just
          // this element (that's what caused `lastHeartbeat` below to
          // also read as unsafe, despite coming from `redis.get()`, which
          // is independently well-typed). We never use the query's
          // result — `unknown` is the honest, correct type for it.
          prisma.$queryRaw<unknown>`SELECT 1`,
        ]);

        const staleness = lastHeartbeat ? Date.now() - new Date(lastHeartbeat).getTime() : Infinity;
        const isHealthy = staleness < STALE_THRESHOLD_MS;

        res
          .writeHead(isHealthy ? 200 : 503, { "Content-Type": "application/json" })
          .end(
            JSON.stringify({
              status: isHealthy ? "ok" : "degraded",
              lastHeartbeat,
              staleMs: Number.isFinite(staleness) ? staleness : null,
            }),
          );
      } catch (error) {
        logger.error({ err: error }, "worker health check failed");
        res.writeHead(503, { "Content-Type": "application/json" }).end(
          JSON.stringify({ status: "degraded", error: error instanceof Error ? error.message : "unknown" }),
        );
      }
    })();
  });

  server.listen(port);
  return server;
}

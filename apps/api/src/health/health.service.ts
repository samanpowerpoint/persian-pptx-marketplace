import { Injectable, Logger } from "@nestjs/common";
import { prisma } from "@marketplace/database";
import Redis from "ioredis";

import { env } from "../config/env";

export interface DependencyHealth {
  status: "up" | "down";
  latencyMs?: number;
  error?: string;
}

export interface HealthReport {
  status: "ok" | "degraded";
  dependencies: {
    database: DependencyHealth;
    redis: DependencyHealth;
  };
  timestamp: string;
}

@Injectable()
export class HealthService {
  private readonly logger = new Logger(HealthService.name);
  private readonly redis: Redis;

  constructor() {
    // Dedicated, short-lived-command-only client — never reused for the
    // app's general cache/queue traffic, so a health check can never be
    // starved by (or itself contend with) real workload commands.
    this.redis = new Redis(env.REDIS_URL, {
      maxRetriesPerRequest: 1,
      connectTimeout: 2000,
      lazyConnect: true,
    });
  }

  async check(): Promise<HealthReport> {
    const [database, redis] = await Promise.all([this.checkDatabase(), this.checkRedis()]);

    const allUp = database.status === "up" && redis.status === "up";

    return {
      status: allUp ? "ok" : "degraded",
      dependencies: { database, redis },
      timestamp: new Date().toISOString(),
    };
  }

  private async checkDatabase(): Promise<DependencyHealth> {
    const start = Date.now();
    try {
      await prisma.$queryRaw`SELECT 1`;
      return { status: "up", latencyMs: Date.now() - start };
    } catch (error) {
      this.logger.error("Database health check failed", error instanceof Error ? error.stack : error);
      return {
        status: "down",
        latencyMs: Date.now() - start,
        error: error instanceof Error ? error.message : "unknown error",
      };
    }
  }

  private async checkRedis(): Promise<DependencyHealth> {
    const start = Date.now();
    try {
      if (this.redis.status !== "ready") {
        await this.redis.connect();
      }
      await this.redis.ping();
      return { status: "up", latencyMs: Date.now() - start };
    } catch (error) {
      this.logger.error("Redis health check failed", error instanceof Error ? error.stack : error);
      return {
        status: "down",
        latencyMs: Date.now() - start,
        error: error instanceof Error ? error.message : "unknown error",
      };
    }
  }
}

import type { Job } from "bullmq";
import type { Redis } from "ioredis";
import type { Logger } from "pino";

import { HEARTBEAT_REDIS_KEY, HeartbeatJobData, processHeartbeatJob } from "./heartbeat.processor";

describe("processHeartbeatJob", () => {
  it("writes an ISO timestamp to the well-known Redis key", async () => {
    const redis = { set: jest.fn().mockResolvedValue("OK") } as unknown as Redis;
    const logger = { debug: jest.fn() } as unknown as Logger;
    const job = { id: "1", data: { workerInstanceId: "abc-123" } } as unknown as Job<HeartbeatJobData>;

    const result = await processHeartbeatJob(job, redis, logger);

    expect(jest.mocked(redis.set)).toHaveBeenCalledWith(HEARTBEAT_REDIS_KEY, expect.any(String));
    expect(new Date(result.recordedAt).toISOString()).toBe(result.recordedAt);
    expect(logger.debug).toHaveBeenCalled();
  });

  it("returns a recordedAt timestamp close to the current time", async () => {
    const redis = { set: jest.fn().mockResolvedValue("OK") } as unknown as Redis;
    const logger = { debug: jest.fn() } as unknown as Logger;
    const job = { id: "2", data: { workerInstanceId: "def-456" } } as unknown as Job<HeartbeatJobData>;

    const before = Date.now();
    const result = await processHeartbeatJob(job, redis, logger);
    const after = Date.now();

    const recordedAtMs = new Date(result.recordedAt).getTime();
    expect(recordedAtMs).toBeGreaterThanOrEqual(before);
    expect(recordedAtMs).toBeLessThanOrEqual(after);
  });
});

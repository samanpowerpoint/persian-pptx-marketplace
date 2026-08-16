import { HealthService } from "./health.service";

jest.mock("@marketplace/database", () => ({
  prisma: {
    $queryRaw: jest.fn(),
  },
}));

jest.mock("ioredis", () => {
  return jest.fn().mockImplementation(() => ({
    status: "ready",
    connect: jest.fn(),
    ping: jest.fn(),
  }));
});

jest.mock("../config/env", () => ({
  env: { REDIS_URL: "redis://localhost:6379" },
}));

// eslint-disable-next-line @typescript-eslint/no-var-requires
const { prisma } = jest.requireMock("@marketplace/database") as {
  prisma: { $queryRaw: jest.Mock };
};

describe("HealthService", () => {
  let service: HealthService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new HealthService();
  });

  it("reports \"ok\" when both database and redis are reachable", async () => {
    prisma.$queryRaw.mockResolvedValueOnce([{ "?column?": 1 }]);

    const report = await service.check();

    expect(report.status).toBe("ok");
    expect(report.dependencies.database.status).toBe("up");
    expect(report.dependencies.redis.status).toBe("up");
    expect(report.timestamp).toEqual(expect.any(String));
  });

  it("reports \"degraded\" and includes the error message when the database is unreachable", async () => {
    prisma.$queryRaw.mockRejectedValueOnce(new Error("connection refused"));

    const report = await service.check();

    expect(report.status).toBe("degraded");
    expect(report.dependencies.database.status).toBe("down");
    expect(report.dependencies.database.error).toBe("connection refused");
    expect(report.dependencies.redis.status).toBe("up");
  });

  it("measures latency for each dependency check", async () => {
    prisma.$queryRaw.mockResolvedValueOnce([{ "?column?": 1 }]);

    const report = await service.check();

    expect(report.dependencies.database.latencyMs).toBeGreaterThanOrEqual(0);
    expect(report.dependencies.redis.latencyMs).toBeGreaterThanOrEqual(0);
  });
});

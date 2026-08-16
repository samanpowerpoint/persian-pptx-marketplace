import { ServiceUnavailableException } from "@nestjs/common";

import { HealthController } from "./health.controller";
import { HealthReport, HealthService } from "./health.service";

describe("HealthController", () => {
  let controller: HealthController;
  let healthService: jest.Mocked<HealthService>;

  const okReport: HealthReport = {
    status: "ok",
    dependencies: {
      database: { status: "up", latencyMs: 3 },
      redis: { status: "up", latencyMs: 1 },
    },
    timestamp: new Date().toISOString(),
  };

  const degradedReport: HealthReport = {
    ...okReport,
    status: "degraded",
    dependencies: {
      ...okReport.dependencies,
      database: { status: "down", latencyMs: 500, error: "timeout" },
    },
  };

  beforeEach(() => {
    healthService = { check: jest.fn() } as unknown as jest.Mocked<HealthService>;
    controller = new HealthController(healthService);
  });

  it("returns the report directly when all dependencies are up", async () => {
    healthService.check.mockResolvedValueOnce(okReport);

    await expect(controller.check()).resolves.toEqual(okReport);
  });

  it("throws ServiceUnavailableException carrying the report when degraded", async () => {
    healthService.check.mockResolvedValueOnce(degradedReport);

    await expect(controller.check()).rejects.toBeInstanceOf(ServiceUnavailableException);
  });
});

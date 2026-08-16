import { Controller, Get, HttpCode, HttpStatus, ServiceUnavailableException } from "@nestjs/common";
import { ApiOkResponse, ApiServiceUnavailableResponse, ApiTags } from "@nestjs/swagger";

import { HealthReport, HealthService } from "./health.service";

@ApiTags("health")
@Controller("health")
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({ description: "All dependencies (database, redis) are reachable." })
  @ApiServiceUnavailableResponse({ description: "One or more dependencies are unreachable." })
  async check(): Promise<HealthReport> {
    const report = await this.healthService.check();

    if (report.status === "degraded") {
      // Thrown deliberately (not just returned with a 200) so this
      // endpoint is safe to wire directly into a Docker HEALTHCHECK or
      // Kubernetes readiness probe without any extra status-code parsing.
      throw new ServiceUnavailableException(report);
    }

    return report;
  }
}

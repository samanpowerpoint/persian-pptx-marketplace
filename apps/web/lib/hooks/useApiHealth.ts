"use client";

import { useEffect, useState } from "react";

interface HealthDependency {
  status: "up" | "down";
  latencyMs?: number;
}

interface HealthData {
  status: "ok" | "degraded";
  dependencies: {
    database: HealthDependency;
    redis: HealthDependency;
  };
  timestamp: string;
}

type ApiHealthState =
  | { phase: "loading" }
  | { phase: "healthy"; data: HealthData }
  | { phase: "degraded"; data: HealthData }
  | { phase: "unreachable"; message: string };

const API_BASE_URL = process.env["NEXT_PUBLIC_API_BASE_URL"] ?? "http://localhost:4000/api/v1";

/** Same-origin logic preserved from the original placeholder: /health is an
 * infra endpoint, not a versioned business resource, so it lives at
 * /api/health rather than /api/v1/health. */
const HEALTH_URL = API_BASE_URL.replace(/\/v1\/?$/, "/health");

export function useApiHealth(): ApiHealthState {
  const [state, setState] = useState<ApiHealthState>({ phase: "loading" });

  useEffect(() => {
    let cancelled = false;

    fetch(HEALTH_URL)
      .then(async (response) => {
        const body = (await response.json()) as { data?: HealthData; error?: { message: string } };
        if (cancelled) return;
        if (body.data) {
          setState({ phase: body.data.status === "ok" ? "healthy" : "degraded", data: body.data });
        } else {
          setState({ phase: "unreachable", message: body.error?.message ?? "خطای نامشخص" });
        }
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setState({
          phase: "unreachable",
          message: error instanceof Error ? error.message : "امکان اتصال به سرور وجود ندارد",
        });
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}

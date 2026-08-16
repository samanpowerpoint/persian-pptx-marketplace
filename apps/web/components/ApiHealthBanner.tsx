"use client";

import { useApiHealth } from "@/lib/hooks/useApiHealth";

import { Alert } from "./ui/Alert";

export function ApiHealthBanner(): JSX.Element | null {
  const health = useApiHealth();

  if (health.phase === "loading" || health.phase === "healthy") {
    return null;
  }

  return (
    <div className="border-b border-border bg-surface px-4 py-2 sm:px-6 lg:px-8">
      <Alert
        variant="warning"
        title={health.phase === "unreachable" ? "ارتباط با سرور برقرار نشد" : "برخی سرویس‌ها با اختلال مواجه‌اند"}
        className="mx-auto max-w-7xl bg-transparent p-0"
      >
        {health.phase === "unreachable" ? health.message : "تیم فنی در حال بررسی است."}
      </Alert>
    </div>
  );
}

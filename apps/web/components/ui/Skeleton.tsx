import type { HTMLAttributes } from "react";

export function Skeleton({ className = "", ...props }: HTMLAttributes<HTMLDivElement>): JSX.Element {
  return (
    <div
      className={["animate-pulse rounded-md bg-border/60", className].join(" ")}
      aria-hidden="true"
      {...props}
    />
  );
}

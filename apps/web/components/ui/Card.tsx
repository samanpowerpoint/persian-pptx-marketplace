import type { HTMLAttributes } from "react";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  padding?: "none" | "sm" | "md" | "lg";
  interactive?: boolean;
}

const paddingClasses = {
  none: "",
  sm: "p-3",
  md: "p-4",
  lg: "p-6",
};

export function Card({ padding = "md", interactive = false, className = "", ...props }: CardProps): JSX.Element {
  return (
    <div
      className={[
        "rounded-xl border border-border bg-surface-raised shadow-sm",
        interactive && "transition-shadow duration-fast hover:shadow-md",
        paddingClasses[padding],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    />
  );
}

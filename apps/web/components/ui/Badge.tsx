import type { HTMLAttributes } from "react";

type BadgeVariant = "neutral" | "accent" | "success" | "danger";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const variantClasses: Record<BadgeVariant, string> = {
  neutral: "bg-surface text-foreground-muted border border-border",
  accent: "bg-accent-50 text-accent-700 dark:bg-accent-950 dark:text-accent-300",
  success: "bg-success/10 text-success",
  danger: "bg-danger/10 text-danger",
};

export function Badge({ variant = "neutral", className = "", ...props }: BadgeProps): JSX.Element {
  return (
    <span
      className={[
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium",
        variantClasses[variant],
        className,
      ].join(" ")}
      {...props}
    />
  );
}

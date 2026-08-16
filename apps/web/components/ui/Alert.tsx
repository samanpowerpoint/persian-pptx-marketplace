import { AlertCircle, CheckCircle2, Info, XCircle } from "lucide-react";
import type { HTMLAttributes } from "react";

type AlertVariant = "info" | "success" | "warning" | "danger";

export interface AlertProps extends HTMLAttributes<HTMLDivElement> {
  variant?: AlertVariant;
  title?: string;
}

const variantConfig: Record<AlertVariant, { icon: typeof Info; classes: string }> = {
  info: { icon: Info, classes: "bg-accent-50 text-accent-700 dark:bg-accent-950 dark:text-accent-300" },
  success: { icon: CheckCircle2, classes: "bg-success/10 text-success" },
  warning: { icon: AlertCircle, classes: "bg-warning/10 text-warning" },
  danger: { icon: XCircle, classes: "bg-danger/10 text-danger" },
};

export function Alert({ variant = "info", title, className = "", children, ...props }: AlertProps): JSX.Element {
  const { icon: Icon, classes } = variantConfig[variant];

  return (
    <div
      role={variant === "danger" || variant === "warning" ? "alert" : "status"}
      className={["flex gap-3 rounded-lg p-4 text-sm", classes, className].join(" ")}
      {...props}
    >
      <Icon className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
      <div className="flex flex-col gap-0.5">
        {title && <p className="font-medium">{title}</p>}
        {children && <div className="text-sm opacity-90">{children}</div>}
      </div>
    </div>
  );
}

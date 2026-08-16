"use client";

import { forwardRef, useId } from "react";
import type { InputHTMLAttributes, ReactNode } from "react";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, hint, error, startIcon, endIcon, id, className = "", ...props }, ref) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const hintId = hint ? `${inputId}-hint` : undefined;
    const errorId = error ? `${inputId}-error` : undefined;

    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label htmlFor={inputId} className="text-sm font-medium text-foreground">
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {startIcon && (
            <span className="pointer-events-none absolute start-3 flex items-center text-foreground-muted" aria-hidden="true">
              {startIcon}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            aria-invalid={Boolean(error) || undefined}
            aria-describedby={[hintId, errorId].filter(Boolean).join(" ") || undefined}
            className={[
              "h-10 w-full rounded-lg border bg-surface-raised text-sm text-foreground placeholder:text-foreground-muted",
              "transition-colors duration-fast outline-none",
              "focus-visible:border-accent-600 focus-visible:ring-2 focus-visible:ring-accent-600/20",
              error ? "border-danger" : "border-border hover:border-border-strong",
              startIcon ? "ps-9" : "ps-3",
              endIcon ? "pe-9" : "pe-3",
              "disabled:cursor-not-allowed disabled:opacity-50",
              className,
            ].join(" ")}
            {...props}
          />
          {endIcon && (
            <span className="pointer-events-none absolute end-3 flex items-center text-foreground-muted" aria-hidden="true">
              {endIcon}
            </span>
          )}
        </div>
        {hint && !error && (
          <p id={hintId} className="text-xs text-foreground-muted">
            {hint}
          </p>
        )}
        {error && (
          <p id={errorId} className="text-xs text-danger" role="alert">
            {error}
          </p>
        )}
      </div>
    );
  },
);

Input.displayName = "Input";

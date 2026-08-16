"use client";

import { X } from "lucide-react";
import { useEffect, useRef } from "react";
import type { ReactNode } from "react";

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  /** Optional footer, e.g. action buttons. */
  footer?: ReactNode;
}

/**
 * Uses the native `<dialog>` element rather than a hand-rolled overlay:
 * it gives us real focus-trapping, Escape-to-close, and
 * inert-background-content for free, with no extra dependency.
 */
export function Modal({ open, onClose, title, children, footer }: ModalProps): JSX.Element {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onCancel={onClose}
      aria-labelledby="modal-title"
      className={[
        "m-auto max-h-[85vh] w-[calc(100vw-2rem)] max-w-md rounded-xl border border-border bg-surface-raised p-0 shadow-xl",
        "backdrop:bg-gray-950/50",
      ].join(" ")}
      onClick={(event) => {
        // Click on the backdrop (the <dialog> element itself, not its
        // content) closes it — a real click-outside-to-close, not a
        // simulated one layered on top of a plain <div>.
        if (event.target === dialogRef.current) {
          onClose();
        }
      }}
    >
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <h2 id="modal-title" className="text-base font-semibold text-foreground">
          {title}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="بستن"
          className="rounded-md p-1 text-foreground-muted transition-colors hover:bg-surface hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent-600"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
      <div className="max-h-[60vh] overflow-y-auto px-5 py-4 text-sm text-foreground">{children}</div>
      {footer && <div className="flex items-center justify-end gap-2 border-t border-border px-5 py-4">{footer}</div>}
    </dialog>
  );
}

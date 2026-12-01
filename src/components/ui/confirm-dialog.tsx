"use client";

import type { ConfirmDialogProps } from "./types";

export function ConfirmDialog({
  children,
  confirmation,
  onClick,
  ...props
}: ConfirmDialogProps) {
  return (
    <button
      {...props}
      onClick={(event) => {
        if (!confirm(confirmation)) {
          event.preventDefault();
          return;
        }
        onClick?.(event);
      }}
    >
      {children}
    </button>
  );
}

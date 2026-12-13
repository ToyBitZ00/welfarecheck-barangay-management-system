"use client";

import { useEffect, useId } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/primitives";

type CertificateDiscardDialogProps = {
  open: boolean;
  onKeepEditing: () => void;
  onDiscard: () => void;
};

export default function CertificateDiscardDialog({
  open,
  onKeepEditing,
  onDiscard,
}: CertificateDiscardDialogProps) {
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onKeepEditing();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onKeepEditing]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="wc-modal-overlay wc-modal-overlay-nested"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onKeepEditing();
      }}
    >
      <div
        className="wc-modal wc-modal-confirm"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={`${titleId}-desc`}
      >
        <header className="wc-modal-header">
          <div>
            <h2 id={titleId} className="wc-modal-title">
              Discard changes?
            </h2>
            <p id={`${titleId}-desc`} className="wc-modal-subtitle">
              You have unsaved input. Cancel anyway and lose these changes?
            </p>
          </div>
          <button
            type="button"
            className="wc-modal-close"
            aria-label="Keep editing"
            onClick={onKeepEditing}
          >
            <svg
              viewBox="0 0 20 20"
              className="size-5 fill-none stroke-current"
              aria-hidden="true"
            >
              <path
                d="M5 5l10 10M15 5 5 15"
                strokeWidth="1.75"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </header>
        <div className="wc-modal-body">
          <div className="flex flex-row items-center gap-2">
            <Button
              type="button"
              className="wc-btn wc-btn-secondary wc-btn-row"
              onClick={onKeepEditing}
            >
              Keep editing
            </Button>
            <Button
              type="button"
              className="wc-btn wc-btn-danger wc-btn-row"
              onClick={onDiscard}
            >
              Discard
            </Button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

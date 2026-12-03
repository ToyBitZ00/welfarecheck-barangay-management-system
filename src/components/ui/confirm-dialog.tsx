"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { ConfirmDialogProps } from "./types";

export function ConfirmDialog({
  children,
  confirmation,
  onClick,
  type: _type,
  ...props
}: ConfirmDialogProps) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const titleId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const formRef = useRef<HTMLFormElement | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    cancelRef.current?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  function openDialog() {
    formRef.current = triggerRef.current?.form ?? null;
    setOpen(true);
  }

  function closeDialog() {
    setOpen(false);
  }

  function confirmAction(
    event: React.MouseEvent<HTMLButtonElement>
  ) {
    closeDialog();
    onClick?.(event);
    formRef.current?.requestSubmit();
  }

  return (
    <>
      <button
        {...props}
        ref={triggerRef}
        type="button"
        onClick={openDialog}
      >
        {children}
      </button>
      {mounted &&
        open &&
        createPortal(
          <div
            className="wc-modal-overlay"
            role="presentation"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) closeDialog();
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
                    Confirm
                  </h2>
                  <p
                    id={`${titleId}-desc`}
                    className="wc-modal-subtitle"
                  >
                    {confirmation}
                  </p>
                </div>
                <button
                  type="button"
                  className="wc-modal-close"
                  aria-label="Close confirmation"
                  onClick={closeDialog}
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
                <div className="flex flex-row items-center gap-3">
                  <button
                    ref={cancelRef}
                    type="button"
                    className="wc-btn wc-btn-secondary wc-btn-row"
                    onClick={closeDialog}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="wc-btn wc-btn-danger wc-btn-row"
                    onClick={confirmAction}
                  >
                    Confirm
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}

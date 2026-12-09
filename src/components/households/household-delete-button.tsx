"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Button, Input } from "@/components/ui/primitives";
import type { HouseholdDeleteButtonProps } from "./types";

export default function HouseholdDeleteButton({
  action,
  householdId,
  householdNo,
}: HouseholdDeleteButtonProps) {
  const [open, setOpen] = useState(false);
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <>
      <Button
        type="button"
        className="wc-link-action"
        style={{ color: "var(--danger)" }}
        onClick={() => setOpen(true)}
      >
        Delete
      </Button>
      {open && typeof document !== "undefined"
        ? createPortal(
            <div
              className="wc-modal-overlay"
              role="presentation"
              onMouseDown={(event) => {
                if (event.target === event.currentTarget) setOpen(false);
              }}
            >
              <div
                className="wc-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                style={{ width: "min(100%, 28rem)" }}
              >
                <header className="wc-modal-header">
                  <div>
                    <h2 id={titleId} className="wc-modal-title">
                      Delete household
                    </h2>
                    <p className="wc-modal-subtitle">
                      Delete household {householdNo}? This cannot be undone.
                    </p>
                  </div>
                  <button
                    ref={closeRef}
                    type="button"
                    className="wc-modal-close"
                    aria-label="Close delete confirmation"
                    onClick={() => setOpen(false)}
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
                  <form action={action} className="wc-form-stack">
                    <Input type="hidden" name="id" value={householdId} />
                    <div className="flex flex-row items-center gap-2 pt-1">
                      <Button
                        type="submit"
                        className="wc-btn min-w-0 flex-1"
                        style={{
                          background: "var(--danger)",
                          color: "var(--badge-ink-on-dark)",
                        }}
                      >
                        Delete
                      </Button>
                      <Button
                        type="button"
                        onClick={() => setOpen(false)}
                        className="wc-btn wc-btn-secondary min-w-0 flex-1"
                      >
                        Cancel
                      </Button>
                    </div>
                  </form>
                </div>
              </div>
            </div>,
            document.body
          )
        : null}
    </>
  );
}

"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import ResidentDiscardDialog from "./resident-discard-dialog";
import ResidentForm from "./resident-form";
import type { ResidentEditModalProps } from "./types";

export default function ResidentEditModal({
  open,
  onClose,
  action,
  households,
  resident,
}: ResidentEditModalProps) {
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  const [dirty, setDirty] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [openState, setOpenState] = useState(open);
  const boundAction = useMemo(
    () => action.bind(null, resident.id),
    [action, resident.id]
  );

  if (open !== openState) {
    setOpenState(open);
    setDirty(false);
    setConfirmDiscard(false);
  }

  function requestClose() {
    if (dirty) setConfirmDiscard(true);
    else onClose();
  }

  function discardAndClose() {
    setConfirmDiscard(false);
    setDirty(false);
    onClose();
  }

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      if (confirmDiscard) {
        setConfirmDiscard(false);
        return;
      }
      if (dirty) setConfirmDiscard(true);
      else onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, confirmDiscard, dirty, onClose]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <>
      <div
        className="wc-modal-overlay"
        role="presentation"
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) requestClose();
        }}
      >
        <div
          className="wc-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
        >
          <header className="wc-modal-header">
            <div>
              <h2 id={titleId} className="wc-modal-title">
                Edit resident
              </h2>
              <p className="wc-modal-subtitle">
                Update the resident details below, then save.
              </p>
            </div>
            <button
              ref={closeRef}
              type="button"
              className="wc-modal-close"
              aria-label="Close edit resident form"
              onClick={requestClose}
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
            <ResidentForm
              key={resident.id}
              action={boundAction}
              households={households}
              resident={resident}
              onCancel={onClose}
              onDirtyChange={setDirty}
            />
          </div>
        </div>
      </div>
      <ResidentDiscardDialog
        open={confirmDiscard}
        onKeepEditing={() => setConfirmDiscard(false)}
        onDiscard={discardAndClose}
      />
    </>,
    document.body
  );
}

"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import CertificateDiscardDialog from "./certificate-discard-dialog";
import CertificateRequestForm from "./request-form";
import type { CertificateAddModalProps } from "./types";

export default function CertificateAddModal({
  open,
  onClose,
  action,
  residents,
  certificateTypes,
  returnTo,
  selectedResidentId = "",
  error,
}: CertificateAddModalProps) {
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  const [dirty, setDirty] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);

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
      if (event.key === "Escape") {
        if (confirmDiscard) setConfirmDiscard(false);
        else if (dirty) setConfirmDiscard(true);
        else onClose();
      }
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
                New Certificate
              </h2>
              <p className="wc-modal-subtitle">
                Choose the resident and certificate details, then create the
                request.
              </p>
            </div>
            <button
              ref={closeRef}
              type="button"
              className="wc-modal-close"
              aria-label="Close new certificate form"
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
            {error ? (
              <p
                role="alert"
                className="text-base"
                style={{ color: "var(--danger)" }}
              >
                {error}
              </p>
            ) : (
              <CertificateRequestForm
                key={`${open}-${selectedResidentId}`}
                action={action}
                residents={residents}
                certificateTypes={certificateTypes}
                selectedResidentId={selectedResidentId}
                returnTo={returnTo}
                onCancel={onClose}
                onDirtyChange={setDirty}
              />
            )}
          </div>
        </div>
      </div>
      <CertificateDiscardDialog
        open={confirmDiscard}
        onKeepEditing={() => setConfirmDiscard(false)}
        onDiscard={discardAndClose}
      />
    </>,
    document.body
  );
}

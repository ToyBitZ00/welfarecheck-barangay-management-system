"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Button, Input } from "@/components/ui/primitives";
import type { HouseholdAddModalProps } from "./types";

const emptyForm = {
  household_no: "",
  address: "",
  purok: "",
};

export default function HouseholdAddModal({
  open,
  onClose,
  action,
  error,
}: HouseholdAddModalProps) {
  const titleId = useId();
  const discardTitleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  const [values, setValues] = useState(emptyForm);
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  const isDirty =
    values.household_no.trim() !== "" ||
    values.address.trim() !== "" ||
    values.purok.trim() !== "";

  function requestClose() {
    if (isDirty) {
      setConfirmDiscard(true);
      return;
    }
    setValues(emptyForm);
    onClose();
  }

  function discardAndClose() {
    setConfirmDiscard(false);
    setValues(emptyForm);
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
      if (isDirty) {
        setConfirmDiscard(true);
        return;
      }
      setValues(emptyForm);
      onClose();
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, confirmDiscard, isDirty, onClose]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="wc-modal-overlay"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target !== event.currentTarget) return;
        if (confirmDiscard) {
          setConfirmDiscard(false);
          return;
        }
        requestClose();
      }}
    >
      <div
        className="wc-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-hidden={confirmDiscard || undefined}
      >
        <header className="wc-modal-header">
          <div>
            <h2 id={titleId} className="wc-modal-title">
              Add household
            </h2>
            <p className="wc-modal-subtitle">
              Fill out the household details below, then save.
            </p>
          </div>
          <button
            ref={closeRef}
            type="button"
            className="wc-modal-close"
            aria-label="Close add household form"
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
          ) : null}
          <form action={action} className="wc-form-stack">
            <label className="flex flex-col gap-1">
              <span className="sr-only">Household No.</span>
              <Input
                name="household_no"
                placeholder="Household No."
                required
                className="wc-field"
                aria-label="Household number"
                value={values.household_no}
                onChange={(event) =>
                  setValues((current) => ({
                    ...current,
                    household_no: event.target.value,
                  }))
                }
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="sr-only">Address</span>
              <Input
                name="address"
                placeholder="Address"
                required
                className="wc-field"
                aria-label="Address"
                value={values.address}
                onChange={(event) =>
                  setValues((current) => ({
                    ...current,
                    address: event.target.value,
                  }))
                }
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="sr-only">Purok</span>
              <Input
                name="purok"
                placeholder="Purok"
                className="wc-field"
                aria-label="Purok"
                value={values.purok}
                onChange={(event) =>
                  setValues((current) => ({
                    ...current,
                    purok: event.target.value,
                  }))
                }
              />
            </label>
            <div className="flex flex-row items-center gap-3 pt-1">
              <Button
                type="submit"
                className="wc-btn wc-btn-primary min-w-0 flex-1"
              >
                Save
              </Button>
              <Button
                type="button"
                onClick={requestClose}
                className="wc-btn wc-btn-secondary min-w-0 flex-1"
              >
                Cancel
              </Button>
            </div>
          </form>
        </div>
      </div>

      {confirmDiscard ? (
        <div
          className="wc-modal-overlay"
          role="presentation"
          style={{ position: "absolute", inset: 0, zIndex: 2 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setConfirmDiscard(false);
            }
          }}
        >
          <div
            className="wc-modal"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby={discardTitleId}
            style={{ width: "min(100%, 24rem)" }}
          >
            <header className="wc-modal-header">
              <div>
                <h2 id={discardTitleId} className="wc-modal-title">
                  Discard changes?
                </h2>
                <p className="wc-modal-subtitle">
                  You have unsaved input. Cancel will clear the form.
                </p>
              </div>
            </header>
            <div className="wc-modal-body">
              <div className="flex flex-row items-center gap-3">
                <Button
                  type="button"
                  onClick={discardAndClose}
                  className="wc-btn min-w-0 flex-1"
                  style={{
                    background: "var(--danger)",
                    color: "var(--badge-ink-on-dark)",
                  }}
                >
                  Discard
                </Button>
                <Button
                  type="button"
                  onClick={() => setConfirmDiscard(false)}
                  className="wc-btn wc-btn-secondary min-w-0 flex-1"
                >
                  Keep editing
                </Button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>,
    document.body
  );
}

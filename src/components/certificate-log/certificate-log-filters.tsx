"use client";

import Link from "next/link";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Button, Input, Select } from "@/components/ui/primitives";
import type { CertificateLogFiltersProps } from "./types";

const STATUSES = ["pending", "approved", "released", "rejected", "issued"];

type PanelCoords = {
  bottom: number;
  right: number;
};

export default function CertificateLogFilters({
  certificateTypes,
  selectedType,
  selectedStatus,
  from,
  to,
  trailing,
}: CertificateLogFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const panelId = useId();
  const anchorRef = useRef<HTMLSpanElement>(null);
  const hasFilters = !!(selectedType || selectedStatus || from || to);
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<PanelCoords | null>(null);

  function updateFilter(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("page");
    if (value) params.set(key, value);
    else params.delete(key);
    const suffix = params.toString();
    router.replace(suffix ? `${pathname}?${suffix}` : pathname, {
      scroll: false,
    });
  }

  function updateCoords() {
    const anchor = anchorRef.current;
    if (!anchor) return;
    const rect = anchor.getBoundingClientRect();
    // Bottom-align with the filter button so labels sit above, clear of the nav.
    setCoords({
      bottom: Math.max(0, window.innerHeight - rect.bottom),
      right: window.innerWidth - rect.left + 8,
    });
  }

  useLayoutEffect(() => {
    if (!open) return;
    updateCoords();
  }, [open]);

  useEffect(() => {
    if (!open) return;

    function onReposition() {
      updateCoords();
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    function onPointerDown(event: MouseEvent) {
      const target = event.target as Node | null;
      if (!target) return;
      if (anchorRef.current?.contains(target)) return;
      const panel = document.getElementById(panelId);
      if (panel?.contains(target)) return;
      setOpen(false);
    }

    window.addEventListener("resize", onReposition);
    window.addEventListener("scroll", onReposition, true);
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onPointerDown);
    return () => {
      window.removeEventListener("resize", onReposition);
      window.removeEventListener("scroll", onReposition, true);
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, [open, panelId]);

  const panel =
    open && coords && typeof document !== "undefined"
      ? createPortal(
          <div
            id={panelId}
            className="wc-filter-panel"
            data-open="true"
            role="region"
            aria-label="Certificate filters"
            style={{
              bottom: `${coords.bottom}px`,
              right: `${coords.right}px`,
              background: "transparent",
              backgroundColor: "transparent",
              border: "none",
              boxShadow: "none",
              padding: 0,
            }}
          >
            <div
              className="wc-filter-panel-body"
              style={{ background: "transparent", boxShadow: "none" }}
            >
              <div className="flex flex-row flex-nowrap items-end justify-end gap-3 bg-transparent">
                <label className="flex w-[11rem] shrink-0 flex-col gap-1 text-sm font-medium">
                  <span style={{ color: "var(--ink-muted)" }}>Type</span>
                  <Select
                    aria-label="Filter by certificate type"
                    value={selectedType}
                    onChange={(event) =>
                      updateFilter("type", event.target.value)
                    }
                    className="wc-select w-full"
                  >
                    <option value="">All types</option>
                    {certificateTypes.map((type) => (
                      <option key={type.id} value={type.id}>
                        {type.name}
                      </option>
                    ))}
                  </Select>
                </label>
                <label className="flex w-[11rem] shrink-0 flex-col gap-1 text-sm font-medium">
                  <span style={{ color: "var(--ink-muted)" }}>Status</span>
                  <Select
                    aria-label="Filter by status"
                    value={selectedStatus}
                    onChange={(event) =>
                      updateFilter("status", event.target.value)
                    }
                    className="wc-select w-full"
                  >
                    <option value="">All Statuses</option>
                    {STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </Select>
                </label>
                <label className="flex w-[11rem] shrink-0 flex-col gap-1 text-sm font-medium">
                  <span style={{ color: "var(--ink-muted)" }}>Issued from</span>
                  <Input
                    type="date"
                    aria-label="Issued from date"
                    value={from}
                    onChange={(event) =>
                      updateFilter("from", event.target.value)
                    }
                    className="wc-field w-full"
                  />
                </label>
                <label className="flex w-[11rem] shrink-0 flex-col gap-1 text-sm font-medium">
                  <span style={{ color: "var(--ink-muted)" }}>Issued to</span>
                  <Input
                    type="date"
                    aria-label="Issued to date"
                    value={to}
                    onChange={(event) =>
                      updateFilter("to", event.target.value)
                    }
                    className="wc-field w-full"
                  />
                </label>
                {hasFilters ? (
                  <Link
                    href="/dashboard/certificates"
                    className="wc-link-action shrink-0 self-end px-1"
                  >
                    Clear
                  </Link>
                ) : null}
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <div className="flex shrink-0 flex-row flex-nowrap items-center justify-end gap-2">
      <span ref={anchorRef} className="inline-flex shrink-0">
        <Button
          type="button"
          className="wc-btn wc-btn-ink wc-btn-icon shrink-0"
          aria-expanded={open}
          aria-controls={panelId}
          aria-label={open ? "Hide filters" : "Show filters"}
          onClick={() => {
            if (!open) updateCoords();
            setOpen((value) => !value);
          }}
        >
          <svg
            viewBox="0 0 20 20"
            className="size-5 fill-none stroke-current"
            aria-hidden="true"
          >
            <path
              d="M3.5 5.5h13M5.5 10h9M7.5 14.5h5"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
          </svg>
          {hasFilters && !open ? (
            <span className="wc-filter-dot" aria-hidden="true" />
          ) : null}
        </Button>
      </span>

      {trailing ? <div className="w-48 shrink-0">{trailing}</div> : null}
      {panel}
    </div>
  );
}

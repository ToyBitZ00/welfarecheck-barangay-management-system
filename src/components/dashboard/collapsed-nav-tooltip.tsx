"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";

type CollapsedNavTooltipProps = {
  label: string;
  enabled: boolean;
  children: React.ReactNode;
};

function subscribe() {
  return () => {};
}

function useIsClient() {
  return useSyncExternalStore(subscribe, () => true, () => false);
}

export default function CollapsedNavTooltip({
  label,
  enabled,
  children,
}: CollapsedNavTooltipProps) {
  const anchorRef = useRef<HTMLSpanElement | null>(null);
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0 });
  const mounted = useIsClient();

  const updatePosition = useCallback(() => {
    const el = anchorRef.current;
    if (!el) return;
    // Collapsed rail still lays out at expanded width; aim at the visible icon.
    const icon = el.querySelector(".wc-glass-nav-icon");
    const rect = (icon ?? el).getBoundingClientRect();
    setCoords({
      top: rect.top + rect.height / 2,
      left: rect.right + 8,
    });
  }, []);

  const show = useCallback(() => {
    if (!enabled) return;
    updatePosition();
    setOpen(true);
  }, [enabled, updatePosition]);

  const hide = useCallback(() => {
    setOpen(false);
  }, []);

  useEffect(() => {
    if (!open || !enabled) return;
    function onReposition() {
      updatePosition();
    }
    window.addEventListener("scroll", onReposition, true);
    window.addEventListener("resize", onReposition);
    return () => {
      window.removeEventListener("scroll", onReposition, true);
      window.removeEventListener("resize", onReposition);
    };
  }, [open, enabled, updatePosition]);

  const visible = mounted && open && enabled;

  return (
    <>
      <span
        ref={anchorRef}
        className="wc-glass-tooltip-anchor"
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocusCapture={show}
        onBlurCapture={(event) => {
          const next = event.relatedTarget as Node | null;
          if (next && event.currentTarget.contains(next)) return;
          hide();
        }}
      >
        {children}
      </span>
      {visible
        ? createPortal(
            <span
              className="wc-glass-nav-tooltip"
              style={{ top: coords.top, left: coords.left }}
              role="tooltip"
            >
              {label}
              <span className="wc-glass-nav-tooltip-arrow" aria-hidden="true" />
            </span>,
            document.body,
          )
        : null}
    </>
  );
}

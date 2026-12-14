"use client";

import { useEffect, useState } from "react";

/**
 * Visual-only light/dark pill. Theme wiring comes later —
 * this only flips the thumb for UI preview.
 */
export default function ThemeModeToggle({
  collapsed = false,
}: {
  collapsed?: boolean;
}) {
  const [mode, setMode] = useState<"light" | "dark">("light");
  const [animating, setAnimating] = useState(false);
  const prefersReducedMotion = usePrefersReducedMotion();
  const isDark = mode === "dark";

  function toggleMode() {
    setMode((current) => (current === "light" ? "dark" : "light"));
    if (collapsed && !prefersReducedMotion) {
      setAnimating(false);
      // Restart pulse animation on each toggle while collapsed.
      requestAnimationFrame(() => setAnimating(true));
    }
  }

  return (
    <div
      className={[
        "wc-theme-toggle-wrap",
        collapsed ? "wc-theme-toggle-wrap-collapsed" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <button
        type="button"
        className={[
          "wc-theme-toggle",
          isDark ? "wc-theme-toggle-dark" : "wc-theme-toggle-light",
        ].join(" ")}
        aria-label={
          isDark
            ? "Switch to light mode (preview)"
            : "Switch to dark mode (preview)"
        }
        aria-pressed={isDark}
        title={isDark ? "Dark mode" : "Light mode"}
        onClick={toggleMode}
      >
        <span className="wc-theme-toggle-label" aria-hidden={collapsed}>
          {isDark ? "Dark mode" : "Light mode"}
        </span>
        <span className="wc-theme-toggle-track" aria-hidden="true">
          <span
            className={[
              "wc-theme-toggle-thumb",
              animating ? "wc-theme-toggle-thumb-animating" : "",
            ]
              .filter(Boolean)
              .join(" ")}
            onAnimationEnd={() => setAnimating(false)}
          >
            <span className="wc-theme-toggle-icon wc-theme-toggle-icon-sun">
              <IconSun />
            </span>
            <span className="wc-theme-toggle-icon wc-theme-toggle-icon-moon">
              <IconMoon />
            </span>
          </span>
        </span>
      </button>
    </div>
  );
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return reduced;
}

function IconSun() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="4" fill="currentColor" />
      <g
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      >
        <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2" />
        <path d="M5.2 5.2l1.6 1.6M17.2 17.2l1.6 1.6M18.8 5.2l-1.6 1.6M6.8 17.2l-1.6 1.6" />
      </g>
    </svg>
  );
}

function IconMoon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M16.4 13.6A6.6 6.6 0 0 1 10.2 5a6.8 6.8 0 1 0 6.2 8.6Z"
      />
      <path
        fill="currentColor"
        d="M17.8 6.2l.55 1.35 1.35.55-1.35.55-.55 1.35-.55-1.35-1.35-.55 1.35-.55.55-1.35Zm2.9 3.1.35.85.85.35-.85.35-.35.85-.35-.85-.85-.35.85-.35.35-.85Z"
      />
    </svg>
  );
}

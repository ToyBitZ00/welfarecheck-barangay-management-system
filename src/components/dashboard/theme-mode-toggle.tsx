"use client";

import { useState } from "react";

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
  const isDark = mode === "dark";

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
        title={isDark ? "Dark" : "Light"}
        onClick={() =>
          setMode((current) => (current === "light" ? "dark" : "light"))
        }
      >
        <span className="wc-theme-toggle-track" aria-hidden="true">
          <span className="wc-theme-toggle-thumb">
            <span className="wc-theme-toggle-glyph">
              <span className="wc-theme-toggle-icon wc-theme-toggle-icon-sun">
                <IconSun />
              </span>
              <span className="wc-theme-toggle-icon wc-theme-toggle-icon-moon">
                <IconMoon />
              </span>
            </span>
            <span className="wc-theme-toggle-text">
              {isDark ? "Dark" : "Light"}
            </span>
          </span>
        </span>
      </button>
    </div>
  );
}

function IconSun() {
  return (
    <svg
      className="wc-theme-toggle-svg"
      width="12"
      height="12"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="4" fill="currentColor" />
      <g
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      >
        <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2" />
        <path d="M5.05 5.05l1.4 1.4M17.55 17.55l1.4 1.4M18.95 5.05l-1.4 1.4M6.45 17.55l-1.4 1.4" />
      </g>
    </svg>
  );
}

function IconMoon() {
  return (
    <svg
      className="wc-theme-toggle-svg"
      width="12"
      height="12"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      {/* Crescent optically centered in the 24×24 box */}
      <path
        fill="currentColor"
        d="M13 3.05a8.95 8.95 0 1 0 7.9 13.55A7.2 7.2 0 0 1 13 3.05Z"
      />
    </svg>
  );
}

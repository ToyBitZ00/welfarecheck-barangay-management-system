"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import "./login-splash.css";

/** Total sequence ~2.5s (hold then fade). Reduced motion: short fade only. */
const SPLASH_HOLD_MS = 2000;
const SPLASH_FADE_MS = 500;
const SPLASH_HOLD_REDUCED_MS = 280;
const SPLASH_FADE_REDUCED_MS = 220;

export default function LoginSplash() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const wantsSplash = searchParams.get("splash") === "1";
  const [exiting, setExiting] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!wantsSplash || done) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const holdMs = reduce ? SPLASH_HOLD_REDUCED_MS : SPLASH_HOLD_MS;
    const fadeMs = reduce ? SPLASH_FADE_REDUCED_MS : SPLASH_FADE_MS;

    const exitTimer = window.setTimeout(() => setExiting(true), holdMs);
    const doneTimer = window.setTimeout(() => {
      setDone(true);
      const next = new URLSearchParams(searchParams.toString());
      next.delete("splash");
      const query = next.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, {
        scroll: false,
      });
    }, holdMs + fadeMs);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, [done, pathname, router, searchParams, wantsSplash]);

  if (!wantsSplash || done) return null;

  return (
    <div
      className={[
        "wc-login-splash",
        exiting ? "wc-login-splash-exit" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      role="status"
      aria-live="polite"
      aria-label="Welcome to WelfareCheck"
    >
      <div className="wc-login-splash-stage">
        <div className="wc-login-splash-seal-wrap">
          <svg
            className="wc-login-splash-ring"
            viewBox="0 0 120 120"
            aria-hidden="true"
          >
            <circle
              className="wc-login-splash-ring-path"
              cx="60"
              cy="60"
              r="56"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
          </svg>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/barangay-seal.png"
            alt=""
            width={160}
            height={160}
            className="wc-login-splash-seal"
            decoding="async"
          />
        </div>
        <p className="wc-login-splash-welcome">Welcome to WelfareCheck</p>
        <p className="wc-login-splash-place">
          Barangay Buga, San Miguel, Bulacan
        </p>
      </div>
    </div>
  );
}

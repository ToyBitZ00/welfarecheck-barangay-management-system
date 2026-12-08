"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import "./login-splash.css";

export default function LoginSplash() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [phase, setPhase] = useState<"hidden" | "show" | "exit">("hidden");

  useEffect(() => {
    if (searchParams.get("splash") !== "1") return;

    setPhase("show");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const holdMs = reduce ? 350 : 1700;
    const fadeMs = reduce ? 180 : 520;

    const exitTimer = window.setTimeout(() => setPhase("exit"), holdMs);
    const doneTimer = window.setTimeout(() => {
      setPhase("hidden");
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
  }, [pathname, router, searchParams]);

  if (phase === "hidden") return null;

  return (
    <div
      className={[
        "wc-login-splash",
        phase === "exit" ? "wc-login-splash-exit" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      role="status"
      aria-live="polite"
      aria-label="Welcome to WelfareCheck"
    >
      <div className="wc-login-splash-glow" aria-hidden="true" />
      <div className="wc-login-splash-mark">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/assets/barangay-seal.png"
          alt=""
          width={160}
          height={160}
          className="wc-login-splash-seal"
        />
      </div>
      <p className="wc-login-splash-brand">WelfareCheck</p>
      <p className="wc-login-splash-sub">Barangay management</p>
    </div>
  );
}

"use client";

import Image from "next/image";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import "./login-splash.css";

/** Intro hold before handoff (seal + text already animated in). */
const SPLASH_HOLD_MS = 2000;
const SPLASH_TEXT_OUT_MS = 280;
const SPLASH_FLY_MS = 680;
const SPLASH_MERGE_MS = 200;
/** Droplet expand duration — keep in sync with login-splash.css */
const SPLASH_REVEAL_MS = 2800;
const SPLASH_HOLD_REDUCED_MS = 280;
const SPLASH_FADE_REDUCED_MS = 220;

type Phase = "hold" | "textOut" | "fly" | "merge" | "reveal" | "done";

type FlyRect = {
  left: number;
  top: number;
  width: number;
  height: number;
};

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function clearSplashQuery(
  router: ReturnType<typeof useRouter>,
  pathname: string,
  searchParams: URLSearchParams,
) {
  const next = new URLSearchParams(searchParams.toString());
  next.delete("splash");
  const query = next.toString();
  router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
}

/** Measure sidebar seal; force on-screen briefly if the mobile drawer is closed. */
function measureSidebarSeal(): FlyRect | null {
  const target = document.getElementById("wc-sidebar-brand-seal");
  const sidebar = document.getElementById("wc-glass-sidebar");
  if (!target) return null;

  let usedMeasureClass = false;
  if (sidebar) {
    const probe = target.getBoundingClientRect();
    const cx = probe.left + probe.width / 2;
    const cy = probe.top + probe.height / 2;
    const onScreen =
      probe.width > 0 &&
      cx >= 0 &&
      cy >= 0 &&
      cx <= window.innerWidth &&
      cy <= window.innerHeight;
    if (!onScreen) {
      sidebar.classList.add("wc-splash-target-measure");
      usedMeasureClass = true;
    }
  }

  const rect = target.getBoundingClientRect();
  if (usedMeasureClass && sidebar) {
    sidebar.classList.remove("wc-splash-target-measure");
  }

  if (rect.width <= 0 || rect.height <= 0) return null;
  return {
    left: rect.left,
    top: rect.top,
    width: rect.width,
    height: rect.height,
  };
}

function dropletRadiusNeeded(originX: number, originY: number) {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const corners = [
    Math.hypot(originX - 0, originY - 0),
    Math.hypot(originX - w, originY - 0),
    Math.hypot(originX - 0, originY - h),
    Math.hypot(originX - w, originY - h),
  ];
  return Math.max(...corners) + 64;
}

export default function LoginSplash() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const wantsSplash = searchParams.get("splash") === "1";

  const [phase, setPhase] = useState<Phase>("hold");
  /** Set only from timers (async) so lint allows it — short fade vs droplet. */
  const [fadeExit, setFadeExit] = useState(false);
  const [flyFrom, setFlyFrom] = useState<FlyRect | null>(null);
  const [flyTo, setFlyTo] = useState<FlyRect | null>(null);
  const [flying, setFlying] = useState(false);
  const [droplet, setDroplet] = useState({
    x: "50%",
    y: "50%",
    r: "0px",
    soft: "48px",
    max: "0px",
  });

  const sealRef = useRef<HTMLImageElement | null>(null);
  const flyToRef = useRef<FlyRect | null>(null);
  const timersRef = useRef<number[]>([]);
  const finishedRef = useRef(false);

  function queue(ms: number, fn: () => void) {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }

  function finish() {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setPhase("done");
    document
      .getElementById("wc-sidebar-brand-seal")
      ?.classList.remove("wc-splash-logo-receive");
    clearSplashQuery(router, pathname, searchParams);
  }

  useEffect(() => {
    if (!wantsSplash || phase === "done") return;

    const reduce = prefersReducedMotion();
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];

    if (reduce) {
      queue(SPLASH_HOLD_REDUCED_MS, () => {
        setFadeExit(true);
        setPhase("reveal");
      });
      queue(SPLASH_HOLD_REDUCED_MS + SPLASH_FADE_REDUCED_MS, finish);
      return () => {
        timersRef.current.forEach((id) => window.clearTimeout(id));
        timersRef.current = [];
      };
    }

    if (phase === "hold") {
      queue(SPLASH_HOLD_MS, () => setPhase("textOut"));
    } else if (phase === "textOut") {
      queue(SPLASH_TEXT_OUT_MS, () => {
        const fromEl = sealRef.current;
        const to = measureSidebarSeal();
        if (!fromEl || !to) {
          setPhase("reveal");
          return;
        }
        const from = fromEl.getBoundingClientRect();
        const fromRect = {
          left: from.left,
          top: from.top,
          width: from.width,
          height: from.height,
        };
        flyToRef.current = to;
        setFlyFrom(fromRect);
        setFlyTo(to);
        setFlying(false);
        setPhase("fly");
      });
    } else if (phase === "fly") {
      // Fresh measure + start tween in rAF (avoids sync setState-in-effect).
      const raf = window.requestAnimationFrame(() => {
        const fresh = measureSidebarSeal();
        if (fresh) {
          flyToRef.current = fresh;
          setFlyTo(fresh);
        }
        window.requestAnimationFrame(() => setFlying(true));
      });
      queue(SPLASH_FLY_MS, () => setPhase("merge"));
      return () => {
        window.cancelAnimationFrame(raf);
        timersRef.current.forEach((id) => window.clearTimeout(id));
        timersRef.current = [];
      };
    } else if (phase === "merge") {
      // Lock droplet origin on the live sidebar seal before reveal.
      queue(0, () => {
        const land = measureSidebarSeal() ?? flyToRef.current;
        if (!land) return;
        flyToRef.current = land;
        setFlyTo(land);
        const ox = land.left + land.width / 2;
        const oy = land.top + land.height / 2;
        const startR = Math.max(land.width, land.height) / 2;
        setDroplet({
          x: `${ox}px`,
          y: `${oy}px`,
          r: `${startR}px`,
          soft: "28px",
          max: `${dropletRadiusNeeded(ox, oy)}px`,
        });
      });
      queue(SPLASH_MERGE_MS, () => setPhase("reveal"));
    } else if (phase === "reveal") {
      document
        .getElementById("wc-sidebar-brand-seal")
        ?.classList.add("wc-splash-logo-receive");

      // Remeasure logo center, paint origin at logo size, then expand (2 frames).
      const raf = window.requestAnimationFrame(() => {
        const land = measureSidebarSeal() ?? flyToRef.current;
        if (land) {
          flyToRef.current = land;
          const ox = land.left + land.width / 2;
          const oy = land.top + land.height / 2;
          const startR = Math.max(land.width, land.height) / 2;
          const maxR = dropletRadiusNeeded(ox, oy);
          setDroplet({
            x: `${ox}px`,
            y: `${oy}px`,
            r: `${startR}px`,
            soft: "32px",
            max: `${maxR}px`,
          });
          window.requestAnimationFrame(() => {
            setDroplet((d) => ({
              ...d,
              r: d.max || `${maxR}px`,
              soft: "96px",
            }));
          });
        } else {
          setDroplet((d) => ({
            ...d,
            r: d.max || `${Math.hypot(window.innerWidth, window.innerHeight)}px`,
            soft: "96px",
          }));
        }
      });
      queue(SPLASH_REVEAL_MS, finish);
      return () => {
        window.cancelAnimationFrame(raf);
        timersRef.current.forEach((id) => window.clearTimeout(id));
        timersRef.current = [];
      };
    }

    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- phase-driven timers
  }, [phase, wantsSplash, pathname, router, searchParams]);

  if (!wantsSplash || phase === "done") return null;

  const showStage = phase === "hold" || phase === "textOut";
  const showFlyer =
    !fadeExit &&
    Boolean(flyFrom && flyTo) &&
    (phase === "fly" || phase === "merge" || phase === "reveal");
  const landed = flying || phase === "merge" || phase === "reveal";

  const flyerStyle: CSSProperties | undefined =
    flyFrom && flyTo
      ? {
          left: landed ? flyTo.left : flyFrom.left,
          top: landed ? flyTo.top : flyFrom.top,
          width: landed ? flyTo.width : flyFrom.width,
          height: landed ? flyTo.height : flyFrom.height,
        }
      : undefined;

  // Apply origin during merge too so reveal doesn’t flash from viewport center.
  const overlayStyle: CSSProperties | undefined =
    (phase === "merge" || phase === "reveal") && !fadeExit
      ? ({
          "--wc-droplet-x": droplet.x,
          "--wc-droplet-y": droplet.y,
          "--wc-droplet-r": droplet.r,
          "--wc-droplet-soft": droplet.soft,
        } as CSSProperties)
      : undefined;

  return (
    <>
      <div
        className={[
          "wc-login-splash",
          phase === "textOut" ? "wc-login-splash-text-out" : "",
          phase === "fly" || phase === "merge" ? "wc-login-splash-handoff" : "",
          phase === "reveal" && !fadeExit ? "wc-login-splash-reveal" : "",
          phase === "reveal" && fadeExit ? "wc-login-splash-exit" : "",
        ]
          .filter(Boolean)
          .join(" ")}
        style={overlayStyle}
        role="status"
        aria-live="polite"
        aria-label="Welcome to WelfareCheck"
      >
        {showStage ? (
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
              <Image
                ref={sealRef}
                src="/assets/barangay-seal.png"
                alt=""
                width={160}
                height={160}
                className="wc-login-splash-seal"
                sizes="160px"
                priority
              />
            </div>
            <p className="wc-login-splash-welcome">Welcome to WelfareCheck</p>
            <p className="wc-login-splash-place">
              Barangay Buga, San Miguel, Bulacan
            </p>
          </div>
        ) : null}

        {phase === "reveal" && !fadeExit ? (
          <span className="wc-login-splash-meniscus" aria-hidden="true" />
        ) : null}
      </div>

      {/* Sibling of masked cream so the flyer isn’t eaten by the droplet hole */}
      {showFlyer ? (
        <div
          className={[
            "wc-login-splash-flyer",
            phase === "reveal" ? "wc-login-splash-flyer-dissolve" : "",
          ]
            .filter(Boolean)
            .join(" ")}
          style={flyerStyle}
          aria-hidden="true"
        >
          <Image
            src="/assets/barangay-seal.png"
            alt=""
            width={160}
            height={160}
            className={[
              "wc-login-splash-flyer-seal",
              phase === "merge" || phase === "reveal"
                ? "wc-login-splash-flyer-merge"
                : "",
            ]
              .filter(Boolean)
              .join(" ")}
            sizes="160px"
            priority
          />
          <span className="wc-login-splash-flyer-ripple" />
        </div>
      ) : null}
    </>
  );
}

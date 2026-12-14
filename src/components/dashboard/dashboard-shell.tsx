"use client";

import Image from "next/image";
import Link from "next/link";
import { Suspense, useState } from "react";
import { Button } from "@/components/ui/primitives";
import CollapsedNavTooltip from "./collapsed-nav-tooltip";
import { IconLogout } from "./dashboard-nav-icons";
import DashboardNav from "./dashboard-nav";
import LoginSplash from "./login-splash";
import ThemeModeToggle from "./theme-mode-toggle";
import type { DashboardShellProps } from "./types";
import "./dashboard-motion.css";

function initialsFromName(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}

function roleLabel(role: string) {
  return role.charAt(0).toUpperCase() + role.slice(1);
}

export default function DashboardShell({
  children,
  role,
  logout,
  userName,
  navBadges,
}: DashboardShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [pinned, setPinned] = useState(false);

  const expanded = pinned || mobileOpen;
  const displayName = userName?.trim() || "Staff user";

  function closeMobile() {
    setMobileOpen(false);
  }

  return (
    <div
      className={[
        "wc-dash-shell",
        pinned ? "wc-dash-shell-expanded" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <Suspense fallback={null}>
        <LoginSplash />
      </Suspense>
      <button
        type="button"
        className="wc-glass-menu-toggle print:hidden"
        aria-expanded={mobileOpen}
        aria-controls="wc-glass-sidebar"
        onClick={() => setMobileOpen((open) => !open)}
      >
        {mobileOpen ? "Close" : "Menu"}
      </button>

      {mobileOpen ? (
        <button
          type="button"
          className="wc-glass-sidebar-backdrop print:hidden"
          aria-label="Close menu"
          onClick={closeMobile}
        />
      ) : null}

      <aside
        id="wc-glass-sidebar"
        className={[
          "wc-glass-sidebar",
          expanded ? "wc-glass-sidebar-expanded" : "",
          mobileOpen ? "wc-glass-sidebar-open" : "",
          "print:hidden",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        <div className="wc-glass-panel">
          <div className="wc-glass-inner">
            <div className="wc-glass-header">
              <Link
                href="/dashboard"
                className="wc-glass-brand"
                onClick={closeMobile}
              >
                <Image
                  src="/assets/barangay-seal.png"
                  alt=""
                  width={32}
                  height={32}
                  className="wc-glass-brand-seal"
                  sizes="32px"
                  priority
                />
                <span className="wc-glass-brand-text">WelfareCheck</span>
              </Link>

              <button
                type="button"
                className="wc-glass-expand-btn"
                aria-expanded={pinned}
                aria-controls="wc-glass-sidebar"
                aria-label={pinned ? "Collapse sidebar" : "Expand sidebar"}
                onClick={() => setPinned((open) => !open)}
              >
                <svg
                  className="wc-glass-expand-icon"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    d="M9 6l6 6-6 6"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>

            <div className="wc-glass-nav-wrap">
              <DashboardNav
                role={role}
                navBadges={navBadges}
                onNavigate={closeMobile}
                collapsed={!expanded}
              />
            </div>

            <div className="wc-glass-footer">
              <ThemeModeToggle collapsed={!expanded} />

              <div className="wc-glass-account">
                <div
                  className="wc-glass-user"
                  aria-label={`${displayName}, ${role}`}
                >
                  <span className="wc-glass-avatar" aria-hidden="true">
                    {initialsFromName(displayName)}
                  </span>
                  <span className="wc-glass-user-meta">
                    <span className="wc-glass-user-name">{displayName}</span>
                    <span className="wc-glass-user-role">{roleLabel(role)}</span>
                  </span>
                </div>
                <form action={logout} className="wc-glass-logout-form">
                  <CollapsedNavTooltip label="Log out" enabled={!expanded}>
                    <Button
                      type="submit"
                      className="wc-glass-logout"
                      aria-label="Log out"
                      title={expanded ? "Log out" : undefined}
                    >
                      <span className="wc-glass-nav-icon">
                        <IconLogout />
                      </span>
                      <span className="wc-glass-nav-label">Log out</span>
                    </Button>
                  </CollapsedNavTooltip>
                </form>
              </div>
            </div>
          </div>
        </div>
      </aside>

      <div className="wc-dash-main print:p-0">{children}</div>
    </div>
  );
}

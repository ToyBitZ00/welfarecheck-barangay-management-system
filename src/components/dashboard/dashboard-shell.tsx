"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/primitives";
import { IconLogout } from "./dashboard-nav-icons";
import DashboardNav from "./dashboard-nav";
import type { DashboardShellProps } from "./types";

export default function DashboardShell({
  children,
  role,
  logout,
}: DashboardShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hovered, setHovered] = useState(false);

  const expanded = hovered || mobileOpen;

  return (
    <div className="wc-dash-shell">
      <div className="wc-dash-sidebar-rail print:hidden" aria-hidden="true" />

      <button
        type="button"
        className="wc-dash-menu-toggle print:hidden"
        aria-expanded={mobileOpen}
        aria-controls="wc-dash-sidebar"
        onClick={() => setMobileOpen((open) => !open)}
      >
        {mobileOpen ? "Close menu" : "Menu"}
      </button>

      {mobileOpen ? (
        <button
          type="button"
          className="wc-dash-sidebar-backdrop print:hidden"
          aria-label="Close menu"
          onClick={() => setMobileOpen(false)}
        />
      ) : null}

      <aside
        id="wc-dash-sidebar"
        className={[
          "wc-dash-sidebar",
          expanded ? "wc-dash-sidebar-expanded" : "",
          mobileOpen ? "wc-dash-sidebar-open" : "",
          "print:hidden",
        ]
          .filter(Boolean)
          .join(" ")}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <Link
          href="/dashboard"
          className="wc-dash-brand"
          onClick={() => {
            setMobileOpen(false);
            setHovered(false);
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/barangay-seal.png"
            alt=""
            width={44}
            height={44}
            className="wc-dash-brand-seal"
          />
          <span className="wc-dash-brand-text">WelfareCheck</span>
        </Link>

        <div
          className="wc-dash-nav-wrap"
          onClick={() => {
            setMobileOpen(false);
            setHovered(false);
          }}
        >
          <DashboardNav role={role} />
        </div>

        <form action={logout} className="wc-dash-logout-form">
          <Button
            type="submit"
            className="wc-dash-logout"
            aria-label="Log out"
          >
            <IconLogout />
            <span className="wc-dash-nav-label">Log out</span>
          </Button>
        </form>
      </aside>

      <div
        className="wc-dash-main print:p-0"
        onMouseEnter={() => setHovered(false)}
      >
        {children}
      </div>
    </div>
  );
}

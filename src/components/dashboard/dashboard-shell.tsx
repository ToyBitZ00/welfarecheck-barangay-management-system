import Link from "next/link";
import { Button } from "@/components/ui/primitives";
import { IconLogout } from "./dashboard-nav-icons";
import DashboardNav from "./dashboard-nav";
import type { DashboardShellProps } from "./types";

export default function DashboardShell({
  children,
  role,
  logout,
}: DashboardShellProps) {
  return (
    <div className="wc-dash-shell">
      <div className="wc-dash-sidebar-rail print:hidden" aria-hidden="true" />
      <aside className="wc-dash-sidebar print:hidden">
        <Link href="/dashboard" className="wc-dash-brand">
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

        <DashboardNav role={role} />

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

      <div className="wc-dash-main print:p-0">{children}</div>
    </div>
  );
}

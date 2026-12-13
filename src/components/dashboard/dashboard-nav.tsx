"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import CollapsedNavTooltip from "./collapsed-nav-tooltip";
import { iconForLabel } from "./dashboard-nav-icons";
import type { DashboardRole } from "./types";

type NavItem = {
  href: string;
  label: string;
  roles: DashboardRole[];
  match?: (pathname: string) => boolean;
};

type NavSection = {
  category: string;
  items: NavItem[];
};

const ALL_STAFF: DashboardRole[] = [
  "admin",
  "secretary",
  "clerk",
  "captain",
];
const OPS_STAFF: DashboardRole[] = ["admin", "secretary", "captain"];
const SETTINGS_STAFF: DashboardRole[] = ["admin", "secretary"];

const NAV_SECTIONS: NavSection[] = [
  {
    category: "Main",
    items: [
      {
        href: "/dashboard",
        label: "Dashboard",
        roles: ALL_STAFF,
        match: (p) => p === "/dashboard",
      },
    ],
  },
  {
    category: "Records",
    items: [
      { href: "/dashboard/residents", label: "Residents", roles: ALL_STAFF },
      { href: "/dashboard/households", label: "Households", roles: ALL_STAFF },
      { href: "/dashboard/transfers", label: "Transfers", roles: OPS_STAFF },
      { href: "/dashboard/blotter", label: "Blotter", roles: OPS_STAFF },
    ],
  },
  {
    category: "Services",
    items: [
      {
        href: "/dashboard/certificates",
        label: "Certificates",
        roles: ALL_STAFF,
      },
      {
        href: "/dashboard/appointments",
        label: "Appointments",
        roles: ALL_STAFF,
      },
      { href: "/dashboard/programs", label: "Programs", roles: ALL_STAFF },
    ],
  },
  {
    category: "Reports",
    items: [
      { href: "/dashboard/reports", label: "Reports", roles: OPS_STAFF },
    ],
  },
  {
    category: "Settings",
    items: [
      {
        href: "/dashboard/settings/templates",
        label: "Templates",
        roles: SETTINGS_STAFF,
      },
      {
        href: "/dashboard/settings/officials",
        label: "Officials",
        roles: SETTINGS_STAFF,
      },
      {
        href: "/dashboard/settings/blotter-categories",
        label: "Blotter categories",
        roles: SETTINGS_STAFF,
      },
      { href: "/dashboard/users", label: "Users", roles: SETTINGS_STAFF },
      {
        href: "/dashboard/public",
        label: "Public page",
        roles: OPS_STAFF,
      },
    ],
  },
];

function sectionsForRole(role: DashboardRole): NavSection[] {
  return NAV_SECTIONS.map((section) => ({
    category: section.category,
    items: section.items.filter((item) => item.roles.includes(role)),
  })).filter((section) => section.items.length > 0);
}

function isActive(pathname: string, item: NavItem) {
  if (item.match) return item.match(pathname);
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

export default function DashboardNav({
  role,
  navBadges,
  onNavigate,
  collapsed = false,
}: {
  role: DashboardRole;
  navBadges?: Record<string, number>;
  onNavigate?: () => void;
  collapsed?: boolean;
}) {
  const pathname = usePathname();
  const sections = sectionsForRole(role);

  return (
    <nav className="wc-glass-nav" aria-label="Dashboard">
      {sections.map((section, sectionIndex) => (
        <div key={section.category} className="wc-glass-nav-section">
          {sectionIndex > 0 ? (
            <div className="wc-glass-nav-divider" aria-hidden="true" />
          ) : null}
          <p className="wc-glass-nav-category">{section.category}</p>
          <ul className="wc-glass-nav-list">
            {section.items.map((item) => {
              const active = isActive(pathname, item);
              const badge = navBadges?.[item.href];
              return (
                <li key={item.href}>
                  <CollapsedNavTooltip label={item.label} enabled={collapsed}>
                    <Link
                      href={item.href}
                      className={
                        active
                          ? "wc-glass-nav-link wc-glass-nav-link-active"
                          : "wc-glass-nav-link"
                      }
                      aria-label={item.label}
                      title={collapsed ? undefined : item.label}
                      aria-current={active ? "page" : undefined}
                      onClick={() => onNavigate?.()}
                    >
                      <span className="wc-glass-nav-icon">
                        {iconForLabel(item.label)}
                        {typeof badge === "number" && badge > 0 ? (
                          <span
                            className="wc-glass-nav-badge"
                            aria-hidden="true"
                          >
                            {badge > 99 ? "99+" : badge}
                          </span>
                        ) : null}
                      </span>
                      <span className="wc-glass-nav-label">{item.label}</span>
                    </Link>
                  </CollapsedNavTooltip>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

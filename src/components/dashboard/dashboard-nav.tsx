"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { iconForLabel } from "./dashboard-nav-icons";
import type { DashboardRole } from "./types";

type NavItem = {
  href: string;
  label: string;
  match?: (pathname: string) => boolean;
};

type NavSection = {
  category: string;
  items: NavItem[];
};

function buildNavSections(role: DashboardRole): NavSection[] {
  const sections: NavSection[] = [
    {
      category: "Browse",
      items: [
        {
          href: "/dashboard",
          label: "Dashboard",
          match: (p) => p === "/dashboard",
        },
      ],
    },
    {
      category: "Records",
      items: [
        { href: "/dashboard/residents", label: "Residents" },
        { href: "/dashboard/households", label: "Households" },
        { href: "/dashboard/certificates", label: "Certificates" },
      ],
    },
  ];

  if (
    role === "admin" ||
    role === "secretary" ||
    role === "clerk" ||
    role === "captain"
  ) {
    sections.push({
      category: "Services",
      items: [
        { href: "/dashboard/appointments", label: "Appointments" },
        { href: "/dashboard/programs", label: "Programs" },
      ],
    });
  }

  if (role === "admin" || role === "secretary" || role === "captain") {
    sections.push({
      category: "Operations",
      items: [
        { href: "/dashboard/blotter", label: "Blotter" },
        { href: "/dashboard/transfers", label: "Transfers" },
        { href: "/dashboard/reports", label: "Reports" },
        { href: "/dashboard/public", label: "Public page" },
      ],
    });
  }

  if (role === "admin" || role === "secretary") {
    sections.push({
      category: "Settings",
      items: [
        { href: "/dashboard/settings/templates", label: "Templates" },
        { href: "/dashboard/settings/officials", label: "Officials" },
        {
          href: "/dashboard/settings/blotter-categories",
          label: "Blotter categories",
        },
        { href: "/dashboard/users", label: "Users" },
      ],
    });
  }

  return sections;
}

function isActive(pathname: string, item: NavItem) {
  if (item.match) return item.match(pathname);
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

export default function DashboardNav({ role }: { role: DashboardRole }) {
  const pathname = usePathname();
  const sections = buildNavSections(role);

  return (
    <nav className="wc-dash-nav" aria-label="Dashboard">
      {sections.map((section) => (
        <div key={section.category} className="wc-dash-nav-section">
          <p className="wc-dash-nav-category">{section.category}</p>
          <ul className="wc-dash-nav-list">
            {section.items.map((item) => {
              const active = isActive(pathname, item);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={
                      active
                        ? "wc-dash-nav-link wc-dash-nav-link-active"
                        : "wc-dash-nav-link"
                    }
                    aria-label={item.label}
                    aria-current={active ? "page" : undefined}
                    onClick={(e) => {
                      (e.currentTarget as HTMLElement).blur();
                    }}
                  >
                    {iconForLabel(item.label)}
                    <span className="wc-dash-nav-label">{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

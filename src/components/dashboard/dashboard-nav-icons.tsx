import type { ReactNode } from "react";

const s = {
  stroke: "currentColor",
  strokeWidth: 1.35,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  fill: "none",
};

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      className="wc-dash-icon"
      width="22"
      height="22"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

/** 2×2 grid — Dashboard */
export function IconDashboard() {
  return (
    <Icon>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.4" {...s} />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1.4" {...s} />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.4" {...s} />
      <rect x="13.5" y="13.5" width="7" height="7" rx="1.4" {...s} />
    </Icon>
  );
}

/** Three people — Residents */
export function IconResidents() {
  return (
    <Icon>
      <circle cx="12" cy="7.2" r="2.6" {...s} />
      <circle cx="6.2" cy="8.4" r="2" {...s} />
      <circle cx="17.8" cy="8.4" r="2" {...s} />
      <path d="M7.8 19c.8-3 2.4-4.5 4.2-4.5S15.4 16 16.2 19" {...s} />
      <path d="M3.5 18.4c.7-2.4 1.9-3.6 3.5-3.6" {...s} />
      <path d="M20.5 18.4c-.7-2.4-1.9-3.6-3.5-3.6" {...s} />
    </Icon>
  );
}

/** House — Households */
export function IconHouseholds() {
  return (
    <Icon>
      <path d="M3.5 11.2 12 4.3l8.5 6.9" {...s} />
      <path d="M6.2 10.2V19.5h11.6V10.2" {...s} />
      <path d="M10 19.5v-5.2h4v5.2" {...s} />
    </Icon>
  );
}

/** Certificate with ribbon seal */
export function IconCertificates() {
  return (
    <Icon>
      <rect x="5.2" y="3" width="13.6" height="14" rx="1.5" {...s} />
      <path d="M8.2 7.2h7.6M8.2 10.2h7.6M8.2 13.2h4" {...s} />
      <circle cx="15.2" cy="17.6" r="2.3" {...s} />
      <path d="M13.8 19.2 12.8 21.5M16.6 19.2l1 2.3" {...s} />
    </Icon>
  );
}

/** Calendar — Appointments */
export function IconAppointments() {
  return (
    <Icon>
      <rect x="3.5" y="5.2" width="17" height="14.8" rx="2" {...s} />
      <path d="M3.5 9.6h17M8.2 3.5v3.2M15.8 3.5v3.2" {...s} />
      <path d="M8 13h2M12 13h2M16 13h2M8 16.4h2M12 16.4h2" {...s} />
    </Icon>
  );
}

/** Gift box — Programs / ayuda */
export function IconPrograms() {
  return (
    <Icon>
      <rect x="4.2" y="9.2" width="15.6" height="10.6" rx="1.4" {...s} />
      <path d="M12 9.2v10.6M4.2 13.4h15.6" {...s} />
      <path
        d="M12 9.2c-2.4 0-4.2-1.5-4.2-3.2S9.8 3.2 12 5.4c2.2-2.2 4.2-.7 4.2 1S14.4 9.2 12 9.2Z"
        {...s}
      />
    </Icon>
  );
}

/** Megaphone — Blotter */
export function IconBlotter() {
  return (
    <Icon>
      <path
        d="M4.5 14.2c1.2 0 2.4-.4 3.4-1.1l9.4-5.8v8.2l-9.4-5.8A6.2 6.2 0 0 1 4.5 14.2Z"
        {...s}
      />
      <path d="M17.3 7.3v8.2" {...s} />
      <path d="M7.9 13.1v4.2c0 .8-.7 1.5-1.5 1.5h-.4" {...s} />
      <path d="M19.2 9.2c.7.8 1.1 1.8 1.1 2.8s-.4 2-1.1 2.8" {...s} />
    </Icon>
  );
}

/** Opposite arrows — Transfers */
export function IconTransfers() {
  return (
    <Icon>
      <path d="M4.5 8.2h13" {...s} />
      <path d="M14.2 5.2 17.8 8.2 14.2 11.2" {...s} />
      <path d="M19.5 15.8H6.5" {...s} />
      <path d="M9.8 12.8 6.2 15.8 9.8 18.8" {...s} />
    </Icon>
  );
}

/** Bar chart — Reports */
export function IconReports() {
  return (
    <Icon>
      <rect x="3.5" y="3.5" width="17" height="17" rx="2" {...s} />
      <path d="M7.5 16V12.2M12 16V8.5M16.5 16v-5" {...s} />
    </Icon>
  );
}

/** Globe — Public page */
export function IconPublicPage() {
  return (
    <Icon>
      <circle cx="12" cy="12" r="8.2" {...s} />
      <path d="M3.8 12h16.4" {...s} />
      <path
        d="M12 3.8c2.5 2.5 3.7 5.1 3.7 8.2s-1.2 5.7-3.7 8.2c-2.5-2.5-3.7-5.1-3.7-8.2s1.2-5.7 3.7-8.2Z"
        {...s}
      />
    </Icon>
  );
}

/** Lined form — Templates */
export function IconTemplates() {
  return (
    <Icon>
      <rect x="5" y="3.5" width="14" height="17" rx="1.6" {...s} />
      <path d="M8.2 8h7.6M8.2 12h7.6M8.2 16h5.2" {...s} />
    </Icon>
  );
}

/** Officials / community group */
export function IconOfficials() {
  return (
    <Icon>
      <circle cx="12" cy="7" r="2.5" {...s} />
      <circle cx="6.5" cy="8.2" r="1.9" {...s} />
      <circle cx="17.5" cy="8.2" r="1.9" {...s} />
      <path d="M8.2 18.8c.7-2.8 2.2-4.2 3.8-4.2s3.1 1.4 3.8 4.2" {...s} />
      <path d="M4.2 18.2c.6-2.2 1.7-3.3 3-3.3M19.8 18.2c-.6-2.2-1.7-3.3-3-3.3" {...s} />
    </Icon>
  );
}

/** Bulleted list — Blotter categories */
export function IconBlotterCategories() {
  return (
    <Icon>
      <path d="M10 6.5h9.5M10 12h9.5M10 17.5h9.5" {...s} />
      <circle cx="6.2" cy="6.5" r="1.35" {...s} />
      <circle cx="6.2" cy="12" r="1.35" {...s} />
      <circle cx="6.2" cy="17.5" r="1.35" {...s} />
    </Icon>
  );
}

/** Users admin */
export function IconUsers() {
  return (
    <Icon>
      <circle cx="12" cy="8" r="3.1" {...s} />
      <path d="M5.2 19c1.4-3.5 3.6-5.2 6.8-5.2s5.4 1.7 6.8 5.2" {...s} />
    </Icon>
  );
}

/** Gear — settings-style fallback */
export function IconSettings() {
  return (
    <Icon>
      <circle cx="12" cy="12" r="3" {...s} />
      <path
        d="M12 3.5v2.2M12 18.3v2.2M4.8 6.6l1.6 1.6M17.6 15.8l1.6 1.6M3.5 12h2.2M18.3 12h2.2M4.8 17.4l1.6-1.6M17.6 8.2l1.6-1.6"
        {...s}
      />
    </Icon>
  );
}

/** Door exit — Log out */
export function IconLogout() {
  return (
    <Icon>
      <path
        d="M13 4.5h5a1.5 1.5 0 0 1 1.5 1.5v12A1.5 1.5 0 0 1 18 19.5h-5"
        {...s}
      />
      <path d="M10.5 12H4M7.2 8.8 3.8 12l3.4 3.2" {...s} />
    </Icon>
  );
}

export function iconForLabel(label: string) {
  switch (label) {
    case "Dashboard":
      return <IconDashboard />;
    case "Residents":
      return <IconResidents />;
    case "Households":
      return <IconHouseholds />;
    case "Certificates":
      return <IconCertificates />;
    case "Appointments":
      return <IconAppointments />;
    case "Programs":
      return <IconPrograms />;
    case "Blotter":
      return <IconBlotter />;
    case "Transfers":
      return <IconTransfers />;
    case "Reports":
      return <IconReports />;
    case "Public page":
      return <IconPublicPage />;
    case "Templates":
      return <IconTemplates />;
    case "Officials":
      return <IconOfficials />;
    case "Blotter categories":
      return <IconBlotterCategories />;
    case "Users":
      return <IconUsers />;
    default:
      return <IconSettings />;
  }
}

export function LogoutIcon() {
  return <IconLogout />;
}

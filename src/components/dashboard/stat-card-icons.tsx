import type { ReactNode } from "react";
import type { DashboardStats } from "./types";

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
      className="wc-stat-icon-svg"
      width="74"
      height="74"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

function IconResidents() {
  return (
    <Icon>
      <circle cx="12" cy="8" r="4" {...s} />
      <path d="M4.5 21c1.6-4.8 4.2-7.2 7.5-7.2S17.9 16.2 19.5 21" {...s} />
    </Icon>
  );
}

function IconVoters() {
  return (
    <Icon>
      <rect x="5" y="3.5" width="14" height="17" rx="1.6" {...s} />
      <path d="M9 11.2 11.1 13.4 15.2 9" {...s} />
    </Icon>
  );
}

function IconPwd() {
  return (
    <Icon>
      <circle cx="14" cy="5.5" r="1.8" {...s} />
      <path d="M14 7.5v4.2l3.2 2.2" {...s} />
      <circle cx="9.2" cy="16.8" r="3.2" {...s} />
      <path d="M12.2 15.2h4.6l1.4 3.2" {...s} />
    </Icon>
  );
}

function IconSoloParent() {
  return (
    <Icon>
      <circle cx="9.5" cy="7" r="2.4" {...s} />
      <path d="M5.2 18.5c.9-3.2 2.5-4.8 4.3-4.8s3.4 1.6 4.3 4.8" {...s} />
      <circle cx="16.8" cy="11.2" r="1.7" {...s} />
      <path d="M14.2 18.5c.5-1.8 1.4-2.7 2.6-2.7s2.1.9 2.6 2.7" {...s} />
    </Icon>
  );
}

function IconSenior() {
  return (
    <Icon>
      <circle cx="12" cy="7" r="2.5" {...s} />
      <path d="M7.2 19c1-3.4 2.8-5.1 4.8-5.1s3.8 1.7 4.8 5.1" {...s} />
      <path d="M16.5 12.5v6.2M16.5 18.7l1.6 1.3" {...s} />
    </Icon>
  );
}

function IconFourPs() {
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

function IconHouseholds() {
  return (
    <Icon>
      <path d="M3.5 11.2 12 4.3l8.5 6.9" {...s} />
      <path d="M6.2 10.2V19.5h11.6V10.2" {...s} />
      <path d="M10 19.5v-5.2h4v5.2" {...s} />
    </Icon>
  );
}

function IconCertPending() {
  return (
    <Icon>
      <rect x="5.2" y="3" width="13.6" height="14" rx="1.5" {...s} />
      <path d="M8.2 7.2h7.6M8.2 10.2h5.2" {...s} />
      <circle cx="16.2" cy="17.2" r="3.2" {...s} />
      <path d="M16.2 15.6v1.8l1.1.8" {...s} />
    </Icon>
  );
}

function IconCertIssued() {
  return (
    <Icon>
      <rect x="5.2" y="3" width="13.6" height="14" rx="1.5" {...s} />
      <path d="M8.2 7.2h7.6M8.2 10.2h5.2" {...s} />
      <circle cx="16.2" cy="17.2" r="3.2" {...s} />
      <path d="M14.8 17.2 15.9 18.3 17.8 16.2" {...s} />
    </Icon>
  );
}

function IconBlotter() {
  return (
    <Icon>
      <path
        d="M4.5 14.2c1.2 0 2.4-.4 3.4-1.1l9.4-5.8v8.2l-9.4-5.8A6.2 6.2 0 0 1 4.5 14.2Z"
        {...s}
      />
      <path d="M17.3 7.3v8.2" {...s} />
      <path d="M7.9 13.1v4.2c0 .8-.7 1.5-1.5 1.5h-.4" {...s} />
    </Icon>
  );
}

const STAT_ICONS: Record<keyof DashboardStats, () => ReactNode> = {
  residents_total: IconResidents,
  voters: IconVoters,
  pwd: IconPwd,
  solo_parent: IconSoloParent,
  senior: IconSenior,
  four_ps: IconFourPs,
  households: IconHouseholds,
  certificates_pending: IconCertPending,
  certificates_issued_month: IconCertIssued,
  blotter_open: IconBlotter,
};

export function StatCardIcon({
  statKey,
}: {
  statKey: keyof DashboardStats;
}) {
  const Render = STAT_ICONS[statKey];
  if (!Render) return null;
  return <span className="wc-stat-icon">{Render()}</span>;
}

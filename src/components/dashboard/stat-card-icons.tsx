import type { ReactNode } from "react";
import type { DashboardStats } from "./types";

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      className="wc-stat-icon-svg"
      width="64"
      height="64"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

/** Three-person group (Material groups) */
function IconResidents() {
  return (
    <Icon>
      <path d="M12 12.75c1.63 0 3.07.39 4.24.9 1.08.48 1.76 1.56 1.76 2.73V18H6v-1.61c0-1.18.68-2.26 1.76-2.73 1.17-.52 2.61-.91 4.24-.91zM4 13c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm1.13 1.1c-.37-.06-.74-.1-1.13-.1-.99 0-1.93.21-2.78.58A2.01 2.01 0 0 0 0 16.43V18h4.5v-1.61c0-.83.23-1.61.63-2.29zM20 13c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm4 3.43c0-.81-.48-1.53-1.22-1.85A6.95 6.95 0 0 0 20 14c-.39 0-.76.04-1.13.1.4.68.63 1.46.63 2.29V18H24v-1.57zM12 6c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3z" />
    </Icon>
  );
}

/** Ballot / clipboard check */
function IconVoters() {
  return (
    <Icon>
      <path d="M19 3h-4.18C14.4 1.84 13.3 1 12 1s-2.4.84-2.82 2H5c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2Zm-7 0c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1Zm-2 14-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8Z" />
    </Icon>
  );
}

/** Accessible / wheelchair */
function IconPwd() {
  return (
    <Icon>
      <circle cx="12" cy="4.5" r="2" />
      <path d="M19 13v-2c-1.54.02-3.09-.75-4.07-1.83l-1.29-1.43c-.17-.19-.38-.34-.61-.45-.01 0-.01-.01-.02-.01H13c-.35-.2-.75-.3-1.19-.26C10.76 7.11 10 8.04 10 9.09V15c0 1.1.9 2 2 2h5v5h2v-5.5c0-1.1-.9-2-2-2h-3v-3.45c1.29 1.07 3.25 1.94 5 1.95Zm-6.17 5c-.41 1.16-1.52 2-2.83 2-1.66 0-3-1.34-3-3 0-1.31.84-2.41 2-2.83V12.1c-2.28.46-4 2.48-4 4.9 0 2.76 2.24 5 5 5 2.42 0 4.44-1.72 4.9-4h-2.07Z" />
    </Icon>
  );
}

/** Adult + child (Material escalator_warning) */
function IconSoloParent() {
  return (
    <Icon>
      <path d="M6.5 2c1.1 0 2 .9 2 2s-.9 2-2 2-2-.9-2-2 .9-2 2-2zm9 7.5c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5S17.83 8 17 8s-1.5.67-1.5 1.5zm3 2.5h-2.84c-.58.01-1.14.32-1.45.86l-.92 1.32L9.72 8a2.02 2.02 0 0 0-1.71-1H5c-1.1 0-2 .9-2 2v6h1.5v7h5V11.61L12.03 16h2.2l.77-1.1V22h4v-5h1v-3.5c0-.82-.67-1.5-1.5-1.5z" />
    </Icon>
  );
}

/** Elder with cane (Material elderly) */
function IconSenior() {
  return (
    <Icon>
      <path d="M13.5 5.5c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm6.5 7V23h-1V12.5c0-.28-.22-.5-.5-.5s-.5.22-.5.5v1h-1v-.69a6.02 6.02 0 0 1-3.51-2.52c-.31.87-.49 1.78-.49 2.71 0 .23.02.46.03.69L15 16.5V23h-2v-5l-1.78-2.54L11 19l-3 4-1.6-1.2L9 18.33V13c0-1.15.18-2.29.5-3.39l-1.5.85V14H6V9.3l5.4-3.07v.01a2 2 0 0 1 1.94.03c.36.21.63.51.8.85l.79 1.67A3.987 3.987 0 0 0 18.5 11c.83 0 1.5.67 1.5 1.5z" />
    </Icon>
  );
}

/** Heart / 4Ps aid */
function IconFourPs() {
  return (
    <Icon>
      <path d="M12 21.35 10.55 20.03C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35Z" />
    </Icon>
  );
}

/** Home */
function IconHouseholds() {
  return (
    <Icon>
      <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />
    </Icon>
  );
}

/** Pending certificate / schedule */
function IconCertPending() {
  return (
    <Icon>
      <path d="M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6Zm2 16H8v-2h8v2Zm0-4H8v-2h8v2Zm-3-5V3.5L18.5 9H13Z" />
      <circle cx="17.5" cy="18.5" r="4" />
      <path
        d="M17.5 16.4v2.2l1.4.9"
        fill="none"
        stroke="var(--surface)"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Icon>
  );
}

/** Issued certificate / task done */
function IconCertIssued() {
  return (
    <Icon>
      <path d="M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6Zm2 16H8v-2h8v2Zm0-4H8v-2h8v2Zm-3-5V3.5L18.5 9H13Z" />
      <circle cx="17.5" cy="18.5" r="4" />
      <path
        d="M15.7 18.5 16.9 19.7 19.3 17.2"
        fill="none"
        stroke="var(--surface)"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Icon>
  );
}

/** Megaphone / blotter */
function IconBlotter() {
  return (
    <Icon>
      <path d="M20 6.5 10.5 9.2V16l9.5 2.7c.9.25 1.75-.42 1.75-1.35V7.85c0-.93-.85-1.6-1.75-1.35ZM4.5 9.5H8v6.2H4.5c-.83 0-1.5-.67-1.5-1.5v-3.2c0-.83.67-1.5 1.5-1.5Zm4 6.2 2 3.3c.35.58 1.15.7 1.65.25l.35-.3c.4-.35.45-.95.1-1.35L10.5 15.7v0Z" />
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

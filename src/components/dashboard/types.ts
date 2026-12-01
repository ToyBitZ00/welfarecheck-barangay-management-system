export type DashboardRole =
  | "admin"
  | "secretary"
  | "clerk"
  | "captain"
  | "resident";

export type DashboardShellProps = {
  children: React.ReactNode;
  role: DashboardRole;
  logout: () => Promise<void>;
};

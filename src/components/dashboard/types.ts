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

export type DashboardStats = {
  residents_total: number;
  voters: number;
  pwd: number;
  solo_parent: number;
  four_ps: number;
  senior: number;
  households: number;
  certificates_pending: number;
  certificates_issued_month: number;
  blotter_open: number | null;
};

export type DashboardStatCard = {
  key: keyof DashboardStats;
  label: string;
  value: number;
  href: string;
};

export type PendingCertificateRow = {
  id: string;
  resident_name: string;
  type_name: string;
  created_at: string;
};

export type RecentBlotterRow = {
  id: string;
  entry_no: string;
  entry_type: string;
  status: string;
  incident_at: string;
};

export type DashboardQuickAction = {
  label: string;
  href: string;
  external?: boolean;
};

export type DashboardHomeViewProps = {
  role: DashboardRole;
  stats: DashboardStats | null;
  statCards: DashboardStatCard[];
  pendingCertificates: PendingCertificateRow[];
  recentBlotter: RecentBlotterRow[] | null;
  quickActions: DashboardQuickAction[];
  error?: string;
};

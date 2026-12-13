import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { getCurrentRole } from "@/lib/auth/roles";
import DashboardHomeView from "@/components/dashboard/dashboard-home-view";
import {
  DashboardTableSectionSkeleton,
  StatCardsSkeleton,
} from "@/components/dashboard/dashboard-home-skeleton";
import PendingCertificatesList from "@/components/dashboard/pending-certificates-list";
import QuickActions from "@/components/dashboard/quick-actions";
import RecentBlotterList from "@/components/dashboard/recent-blotter-list";
import StatCards from "@/components/dashboard/stat-cards";
import { EmptyState, PageHeader } from "@/components/ui/primitives";
import type {
  DashboardQuickAction,
  DashboardRole,
  DashboardStatCard,
  DashboardStats,
  PendingCertificateRow,
  RecentBlotterRow,
} from "@/components/dashboard/types";

function manilaDateParts(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const part = (type: string) =>
    parts.find((item) => item.type === type)?.value ?? "";
  return {
    year: part("year"),
    month: part("month"),
    day: part("day"),
  };
}

function buildStatCards(stats: DashboardStats): DashboardStatCard[] {
  const { year, month, day } = manilaDateParts();
  const monthStart = `${year}-${month}-01`;
  const today = `${year}-${month}-${day}`;

  const cards: Array<DashboardStatCard | null> = [
    {
      key: "residents_total",
      label: "Total residents",
      value: stats.residents_total,
      href: "/dashboard/residents?status=active",
    },
    {
      key: "voters",
      label: "Registered voters",
      value: stats.voters,
      href: "/dashboard/residents?sector=voter&status=active",
    },
    {
      key: "pwd",
      label: "PWD",
      value: stats.pwd,
      href: "/dashboard/residents?sector=pwd&status=active",
    },
    {
      key: "solo_parent",
      label: "Solo parent",
      value: stats.solo_parent,
      href: "/dashboard/residents?sector=solo_parent&status=active",
    },
    {
      key: "senior",
      label: "Senior",
      value: stats.senior,
      href: "/dashboard/residents?sector=senior&status=active",
    },
    {
      key: "four_ps",
      label: "4Ps",
      value: stats.four_ps,
      href: "/dashboard/residents?sector=4ps&status=active",
    },
    {
      key: "households",
      label: "Households",
      value: stats.households,
      href: "/dashboard/households",
    },
    {
      key: "certificates_pending",
      label: "Certificates pending",
      value: stats.certificates_pending,
      href: "/dashboard/certificates?status=pending",
    },
    {
      key: "certificates_issued_month",
      label: "Certificates issued this month",
      value: stats.certificates_issued_month,
      href: `/dashboard/certificates?from=${monthStart}&to=${today}`,
    },
    stats.blotter_open === null
      ? null
      : {
          key: "blotter_open",
          label: "Open blotter cases",
          value: stats.blotter_open,
          href: "/dashboard/blotter?type=formal_complaint",
        },
  ];

  return cards.filter((card): card is DashboardStatCard => card !== null);
}

function buildQuickActions(role: DashboardRole): DashboardQuickAction[] {
  if (role === "admin" || role === "secretary") {
    return [
      { label: "New Certificate", href: "/dashboard/certificates/new" },
      {
        label: "New Blotter",
        href: "/dashboard/blotter/new",
        external: true,
      },
      {
        label: "Appointments",
        href: "/dashboard/appointments?status=pending",
      },
      {
        label: "Find Resident",
        href: "/dashboard/residents?focus=search",
      },
    ];
  }
  if (role === "clerk") {
    return [
      { label: "New Certificate", href: "/dashboard/certificates/new" },
      {
        label: "Appointments",
        href: "/dashboard/appointments?status=pending",
      },
      {
        label: "Find Resident",
        href: "/dashboard/residents?focus=search",
      },
    ];
  }
  if (role === "captain") {
    return [
      {
        label: "Pending approvals",
        href: "/dashboard/certificates?status=pending",
      },
      {
        label: "Appointments",
        href: "/dashboard/appointments",
      },
    ];
  }
  return [];
}

function parseStats(data: unknown): DashboardStats | null {
  if (!data || typeof data !== "object") return null;
  const row = data as Record<string, unknown>;
  const numberKeys = [
    "residents_total",
    "voters",
    "pwd",
    "solo_parent",
    "four_ps",
    "senior",
    "households",
    "certificates_pending",
    "certificates_issued_month",
  ] as const;

  for (const key of numberKeys) {
    if (typeof row[key] !== "number") return null;
  }

  const blotter =
    row.blotter_open === null
      ? null
      : typeof row.blotter_open === "number"
        ? row.blotter_open
        : null;
  if (row.blotter_open !== null && blotter === null) return null;

  return {
    residents_total: row.residents_total as number,
    voters: row.voters as number,
    pwd: row.pwd as number,
    solo_parent: row.solo_parent as number,
    four_ps: row.four_ps as number,
    senior: row.senior as number,
    households: row.households as number,
    certificates_pending: row.certificates_pending as number,
    certificates_issued_month: row.certificates_issued_month as number,
    blotter_open: blotter,
  };
}

async function DashboardStatsSection() {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_dashboard_stats");
  if (error) {
    return (
      <p role="alert" className="text-sm text-danger">
        {error.message}
      </p>
    );
  }
  const stats = parseStats(data);
  if (!stats) {
    return (
      <EmptyState className="wc-dash-empty-panel">
        Dashboard stats are unavailable.
      </EmptyState>
    );
  }
  return <StatCards cards={buildStatCards(stats)} />;
}

async function PendingCertificatesSection() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("certificates")
    .select(
      "id, created_at, residents(first_name, last_name), certificate_types(name)"
    )
    .eq("status", "pending")
    .order("created_at", { ascending: false })
    .limit(5);

  if (error) {
    return (
      <p role="alert" className="text-sm text-danger">
        {error.message}
      </p>
    );
  }

  const pendingCertificates: PendingCertificateRow[] = (data ?? []).map(
    (row) => {
      const resident = Array.isArray(row.residents)
        ? row.residents[0]
        : row.residents;
      const certType = Array.isArray(row.certificate_types)
        ? row.certificate_types[0]
        : row.certificate_types;
      const first = resident?.first_name ?? "";
      const last = resident?.last_name ?? "";
      return {
        id: row.id,
        resident_name: `${first} ${last}`.trim() || "—",
        type_name: certType?.name ?? "—",
        created_at: row.created_at,
      };
    }
  );

  return <PendingCertificatesList rows={pendingCertificates} />;
}

async function RecentBlotterSection() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("blotter_entries")
    .select("id, entry_no, entry_type, status, incident_at")
    .is("archived_at", null)
    .order("created_at", { ascending: false })
    .limit(5);

  if (error) {
    return (
      <p role="alert" className="text-sm text-danger">
        {error.message}
      </p>
    );
  }

  const rows: RecentBlotterRow[] = (data ?? []).map((row) => ({
    id: row.id,
    entry_no: row.entry_no,
    entry_type: row.entry_type,
    status: row.status,
    incident_at: row.incident_at,
  }));

  return <RecentBlotterList rows={rows} />;
}

export default async function DashboardHomePage() {
  const role = await getCurrentRole();
  if (!role || role === "resident") {
    return (
      <DashboardHomeView
        role="resident"
        stats={null}
        statCards={[]}
        pendingCertificates={[]}
        recentBlotter={null}
        quickActions={[]}
        error="Not authorized."
      />
    );
  }

  const canReadBlotter = ["admin", "secretary", "captain"].includes(role);

  return (
    <div className="wc-dash-home">
      <header className="wc-dash-home-header">
        <PageHeader title="Dashboard" titleClassName="wc-dash-page-title" />
        <p className="wc-dash-page-subtitle">
          Overview and analytics of barangay data and activities.
        </p>
      </header>

      <Suspense fallback={<StatCardsSkeleton />}>
        <DashboardStatsSection />
      </Suspense>

      <QuickActions actions={buildQuickActions(role)} />

      <Suspense
        fallback={
          <DashboardTableSectionSkeleton titleWidth="18rem" columns={3} />
        }
      >
        <PendingCertificatesSection />
      </Suspense>

      {canReadBlotter ? (
        <Suspense
          fallback={
            <DashboardTableSectionSkeleton titleWidth="12rem" columns={4} />
          }
        >
          <RecentBlotterSection />
        </Suspense>
      ) : null}
    </div>
  );
}

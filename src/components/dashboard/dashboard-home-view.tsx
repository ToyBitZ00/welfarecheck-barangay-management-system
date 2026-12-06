import { EmptyState, PageHeader } from "@/components/ui/primitives";
import PendingCertificatesList from "./pending-certificates-list";
import QuickActions from "./quick-actions";
import RecentBlotterList from "./recent-blotter-list";
import StatCards from "./stat-cards";
import type { DashboardHomeViewProps } from "./types";

export default function DashboardHomeView({
  stats,
  statCards,
  pendingCertificates,
  recentBlotter,
  quickActions,
  error,
}: DashboardHomeViewProps) {
  return (
    <div className="wc-dash-home">
      <header className="wc-dash-home-header">
        <PageHeader title="Dashboard" titleClassName="wc-dash-page-title" />
        <p className="wc-dash-page-subtitle">
          Overview and analytics of barangay data and activities.
        </p>
      </header>

      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}

      {!error && !stats && (
        <EmptyState className="wc-dash-empty-panel">
          Dashboard stats are unavailable.
        </EmptyState>
      )}

      {stats && <StatCards cards={statCards} />}

      <QuickActions actions={quickActions} />

      <PendingCertificatesList rows={pendingCertificates} />

      {recentBlotter && <RecentBlotterList rows={recentBlotter} />}
    </div>
  );
}

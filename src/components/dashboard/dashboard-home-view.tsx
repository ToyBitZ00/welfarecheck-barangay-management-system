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
    <div className="space-y-8">
      <PageHeader title="Dashboard" titleClassName="text-2xl font-semibold" />

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}

      {!error && !stats && (
        <EmptyState className="text-sm text-gray-600">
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

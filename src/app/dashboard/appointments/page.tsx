import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentRole } from "@/lib/auth/roles";
import AppointmentListView from "@/components/appointments/appointment-list-view";
import type {
  AppointmentListRow,
  AppointmentPreferredTime,
  AppointmentStatus,
} from "@/components/appointments/types";

const statuses = [
  "pending",
  "confirmed",
  "completed",
  "cancelled",
  "no_show",
] as const;

const READ_ROLES = ["admin", "secretary", "clerk", "captain"] as const;

export default async function AppointmentsDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    status?: string;
    from?: string;
    to?: string;
  }>;
}) {
  const role = await getCurrentRole();
  if (!role || !READ_ROLES.includes(role as (typeof READ_ROLES)[number])) {
    redirect("/dashboard");
  }

  const { q, status, from, to } = await searchParams;
  const query = (q ?? "").trim();
  const validStatus = statuses.includes(status as (typeof statuses)[number])
    ? (status as AppointmentStatus)
    : "";
  const dateFrom = (from ?? "").trim();
  const dateTo = (to ?? "").trim();

  const supabase = await createClient();
  let appointmentsQuery = supabase
    .from("appointments")
    .select(
      "id, requester_name, document_label, preferred_date, preferred_time, status, scheduled_at, certificate_types(name)"
    )
    .order("preferred_date", { ascending: false })
    .order("created_at", { ascending: false });

  if (validStatus) {
    appointmentsQuery = appointmentsQuery.eq("status", validStatus);
  }
  if (dateFrom) {
    appointmentsQuery = appointmentsQuery.gte("preferred_date", dateFrom);
  }
  if (dateTo) {
    appointmentsQuery = appointmentsQuery.lte("preferred_date", dateTo);
  }
  if (query) {
    const term = query.replace(/[,()%]/g, "").trim();
    if (term) {
      appointmentsQuery = appointmentsQuery.or(
        `requester_name.ilike.%${term}%,document_label.ilike.%${term}%,purpose.ilike.%${term}%`
      );
    }
  }

  const { data } = await appointmentsQuery;

  const appointments: AppointmentListRow[] = (data ?? []).map((row) => {
    const typeJoin = row.certificate_types as
      | { name: string }
      | { name: string }[]
      | null;
    const typeName = Array.isArray(typeJoin)
      ? (typeJoin[0]?.name ?? null)
      : (typeJoin?.name ?? null);

    return {
      id: row.id,
      requester_name: row.requester_name,
      document_label: row.document_label,
      document_type_name: typeName,
      preferred_date: row.preferred_date,
      preferred_time: row.preferred_time as AppointmentPreferredTime | null,
      status: row.status as AppointmentStatus,
      scheduled_at: row.scheduled_at,
    };
  });

  return (
    <AppointmentListView
      appointments={appointments}
      role={role}
      query={query}
      status={validStatus}
      dateFrom={dateFrom}
      dateTo={dateTo}
    />
  );
}

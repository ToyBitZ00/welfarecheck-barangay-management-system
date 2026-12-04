import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentRole } from "@/lib/auth/roles";
import AppointmentListView from "@/components/appointments/appointment-list-view";
import type {
  AppointmentPreferredTime,
  AppointmentRow,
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
      "id, requester_name, contact_no, document_type_id, document_label, purpose, preferred_date, preferred_time, status, scheduled_at, resident_id, staff_notes, created_at, confirmed_at, confirmed_by_name, completed_at, cancelled_at, certificate_types(name), residents(first_name, middle_name, last_name)"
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

  const appointments: AppointmentRow[] = (data ?? []).map((row) => {
    const typeJoin = row.certificate_types as
      | { name: string }
      | { name: string }[]
      | null;
    const typeName = Array.isArray(typeJoin)
      ? (typeJoin[0]?.name ?? null)
      : (typeJoin?.name ?? null);
    const residentJoin = row.residents as
      | {
          first_name: string;
          middle_name: string | null;
          last_name: string;
        }
      | {
          first_name: string;
          middle_name: string | null;
          last_name: string;
        }[]
      | null;
    const resident = Array.isArray(residentJoin)
      ? residentJoin[0]
      : residentJoin;

    return {
      id: row.id,
      requester_name: row.requester_name,
      contact_no: row.contact_no,
      document_type_id: row.document_type_id,
      document_label: row.document_label,
      document_type_name: typeName,
      purpose: row.purpose,
      preferred_date: row.preferred_date,
      preferred_time: row.preferred_time as AppointmentPreferredTime | null,
      status: row.status as AppointmentStatus,
      scheduled_at: row.scheduled_at,
      resident_id: row.resident_id,
      resident_name: resident
        ? [resident.first_name, resident.middle_name, resident.last_name]
            .filter(Boolean)
            .join(" ")
        : null,
      staff_notes: row.staff_notes,
      created_at: row.created_at,
      confirmed_at: row.confirmed_at,
      confirmed_by_name: row.confirmed_by_name,
      completed_at: row.completed_at,
      cancelled_at: row.cancelled_at,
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

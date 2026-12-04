import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentRole } from "@/lib/auth/roles";
import AppointmentDetailView from "@/components/appointments/appointment-detail-view";
import type {
  AppointmentPreferredTime,
  AppointmentRow,
  AppointmentStatus,
} from "@/components/appointments/types";
import {
  cancelAppointment,
  completeAppointment,
  confirmAppointment,
  linkAppointmentResident,
  markAppointmentNoShow,
  searchAppointmentResidents,
} from "../actions";

const READ_ROLES = ["admin", "secretary", "clerk", "captain"] as const;
const MANAGE_ROLES = ["admin", "secretary", "clerk"] as const;

export default async function AppointmentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const role = await getCurrentRole();
  if (!role || !READ_ROLES.includes(role as (typeof READ_ROLES)[number])) {
    redirect("/dashboard");
  }

  const { id } = await params;
  const supabase = await createClient();
  const { data: row } = await supabase
    .from("appointments")
    .select(
      "id, requester_name, contact_no, document_type_id, document_label, purpose, preferred_date, preferred_time, status, scheduled_at, resident_id, staff_notes, created_at, confirmed_at, confirmed_by_name, completed_at, cancelled_at, certificate_types(name), residents(first_name, middle_name, last_name)"
    )
    .eq("id", id)
    .maybeSingle();

  if (!row) notFound();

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

  const appointment: AppointmentRow = {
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

  const canManage = MANAGE_ROLES.includes(
    role as (typeof MANAGE_ROLES)[number]
  );

  return (
    <AppointmentDetailView
      appointment={appointment}
      role={role}
      canManage={canManage}
      actions={{
        confirm: confirmAppointment,
        complete: completeAppointment,
        cancel: cancelAppointment,
        noShow: markAppointmentNoShow,
        linkResident: linkAppointmentResident,
      }}
      searchResidents={searchAppointmentResidents}
    />
  );
}

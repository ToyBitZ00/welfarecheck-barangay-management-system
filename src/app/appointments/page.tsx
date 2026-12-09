import { createClient } from "@/lib/supabase/server";
import PublicAppointmentForm from "@/components/appointments/public-appointment-form";
import type {
  PublicAppointmentInfo,
  PublicCertificateTypeOption,
} from "@/components/appointments/types";
import { requestAppointment } from "./actions";

export default async function AppointmentsPage() {
  const supabase = await createClient();

  const [{ data: infoRows }, { data: typeRows }] = await Promise.all([
    supabase.rpc("get_public_barangay_info"),
    supabase.rpc("list_public_certificate_types"),
  ]);

  const infoRow = (Array.isArray(infoRows) ? infoRows[0] : infoRows) as
    | {
        barangay?: string | null;
        municipality?: string | null;
        province?: string | null;
        appointments_enabled?: boolean | null;
        appointments_note?: string | null;
      }
    | null
    | undefined;

  const info: PublicAppointmentInfo = {
    barangay: infoRow?.barangay ?? null,
    municipality: infoRow?.municipality ?? null,
    province: infoRow?.province ?? null,
    appointments_enabled: infoRow?.appointments_enabled !== false,
    appointments_note: infoRow?.appointments_note ?? null,
  };

  const documentTypes: PublicCertificateTypeOption[] = (typeRows ?? []).map(
    (row: {
      id: string;
      code: string;
      name: string;
      requires_appearance: boolean;
    }) => ({
      id: row.id,
      code: row.code,
      name: row.name,
      requires_appearance: row.requires_appearance,
    })
  );

  return (
    <PublicAppointmentForm
      info={info}
      documentTypes={documentTypes}
      action={requestAppointment}
    />
  );
}

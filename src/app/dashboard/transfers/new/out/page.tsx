import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentRole } from "@/lib/auth/roles";
import TransferOutForm from "@/components/transfers/transfer-out-form";
import type { ResidentSearchResult } from "@/components/transfers/types";
import { createTransferOut, searchTransferResidents } from "../../actions";

export default async function NewTransferOutPage({
  searchParams,
}: {
  searchParams: Promise<{ residentId?: string }>;
}) {
  const role = await getCurrentRole();
  if (!role || !["admin", "secretary"].includes(role)) {
    redirect("/dashboard");
  }

  const { residentId } = await searchParams;
  const supabase = await createClient();
  const settingsQuery = supabase
    .from("barangay_settings")
    .select("barangay, municipality, province")
    .eq("id", 1)
    .maybeSingle();
  const residentQuery = residentId
    ? supabase
        .from("residents")
        .select(
          "id, first_name, middle_name, last_name, birthdate, sex, civil_status, purok, status, archived_at"
        )
        .eq("id", residentId)
        .eq("status", "active")
        .is("archived_at", null)
        .maybeSingle()
    : Promise.resolve({ data: null, error: null });

  const [{ data: settings }, { data: resident }] = await Promise.all([
    settingsQuery,
    residentQuery,
  ]);

  let initialResident: ResidentSearchResult | null = null;
  if (resident) {
    initialResident = {
      id: resident.id,
      first_name: resident.first_name,
      middle_name: resident.middle_name,
      last_name: resident.last_name,
      full_name: [
        resident.first_name,
        resident.middle_name,
        resident.last_name,
      ]
        .filter(Boolean)
        .join(" "),
      birthdate: resident.birthdate,
      sex: resident.sex,
      civil_status: resident.civil_status,
      purok: resident.purok,
    };
  }

  return (
    <div>
      <h1 className="mb-4 text-2xl font-semibold">New transfer out</h1>
      <TransferOutForm
        action={createTransferOut}
        searchResidents={searchTransferResidents}
        defaults={{
          barangay: settings?.barangay?.trim() || "Buga",
          municipality: settings?.municipality?.trim() || "",
          province: settings?.province?.trim() || "",
        }}
        initialResident={initialResident}
      />
    </div>
  );
}

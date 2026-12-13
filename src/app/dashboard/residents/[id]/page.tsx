import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentRole } from "@/lib/auth/roles";
import ResidentDetailView from "@/components/residents/resident-detail-view";

export default async function ResidentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const role = await getCurrentRole();
  const supabase = await createClient();
  const canReadOpenTransfer =
    !!role && ["admin", "secretary", "captain"].includes(role);

  const [{ data: resident, error }, transferResult] = await Promise.all([
    supabase
      .from("residents")
      .select(
        "id, first_name, middle_name, last_name, birthdate, sex, civil_status, purok, contact_no, status, archived_at, households(address)"
      )
      .eq("id", id)
      .maybeSingle(),
    canReadOpenTransfer
      ? supabase
          .from("resident_transfers")
          .select("id")
          .eq("resident_id", id)
          .eq("direction", "out")
          .in("status", ["pending", "endorsed"])
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle()
      : Promise.resolve({ data: null, error: null }),
  ]);

  if (error) {
    return (
      <ResidentDetailView
        canCreateCertificate={false}
        error={error.message}
      />
    );
  }
  if (!resident) notFound();

  const canCreateCertificate =
    !!role && ["admin", "secretary", "clerk"].includes(role);
  const canManageTransfers =
    !!role && ["admin", "secretary"].includes(role);

  return (
    <ResidentDetailView
      resident={resident}
      canCreateCertificate={canCreateCertificate}
      canManageTransfers={canManageTransfers}
      openTransferId={transferResult.data?.id ?? null}
    />
  );
}

import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentRole } from "@/lib/auth/roles";
import { requestCertificate } from "../actions";
import CertificateRequestView from "@/components/certificates/certificate-request-view";
import { validatedReturnTo } from "../return-to";

export default async function NewCertificatePage({
  searchParams,
}: {
  searchParams: Promise<{ residentId?: string; returnTo?: string }>;
}) {
  const role = await getCurrentRole();
  if (!role || !["admin", "secretary", "clerk"].includes(role)) {
    redirect("/dashboard/certificates");
  }

  const { residentId = "", returnTo: requestedReturnTo } = await searchParams;
  const returnTo = validatedReturnTo(requestedReturnTo);
  const supabase = await createClient();
  const [
    { data: residents, error: residentsError },
    { data: certificateTypes, error: typesError },
  ] = await Promise.all([
    supabase
      .from("residents")
      .select("id, first_name, last_name")
      .is("archived_at", null)
      .order("last_name"),
    supabase
      .from("certificate_types")
      .select("id, code, name, fee, requires_appearance")
      .eq("is_active", true)
      .order("name"),
  ]);
  const loadError = residentsError?.message ?? typesError?.message;
  if (
    !loadError &&
    residentId &&
    !residents?.some((resident) => resident.id === residentId)
  ) {
    notFound();
  }
  const error =
    loadError ??
    (!certificateTypes?.length
      ? "No active certificate types are configured."
      : undefined);

  return (
    <CertificateRequestView
      residents={residents ?? []}
      certificateTypes={certificateTypes ?? []}
      selectedResidentId={residentId}
      returnTo={returnTo}
      action={requestCertificate}
      error={error}
    />
  );
}

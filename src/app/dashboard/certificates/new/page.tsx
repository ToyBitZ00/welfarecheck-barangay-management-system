import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentRole } from "@/lib/auth/roles";
import CertificateRequestForm from "../request-form";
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
  if (residentsError) throw new Error(residentsError.message);
  if (typesError) throw new Error(typesError.message);
  if (residentId && !residents?.some((resident) => resident.id === residentId)) {
    notFound();
  }
  if (!certificateTypes?.length) {
    throw new Error("No active certificate types are configured.");
  }

  return (
    <div>
      <Link
        href={returnTo}
        className="mb-4 inline-block text-sm underline"
      >
        Back
      </Link>
      <h1 className="mb-4 text-2xl font-semibold">New Certificate</h1>
      <CertificateRequestForm
        residents={residents ?? []}
        certificateTypes={certificateTypes}
        selectedResidentId={residentId}
        returnTo={returnTo}
      />
    </div>
  );
}

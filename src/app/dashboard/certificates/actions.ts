"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentRole } from "@/lib/auth/roles";
import { validatedReturnTo } from "./return-to";

const PURPOSES = [
  "Medical Assistance",
  "Educational Assistance",
  "Financial Assistance",
  "Burial Assistance",
  "Employment",
  "Other",
] as const;
const LEGACY_TYPES = [
  "clearance",
  "indigency",
  "residency",
  "business_clearance",
] as const;
const CERTIFICATE_LOG_PATH = "/dashboard/certificates";

type ResidentForSnapshot = {
  first_name: string;
  middle_name: string | null;
  last_name: string;
  birthdate: string;
  civil_status: string | null;
  purok: string | null;
  households:
    | { address: string | null }[]
    | { address: string | null }
    | null;
};

function ageAt(birthdate: string, issuedAt: string) {
  const dateParts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).formatToParts(new Date(issuedAt));
  const value = (type: string) =>
    Number(dateParts.find((part) => part.type === type)?.value);
  const [birthYear, birthMonth, birthDay] = birthdate.split("-").map(Number);
  const year = value("year");
  const month = value("month");
  const day = value("day");

  return (
    year -
    birthYear -
    (month < birthMonth || (month === birthMonth && day < birthDay) ? 1 : 0)
  );
}

async function getIssueSnapshot(
  supabase: Awaited<ReturnType<typeof createClient>>,
  residentId: string,
  issuedAt: string
) {
  const { data: resident, error } = await supabase
    .from("residents")
    .select(
      "first_name, middle_name, last_name, birthdate, civil_status, purok, households(address)"
    )
    .eq("id", residentId)
    .single();
  if (error || !resident) {
    throw new Error(
      `Could not load resident data for the certificate snapshot${error ? `: ${error.message}` : "."}`
    );
  }

  const record = resident as unknown as ResidentForSnapshot;
  const fullName = [record.first_name, record.middle_name, record.last_name]
    .filter(Boolean)
    .join(" ");
  const age = ageAt(record.birthdate, issuedAt);
  if (!fullName.trim() || !Number.isInteger(age) || age < 0) {
    throw new Error(
      "Could not build the certificate snapshot: resident name or age is missing or invalid."
    );
  }
  const household = Array.isArray(record.households)
    ? record.households[0]
    : record.households;

  return {
    full_name: fullName,
    age,
    civil_status: record.civil_status ?? "",
    purok: record.purok ?? "",
    address: household?.address ?? "",
  };
}

async function getIssuer(
  supabase: Awaited<ReturnType<typeof createClient>>
) {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();
  if (userError) throw new Error(userError.message);
  if (!user) throw new Error("You must be signed in to issue a certificate.");

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", user.id)
    .single();
  if (profileError) throw new Error(profileError.message);
  return { id: user.id, name: profile.full_name ?? "" };
}

function requireRole(
  role: Awaited<ReturnType<typeof getCurrentRole>>,
  allowed: readonly string[]
) {
  if (!role || !allowed.includes(role)) {
    throw new Error("You are not authorized to perform this certificate action.");
  }
}

export async function requestCertificate(formData: FormData) {
  requireRole(await getCurrentRole(), ["admin", "secretary", "clerk"]);

  const residentId = String(formData.get("resident_id") ?? "");
  const typeId = String(formData.get("type_id") ?? "");
  const purposeChoice = String(formData.get("purpose_choice") ?? "");
  const customPurpose = String(formData.get("purpose_other") ?? "").trim();
  const purpose = purposeChoice === "Other" ? customPurpose : purposeChoice;
  const feeRaw = String(formData.get("fee_amount") ?? "").trim();
  const returnTo = validatedReturnTo(String(formData.get("return_to") ?? ""));

  if (!PURPOSES.includes(purposeChoice as (typeof PURPOSES)[number])) {
    throw new Error("Select a valid certificate purpose.");
  }
  if (!purpose) throw new Error("Enter a purpose for the certificate.");

  const supabase = await createClient();
  const [{ data: resident, error: residentError }, { data: type, error: typeError }] =
    await Promise.all([
      supabase
        .from("residents")
        .select("id")
        .eq("id", residentId)
        .is("archived_at", null)
        .maybeSingle(),
      supabase
        .from("certificate_types")
        .select("id, code, fee")
        .eq("id", typeId)
        .eq("is_active", true)
        .maybeSingle(),
    ]);

  if (residentError) throw new Error(residentError.message);
  if (!resident) throw new Error("Select an active resident.");
  if (typeError) throw new Error(typeError.message);
  if (!type) throw new Error("Select an active certificate type.");
  if (!LEGACY_TYPES.includes(type.code as (typeof LEGACY_TYPES)[number])) {
    throw new Error("This certificate type is not supported yet.");
  }

  const feeAmount = feeRaw === "" ? Number(type.fee) : Number(feeRaw);
  if (!Number.isFinite(feeAmount) || feeAmount < 0) {
    throw new Error("Enter a valid non-negative certificate fee.");
  }

  const { error } = await supabase.from("certificates").insert({
    resident_id: residentId,
    type: type.code,
    type_id: type.id,
    purpose,
    fee_amount: feeAmount,
  });
  if (error) throw new Error(error.message);

  revalidatePath(CERTIFICATE_LOG_PATH);
  redirect(returnTo);
}

export async function setStatus(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!["approved", "rejected", "released"].includes(status)) {
    throw new Error("Select a valid certificate status.");
  }

  const role = await getCurrentRole();
  requireRole(role, status === "approved" ? ["admin", "secretary", "captain"] : ["admin", "secretary"]);
  const supabase = await createClient();

  let update: Record<string, unknown> = { status };
  if (status === "released") {
    const issuer = await getIssuer(supabase);

    const { data: certificate, error: certificateError } = await supabase
      .from("certificates")
      .select("resident_id")
      .eq("id", id)
      .eq("status", "approved")
      .maybeSingle();
    if (certificateError) throw new Error(certificateError.message);
    if (!certificate) throw new Error("Only approved certificates can be released.");

    const issuedAt = new Date().toISOString();
    const snapshot = await getIssueSnapshot(
      supabase,
      certificate.resident_id,
      issuedAt
    );
    update = {
      ...update,
      issued_by: issuer.id,
      issued_by_name: issuer.name,
      issued_at: issuedAt,
      snapshot,
    };
  }

  const { data, error } = await supabase
    .from("certificates")
    .update(update)
    .eq("id", id)
    .eq("status", status === "released" ? "approved" : "pending")
    .select("id")
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) throw new Error("The certificate status has changed. Refresh and try again.");

  revalidatePath(CERTIFICATE_LOG_PATH);
  revalidatePath(`/dashboard/certificates/${id}/print`);
}

export async function issueCertificate(formData: FormData) {
  requireRole(await getCurrentRole(), ["admin", "secretary"]);
  const id = String(formData.get("id") ?? "");
  const supabase = await createClient();
  const issuer = await getIssuer(supabase);

  const { data: certificate, error: certificateError } = await supabase
    .from("certificates")
    .select("resident_id")
    .eq("id", id)
    .in("status", ["pending", "approved"])
    .maybeSingle();
  if (certificateError) throw new Error(certificateError.message);
  if (!certificate) throw new Error("Only pending or approved certificates can be issued.");

  const issuedAt = new Date().toISOString();
  const snapshot = await getIssueSnapshot(
    supabase,
    certificate.resident_id,
    issuedAt
  );
  const { data, error } = await supabase
    .from("certificates")
    .update({
      status: "issued",
      issued_by: issuer.id,
      issued_by_name: issuer.name,
      issued_at: issuedAt,
      snapshot,
    })
    .eq("id", id)
    .in("status", ["pending", "approved"])
    .select("id")
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) throw new Error("The certificate status has changed. Refresh and try again.");

  revalidatePath(CERTIFICATE_LOG_PATH);
  revalidatePath(`/dashboard/certificates/${id}/print`);
}

export async function deleteCertificate(formData: FormData) {
  requireRole(await getCurrentRole(), ["admin", "secretary"]);
  const supabase = await createClient();
  const { error } = await supabase
    .from("certificates")
    .delete()
    .eq("id", String(formData.get("id") ?? ""));
  if (error) throw new Error(error.message);
  revalidatePath(CERTIFICATE_LOG_PATH);
}

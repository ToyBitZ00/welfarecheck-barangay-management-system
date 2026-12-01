"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentRole } from "@/lib/auth/roles";
import {
  renderCertificateTemplate,
  type CertificateValues,
} from "@/lib/certificates/templates";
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

type CertificateTypeForSnapshot = {
  code: string;
  name: string;
  title: string | null;
  template_body: string | null;
  requires_appearance: boolean;
};

type SignatoryAssignment = {
  sort_order: number;
  barangay_officials:
    | {
        position_title: string;
        full_name: string | null;
        is_active: boolean;
      }[]
    | {
        position_title: string;
        full_name: string | null;
        is_active: boolean;
      }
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
  typeId: string,
  purpose: string,
  issuedAt: string
) {
  const [
    { data: resident, error: residentError },
    { data: certificateType, error: typeError },
    { data: assignments, error: assignmentsError },
    { data: settings, error: settingsError },
  ] = await Promise.all([
    supabase
      .from("residents")
      .select(
        "first_name, middle_name, last_name, birthdate, civil_status, purok, households(address)"
      )
      .eq("id", residentId)
      .single(),
    supabase
      .from("certificate_types")
      .select("code, name, title, template_body, requires_appearance")
      .eq("id", typeId)
      .single(),
    supabase
      .from("certificate_type_signatories")
      .select(
        "sort_order, barangay_officials(position_title, full_name, is_active)"
      )
      .eq("type_id", typeId)
      .order("sort_order"),
    supabase
      .from("barangay_settings")
      .select("barangay, municipality, province")
      .eq("id", 1)
      .maybeSingle(),
  ]);
  if (residentError) {
    throw new Error(`Could not load resident data for the certificate snapshot: ${residentError.message}`);
  }
  if (typeError) throw new Error(`Could not load certificate type: ${typeError.message}`);
  if (assignmentsError) throw new Error(assignmentsError.message);
  if (settingsError) throw new Error(settingsError.message);
  if (!resident || !certificateType) {
    throw new Error("Could not load the data required for the certificate snapshot.");
  }

  const record = resident as unknown as ResidentForSnapshot;
  const type = certificateType as CertificateTypeForSnapshot;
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

  const dateParts = new Intl.DateTimeFormat("en-PH", {
    timeZone: "Asia/Manila",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).formatToParts(new Date(issuedAt));
  const datePart = (partType: string) =>
    dateParts.find((part) => part.type === partType)?.value ?? "";
  const day = Number(datePart("day"));
  const lastTwoDigits = day % 100;
  const dayOrdinal =
    lastTwoDigits >= 11 && lastTwoDigits <= 13
      ? `${day}th`
      : `${day}${["th", "st", "nd", "rd"][day % 10] ?? "th"}`;
  const barangay = settings?.barangay?.trim() || "Buga";
  const header = {
    barangay,
    municipality: settings?.municipality?.trim() || "________",
    province: settings?.province?.trim() || "________",
  };
  if (!type.template_body) {
    throw new Error("This certificate type has no wording configured.");
  }

  const values: CertificateValues = {
    full_name: fullName,
    age: String(age),
    civil_status: record.civil_status ?? "",
    purok: record.purok ?? "",
    address: household?.address ?? "",
    purpose,
    day_ordinal: dayOrdinal,
    month: datePart("month"),
    year: datePart("year"),
    barangay,
  };
  const body = renderCertificateTemplate(type.template_body, values);
  const signatoryAssignments = (assignments ?? []) as unknown as SignatoryAssignment[];
  const signatories = signatoryAssignments
    .map((assignment) => {
      const official = Array.isArray(assignment.barangay_officials)
        ? assignment.barangay_officials[0]
        : assignment.barangay_officials;
      return official?.is_active
        ? {
            name: official.full_name?.trim() ?? "",
            position: official.position_title,
          }
        : null;
    })
    .filter((official): official is { name: string; position: string } =>
      Boolean(official)
    );

  return {
    full_name: fullName,
    age,
    civil_status: record.civil_status ?? "",
    purok: record.purok ?? "",
    address: household?.address ?? "",
    purpose,
    issued_at: issuedAt,
    title: type.title?.trim() || type.name,
    body,
    signatories,
    requires_appearance: type.requires_appearance,
    header,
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
  const feeAmount = feeRaw === "" ? Number(type.fee) : Number(feeRaw);
  if (!Number.isFinite(feeAmount) || feeAmount < 0) {
    throw new Error("Enter a valid non-negative certificate fee.");
  }

  const { error } = await supabase.from("certificates").insert({
    resident_id: residentId,
    type: LEGACY_TYPES.includes(type.code as (typeof LEGACY_TYPES)[number])
      ? type.code
      : null,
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
      .select(
        "resident_id, type_id, purpose, appearance_verified_at, certificate_types(requires_appearance)"
      )
      .eq("id", id)
      .eq("status", "approved")
      .maybeSingle();
    if (certificateError) throw new Error(certificateError.message);
    if (!certificate) throw new Error("Only approved certificates can be released.");
    const type = Array.isArray(certificate.certificate_types)
      ? certificate.certificate_types[0]
      : certificate.certificate_types;
    if (type?.requires_appearance && !certificate.appearance_verified_at) {
      throw new Error("Confirm the resident's in-person appearance before release.");
    }

    const issuedAt = new Date().toISOString();
    const snapshot = await getIssueSnapshot(
      supabase,
      certificate.resident_id,
      certificate.type_id,
      certificate.purpose ?? "",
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

export async function verifyAppearance(formData: FormData) {
  const role = await getCurrentRole();
  requireRole(role, ["admin", "secretary", "clerk"]);
  if (formData.get("confirmed") !== "on") {
    throw new Error("Confirm the resident appeared in person.");
  }
  const id = String(formData.get("id") ?? "");
  if (!id) throw new Error("A certificate is required.");

  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();
  if (userError) throw new Error(userError.message);
  if (!user) throw new Error("You must be signed in to verify an appearance.");

  const { data: certificate, error: certificateError } = await supabase
    .from("certificates")
    .select("status, appearance_verified_at, certificate_types(requires_appearance)")
    .eq("id", id)
    .maybeSingle();
  if (certificateError) throw new Error(certificateError.message);
  const type = Array.isArray(certificate?.certificate_types)
    ? certificate.certificate_types[0]
    : certificate?.certificate_types;
  if (
    !certificate ||
    !["pending", "approved"].includes(certificate.status) ||
    !type?.requires_appearance
  ) {
    throw new Error("Only an unreleased certificate requiring appearance can be verified.");
  }
  if (certificate.appearance_verified_at) {
    throw new Error("The resident's appearance has already been verified.");
  }

  const { data, error } = await supabase
    .from("certificates")
    .update({
      appearance_verified_at: new Date().toISOString(),
      appearance_verified_by: user.id,
    })
    .eq("id", id)
    .in("status", ["pending", "approved"])
    .is("appearance_verified_at", null)
    .select("id")
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) throw new Error("The certificate changed. Refresh and verify again.");

  revalidatePath(CERTIFICATE_LOG_PATH);
}

export async function issueCertificate(formData: FormData) {
  requireRole(await getCurrentRole(), ["admin", "secretary"]);
  const id = String(formData.get("id") ?? "");
  const supabase = await createClient();
  const issuer = await getIssuer(supabase);

  const { data: certificate, error: certificateError } = await supabase
    .from("certificates")
    .select(
      "resident_id, type_id, purpose, appearance_verified_at, certificate_types(requires_appearance)"
    )
    .eq("id", id)
    .in("status", ["pending", "approved"])
    .maybeSingle();
  if (certificateError) throw new Error(certificateError.message);
  if (!certificate) throw new Error("Only pending or approved certificates can be issued.");
  const type = Array.isArray(certificate.certificate_types)
    ? certificate.certificate_types[0]
    : certificate.certificate_types;
  if (type?.requires_appearance && !certificate.appearance_verified_at) {
    throw new Error("Confirm the resident's in-person appearance before issuing.");
  }

  const issuedAt = new Date().toISOString();
  const snapshot = await getIssueSnapshot(
    supabase,
    certificate.resident_id,
    certificate.type_id,
    certificate.purpose ?? "",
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

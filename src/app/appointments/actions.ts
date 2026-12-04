"use server";

import { createClient } from "@/lib/supabase/server";
import type { AppointmentActionState } from "@/components/appointments/types";

const PH_MOBILE = /^09[0-9]{9}$/;

function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function safeErrorMessage(message: string | undefined) {
  const raw = (message ?? "").toLowerCase();
  if (raw.includes("unavailable")) {
    return "Appointment requests are currently unavailable.";
  }
  if (raw.includes("mobile") || raw.includes("09")) {
    return "Enter a valid PH mobile number (09XXXXXXXXX).";
  }
  if (raw.includes("name is required")) {
    return "Full name is required.";
  }
  if (raw.includes("preferred date")) {
    return "Preferred date is required.";
  }
  if (raw.includes("morning") || raw.includes("afternoon")) {
    return "Choose morning or afternoon.";
  }
  if (raw.includes("document")) {
    return "Select a document or enter another document name.";
  }
  return "Could not submit the appointment request. Please try again.";
}

export async function requestAppointment(
  _previousState: AppointmentActionState,
  formData: FormData
): Promise<AppointmentActionState> {
  const requesterName = text(formData, "requester_name");
  const contactNo = text(formData, "contact_no");
  const documentTypeId = text(formData, "document_type_id");
  const documentLabel = text(formData, "document_label");
  const purpose = text(formData, "purpose");
  const preferredDate = text(formData, "preferred_date");
  const preferredTime = text(formData, "preferred_time");

  const fields: Record<string, string> = {};
  if (!requesterName) fields.requester_name = "Full name is required.";
  if (!PH_MOBILE.test(contactNo)) {
    fields.contact_no = "Use 09XXXXXXXXX.";
  }
  if (!preferredDate) fields.preferred_date = "Preferred date is required.";
  if (preferredTime && !["morning", "afternoon"].includes(preferredTime)) {
    fields.preferred_time = "Choose morning or afternoon.";
  }
  if (!documentTypeId && !documentLabel) {
    fields.document_type_id = "Select a document or enter another name.";
  }
  if (Object.keys(fields).length) return { fields };

  const supabase = await createClient();
  const { error } = await supabase.rpc("request_appointment", {
    p_requester_name: requesterName,
    p_contact_no: contactNo,
    p_document_type_id: documentTypeId || null,
    p_document_label: documentLabel || null,
    p_purpose: purpose || null,
    p_preferred_date: preferredDate,
    p_preferred_time: preferredTime || null,
  });

  if (error) {
    return { error: safeErrorMessage(error.message) };
  }

  return { success: true };
}

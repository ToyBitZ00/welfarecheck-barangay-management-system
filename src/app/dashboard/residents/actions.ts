"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentRole } from "@/lib/auth/roles";
import { currentPhilippinesDate } from "./resident-utils";

export type ResidentActionState = {
  error?: string;
  duplicate?: {
    id: string;
    name: string;
  };
};

function requireResidentEditor(role: Awaited<ReturnType<typeof getCurrentRole>>) {
  if (!role || !["admin", "secretary", "clerk"].includes(role)) {
    throw new Error("You are not authorized to manage residents.");
  }
}

function checkbox(formData: FormData, key: string) {
  return formData.get(key) === "true";
}

function residentValues(formData: FormData) {
  const text = (key: string) => String(formData.get(key) ?? "").trim() || null;
  const soloParent = checkbox(formData, "is_solo_parent");
  return {
    first_name: text("first_name"),
    middle_name: text("middle_name"),
    last_name: text("last_name"),
    birthdate: text("birthdate"),
    sex: text("sex"),
    civil_status: text("civil_status"),
    purok: text("purok"),
    is_voter: checkbox(formData, "is_voter"),
    is_pwd: checkbox(formData, "is_pwd"),
    pwd_details: checkbox(formData, "is_pwd") ? text("pwd_details") : null,
    is_solo_parent: soloParent,
    solo_parent_child_studying: soloParent
      ? checkbox(formData, "solo_parent_child_studying")
      : false,
    solo_parent_checked_on: soloParent ? currentPhilippinesDate() : null,
    is_4ps: checkbox(formData, "is_4ps"),
    status: text("status") ?? "active",
    contact_no: text("contact_no"),
    household_id: text("household_id"),
  };
}

export async function addResident(
  _previousState: ResidentActionState,
  formData: FormData
): Promise<ResidentActionState> {
  const role = await getCurrentRole();
  requireResidentEditor(role);
  const supabase = await createClient();
  const values = residentValues(formData);
  const firstName = values.first_name;
  const middleName = values.middle_name;
  const lastName = values.last_name;
  const birthdate = values.birthdate;

  if (!firstName || !lastName || !birthdate) {
    return { error: "First name, last name, and birthdate are required." };
  }
  if (!["active", "deceased"].includes(values.status)) {
    return { error: "Select a valid resident status." };
  }

  if (formData.get("save_anyway") !== "true") {
    let duplicateQuery = supabase
      .from("residents")
      .select("id, first_name, middle_name, last_name")
      .eq("first_name", firstName)
      .eq("last_name", lastName)
      .eq("birthdate", birthdate);

    duplicateQuery = middleName
      ? duplicateQuery.eq("middle_name", middleName)
      : duplicateQuery.is("middle_name", null);

    const { data: duplicate, error: duplicateError } = await duplicateQuery
      .limit(1)
      .maybeSingle();
    if (duplicateError) return { error: duplicateError.message };
    if (duplicate) {
      return {
        duplicate: {
          id: duplicate.id,
          name: [duplicate.first_name, duplicate.middle_name, duplicate.last_name]
            .filter(Boolean)
            .join(" "),
        },
      };
    }
  }

  const { error } = await supabase.from("residents").insert(values);
  if (error) return { error: error.message };

  revalidatePath("/dashboard/residents");
  redirect("/dashboard/residents");
}

export async function updateResident(
  id: string,
  _previousState: ResidentActionState,
  formData: FormData
): Promise<ResidentActionState> {
  const role = await getCurrentRole();
  requireResidentEditor(role);
  const supabase = await createClient();
  const values = residentValues(formData);
  const firstName = values.first_name;
  const middleName = values.middle_name;
  const lastName = values.last_name;
  const birthdate = values.birthdate;

  if (!firstName || !lastName || !birthdate) {
    return { error: "First name, last name, and birthdate are required." };
  }

  const { data: existing, error: existingError } = await supabase
    .from("residents")
    .select("status")
    .eq("id", id)
    .maybeSingle();
  if (existingError) return { error: existingError.message };
  if (!existing) return { error: "Resident not found." };

  // transferred_out is set only by endorse_transfer; preserve it on edit.
  if (existing.status === "transferred_out") {
    values.status = "transferred_out";
  } else if (!["active", "deceased"].includes(values.status)) {
    return { error: "Select a valid resident status." };
  }

  if (formData.get("save_anyway") !== "true") {
    let duplicateQuery = supabase
      .from("residents")
      .select("id, first_name, middle_name, last_name")
      .eq("first_name", firstName)
      .eq("last_name", lastName)
      .eq("birthdate", birthdate)
      .neq("id", id);

    duplicateQuery = middleName
      ? duplicateQuery.eq("middle_name", middleName)
      : duplicateQuery.is("middle_name", null);

    const { data: duplicate, error: duplicateError } = await duplicateQuery
      .limit(1)
      .maybeSingle();
    if (duplicateError) return { error: duplicateError.message };
    if (duplicate) {
      return {
        duplicate: {
          id: duplicate.id,
          name: [duplicate.first_name, duplicate.middle_name, duplicate.last_name]
            .filter(Boolean)
            .join(" "),
        },
      };
    }
  }

  const { error } = await supabase
    .from("residents")
    .update(values)
    .eq("id", id);

  if (error) return { error: error.message };
  revalidatePath("/dashboard/residents");
  revalidatePath(`/dashboard/residents/${id}`);
  redirect("/dashboard/residents");
}

export async function archiveResident(formData: FormData) {
  const role = await getCurrentRole();
  requireResidentEditor(role);
  const supabase = await createClient();
  const { error } = await supabase
    .from("residents")
    .update({ archived_at: new Date().toISOString() })
    .eq("id", String(formData.get("id") ?? ""))
    .is("archived_at", null);
  if (error) throw new Error(error.message);
  revalidatePath("/dashboard/residents");
}

export async function restoreResident(formData: FormData) {
  const role = await getCurrentRole();
  requireResidentEditor(role);
  const supabase = await createClient();
  const { error } = await supabase
    .from("residents")
    .update({ archived_at: null })
    .eq("id", String(formData.get("id") ?? ""))
    .not("archived_at", "is", null);
  if (error) throw new Error(error.message);
  revalidatePath("/dashboard/residents");
}

export async function deleteResident(formData: FormData) {
  const role = await getCurrentRole();
  if (role !== "admin") {
    throw new Error("Only an admin can permanently delete residents.");
  }
  const supabase = await createClient();
  const { error } = await supabase
    .from("residents")
    .delete()
    .eq("id", String(formData.get("id") ?? ""));
  if (error) throw new Error(error.message);
  revalidatePath("/dashboard/residents");
}

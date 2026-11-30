"use server";

import { createClient as createAdminClient } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentRole, type UserRole } from "@/lib/auth/roles";

const ASSIGNABLE_BY_SECRETARY: UserRole[] = ["clerk", "captain"];
const ALL_ROLES: UserRole[] = [
  "admin",
  "secretary",
  "clerk",
  "captain",
  "resident",
];

function getAdminClient() {
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceRoleKey)
    throw new Error("SUPABASE_SERVICE_ROLE_KEY is not configured");
  return createAdminClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    serviceRoleKey,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );
}

function canAssign(callerRole: UserRole, targetRole: UserRole) {
  return callerRole === "admin"
    ? ALL_ROLES.includes(targetRole)
    : callerRole === "secretary"
      ? ASSIGNABLE_BY_SECRETARY.includes(targetRole)
      : false;
}

export async function createAccount(formData: FormData) {
  const callerRole = await getCurrentRole();
  if (callerRole !== "admin" && callerRole !== "secretary") {
    redirect("/dashboard/users?error=Not+allowed");
  }

  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const fullName = String(formData.get("full_name") ?? "").trim();
  const role = String(formData.get("role")) as UserRole;

  if (!email || password.length < 6 || !canAssign(callerRole, role)) {
    redirect("/dashboard/users?error=Invalid+account+details+or+role");
  }

  try {
    const admin = getAdminClient();
    const { data, error } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: fullName },
    });
    if (error) throw error;
    if (!data.user) throw new Error("Account creation returned no user");

    const { error: profileError } = await admin
      .from("profiles")
      .update({ full_name: fullName || null, role })
      .eq("id", data.user.id);
    if (profileError) throw profileError;
  } catch (error) {
    redirect(
      "/dashboard/users?error=" +
        encodeURIComponent(
          error instanceof Error ? error.message : "Account creation failed"
        )
    );
  }

  revalidatePath("/dashboard/users");
  redirect("/dashboard/users");
}

export async function changeRole(formData: FormData) {
  const callerRole = await getCurrentRole();
  if (callerRole !== "admin" && callerRole !== "secretary") {
    redirect("/dashboard/users?error=Not+allowed");
  }

  const userId = String(formData.get("id") ?? "");
  const role = String(formData.get("role")) as UserRole;
  if (!userId || !canAssign(callerRole, role)) {
    redirect("/dashboard/users?error=Not+allowed+to+assign+that+role");
  }

  try {
    const admin = getAdminClient();
    const { error } = await admin
      .from("profiles")
      .update({ role })
      .eq("id", userId);
    if (error) throw error;
  } catch (error) {
    redirect(
      "/dashboard/users?error=" +
        encodeURIComponent(
          error instanceof Error ? error.message : "Role change failed"
        )
    );
  }

  revalidatePath("/dashboard/users");
  redirect("/dashboard/users");
}

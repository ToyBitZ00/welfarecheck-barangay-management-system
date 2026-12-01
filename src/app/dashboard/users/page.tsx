import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentRole, type UserRole } from "@/lib/auth/roles";
import { createAccount, changeRole } from "./actions";
import UsersView from "@/components/users/users-view";

const ALL_ROLES: UserRole[] = [
  "admin",
  "secretary",
  "clerk",
  "captain",
  "resident",
];

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const role = await getCurrentRole();
  if (role !== "admin" && role !== "secretary") redirect("/dashboard");

  const supabase = await createClient();
  const { data: profiles, error } = await supabase
    .from("profiles")
    .select("id, full_name, role, created_at")
    .order("created_at", { ascending: false });
  const { error: paramsError } = await searchParams;

  const availableRoles: UserRole[] =
    role === "admin" ? ALL_ROLES : ["clerk", "captain"];
  return (
    <UsersView
      profiles={profiles}
      error={error?.message}
      paramsError={paramsError}
      availableRoles={availableRoles}
      createAccount={createAccount}
      changeRole={changeRole}
    />
  );
}

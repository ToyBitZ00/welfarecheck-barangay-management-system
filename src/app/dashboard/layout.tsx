import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { logout } from "../auth/login/actions";
import { getCurrentRole } from "@/lib/auth/roles";
import DashboardShell from "@/components/dashboard/dashboard-shell";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");
  const role = await getCurrentRole();
  if (!role || role === "resident") redirect("/auth/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", user.id)
    .maybeSingle();

  const userName =
    profile?.full_name?.trim() ||
    user.email?.split("@")[0] ||
    "Staff user";

  return (
    <DashboardShell role={role} logout={logout} userName={userName}>
      {children}
    </DashboardShell>
  );
}

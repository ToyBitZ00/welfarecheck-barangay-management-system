import { redirect } from "next/navigation";
import { logout } from "../auth/login/actions";
import { getCurrentProfile } from "@/lib/auth/roles";
import DashboardShell from "@/components/dashboard/dashboard-shell";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/auth/login");
  if (!profile.role || profile.role === "resident") redirect("/auth/login");

  const userName =
    profile.full_name?.trim() ||
    profile.user.email?.split("@")[0] ||
    "Staff user";

  return (
    <DashboardShell role={profile.role} logout={logout} userName={userName}>
      {children}
    </DashboardShell>
  );
}

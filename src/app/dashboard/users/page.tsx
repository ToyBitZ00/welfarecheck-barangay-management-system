import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentRole, type UserRole } from "@/lib/auth/roles";
import { createAccount, changeRole } from "./actions";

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
  const input = "rounded border p-2 text-sm";

  return (
    <div>
      <h1 className="mb-4 text-2xl font-semibold">Users</h1>
      {paramsError && (
        <p className="mb-3 text-sm text-red-600">{paramsError}</p>
      )}

      <form
        action={createAccount}
        className="mb-8 flex flex-wrap gap-2 rounded border p-4"
      >
        <input name="full_name" placeholder="Full name" className={input} />
        <input
          name="email"
          type="email"
          placeholder="Email"
          required
          className={input}
        />
        <input
          name="password"
          type="password"
          placeholder="Temporary password"
          required
          minLength={6}
          className={input}
        />
        <select name="role" required defaultValue="" className={input}>
          <option value="" disabled>
            Role
          </option>
          {availableRoles.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        <button className="rounded bg-black px-3 py-2 text-sm text-white">
          Create account
        </button>
      </form>

      {error && <p className="mb-3 text-sm text-red-600">{error.message}</p>}
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b">
            <th className="p-2">Name</th>
            <th className="p-2">Role</th>
            <th className="p-2">Change role</th>
          </tr>
        </thead>
        <tbody>
          {profiles?.map((profile) => (
            <tr key={profile.id} className="border-b">
              <td className="p-2">{profile.full_name || "-"}</td>
              <td className="p-2 capitalize">{profile.role}</td>
              <td className="p-2">
                <form action={changeRole} className="flex gap-2">
                  <input type="hidden" name="id" value={profile.id} />
                  <select
                    name="role"
                    defaultValue={profile.role}
                    className={input}
                  >
                    {availableRoles.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                  <button className="underline">Save</button>
                </form>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

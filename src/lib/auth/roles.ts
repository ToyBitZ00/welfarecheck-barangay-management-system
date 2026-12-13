import { cache } from "react";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

export type UserRole = "admin" | "secretary" | "clerk" | "captain" | "resident";

export type CurrentProfile = {
  user: User;
  role: UserRole | null;
  full_name: string | null;
};

/** Per-request auth user (dedupes layout + page getUser calls). */
export const getAuthUser = cache(async (): Promise<User | null> => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
});

/**
 * Per-request profile (role + name). One profiles select shared by layout and pages.
 * React cache() only — not cross-request / not shared across users.
 */
export const getCurrentProfile = cache(
  async (): Promise<CurrentProfile | null> => {
    const user = await getAuthUser();
    if (!user) return null;

    const supabase = await createClient();
    const { data } = await supabase
      .from("profiles")
      .select("role, full_name")
      .eq("id", user.id)
      .maybeSingle();

    return {
      user,
      role: (data?.role as UserRole | undefined) ?? null,
      full_name: data?.full_name ?? null,
    };
  }
);

export const getCurrentRole = cache(async (): Promise<UserRole | null> => {
  const profile = await getCurrentProfile();
  return profile?.role ?? null;
});

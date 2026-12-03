import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentRole } from "@/lib/auth/roles";
import { publicMediaUrl } from "@/lib/public/media";
import PublicCmsListView from "@/components/public/public-cms-list-view";
import type {
  PublicBarangayInfo,
  PublicPost,
  PublicPostKind,
} from "@/components/public/types";
import { savePublicSettings } from "./actions";

export default async function PublicCmsPage() {
  const role = await getCurrentRole();
  if (!role || !["admin", "secretary", "captain"].includes(role)) {
    redirect("/dashboard");
  }

  const canWrite = role === "admin" || role === "secretary";
  const supabase = await createClient();

  const [{ data: postsData }, { data: settings }] = await Promise.all([
    supabase
      .from("public_posts")
      .select(
        "id, kind, title, body, event_on, is_published, published_at, cover_path, sort_order, created_at, created_by_name, updated_at"
      )
      .order("sort_order", { ascending: false })
      .order("updated_at", { ascending: false }),
    canWrite
      ? supabase
          .from("barangay_settings")
          .select(
            "barangay, municipality, province, facebook_url, public_intro"
          )
          .eq("id", 1)
          .maybeSingle()
      : Promise.resolve({ data: null }),
  ]);

  const posts: PublicPost[] = (postsData ?? []).map((row) => ({
    id: row.id,
    kind: row.kind as PublicPostKind,
    title: row.title,
    body: row.body,
    event_on: row.event_on,
    is_published: row.is_published,
    published_at: row.published_at,
    cover_path: row.cover_path,
    cover_url: publicMediaUrl(row.cover_path),
    sort_order: row.sort_order,
    created_at: row.created_at,
    created_by_name: row.created_by_name,
    updated_at: row.updated_at,
  }));

  return (
    <PublicCmsListView
      posts={posts}
      canWrite={canWrite}
      settings={(settings as PublicBarangayInfo | null) ?? null}
      saveSettingsAction={canWrite ? savePublicSettings : undefined}
    />
  );
}

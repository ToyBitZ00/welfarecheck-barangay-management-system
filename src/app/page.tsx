import { createClient } from "@/lib/supabase/server";
import { publicMediaUrl } from "@/lib/public/media";
import PublicLandingView from "@/components/public/public-landing-view";
import type {
  PublicBarangayInfo,
  PublicPost,
  PublicPostKind,
} from "@/components/public/types";

export default async function HomePage() {
  const supabase = await createClient();

  const [{ data: infoRows }, { data: postsData }] = await Promise.all([
    supabase.rpc("get_public_barangay_info"),
    supabase
      .from("public_posts")
      .select(
        "id, kind, title, body, event_on, is_published, published_at, cover_path, sort_order, created_at, created_by_name, updated_at"
      )
      .eq("is_published", true)
      .order("sort_order", { ascending: false })
      .order("published_at", { ascending: false }),
  ]);

  const info = (Array.isArray(infoRows) ? infoRows[0] : infoRows) as
    PublicBarangayInfo | null | undefined;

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

  return <PublicLandingView info={info ?? null} posts={posts} />;
}

import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { publicMediaUrl } from "@/lib/public/media";
import PublicPostDetailView from "@/components/public/public-post-detail-view";
import type {
  PublicBarangayInfo,
  PublicPost,
  PublicPostImage,
  PublicPostKind,
} from "@/components/public/types";

export default async function PublicPostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const [{ data: infoRows }, { data: post }, { data: imagesData }] =
    await Promise.all([
      supabase.rpc("get_public_barangay_info"),
      supabase
        .from("public_posts")
        .select(
          "id, kind, title, body, event_on, is_published, published_at, cover_path, sort_order, created_at, created_by_name, updated_at"
        )
        .eq("id", id)
        .eq("is_published", true)
        .maybeSingle(),
      supabase
        .from("public_post_images")
        .select("id, post_id, storage_path, alt_text, sort_order")
        .eq("post_id", id)
        .order("sort_order"),
    ]);

  if (!post) notFound();

  const info = (Array.isArray(infoRows) ? infoRows[0] : infoRows) as
    PublicBarangayInfo | null | undefined;

  const images: PublicPostImage[] = (imagesData ?? []).map((image) => ({
    id: image.id,
    post_id: image.post_id,
    storage_path: image.storage_path,
    alt_text: image.alt_text,
    sort_order: image.sort_order,
    url: publicMediaUrl(image.storage_path),
  }));

  const detail: PublicPost = {
    id: post.id,
    kind: post.kind as PublicPostKind,
    title: post.title,
    body: post.body,
    event_on: post.event_on,
    is_published: post.is_published,
    published_at: post.published_at,
    cover_path: post.cover_path,
    cover_url: publicMediaUrl(post.cover_path),
    sort_order: post.sort_order,
    created_at: post.created_at,
    created_by_name: post.created_by_name,
    updated_at: post.updated_at,
    images,
  };

  return <PublicPostDetailView info={info ?? null} post={detail} />;
}

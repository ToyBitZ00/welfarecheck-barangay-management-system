import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentRole } from "@/lib/auth/roles";
import { publicMediaUrl } from "@/lib/public/media";
import PublicPostForm from "@/components/public/public-post-form";
import PublicPostImagesForm from "@/components/public/public-post-images-form";
import { Button, PageHeader } from "@/components/ui/primitives";
import type {
  PublicPost,
  PublicPostImage,
  PublicPostKind,
} from "@/components/public/types";
import {
  deletePublicPost,
  deletePublicPostImage,
  setPublicPostCover,
  updatePublicPost,
  uploadPublicPostImage,
} from "../../actions";

export default async function EditPublicPostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const role = await getCurrentRole();
  if (!role || !["admin", "secretary"].includes(role)) {
    redirect("/dashboard/public");
  }

  const { id } = await params;
  const supabase = await createClient();
  const [{ data: post }, { data: imagesData }] = await Promise.all([
    supabase
      .from("public_posts")
      .select(
        "id, kind, title, body, event_on, is_published, published_at, cover_path, sort_order, created_at, created_by_name, updated_at"
      )
      .eq("id", id)
      .maybeSingle(),
    supabase
      .from("public_post_images")
      .select("id, post_id, storage_path, alt_text, sort_order")
      .eq("post_id", id)
      .order("sort_order"),
  ]);

  if (!post) notFound();

  const postRow: PublicPost = {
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
  };

  const images: PublicPostImage[] = (imagesData ?? []).map((image) => ({
    id: image.id,
    post_id: image.post_id,
    storage_path: image.storage_path,
    alt_text: image.alt_text,
    sort_order: image.sort_order,
    url: publicMediaUrl(image.storage_path),
  }));

  return (
    <div className="mx-auto max-w-xl space-y-10">
      <div>
        <PageHeader
          title="Edit public post"
          titleClassName="mb-4 text-2xl font-semibold"
        />
        <PublicPostForm
          action={updatePublicPost.bind(null, id)}
          post={postRow}
          cancelHref="/dashboard/public"
          submitLabel="Save changes"
        />
      </div>

      <section>
        <h2 className="mb-3 text-lg font-semibold">Images</h2>
        <PublicPostImagesForm
          postId={id}
          images={images}
          coverPath={post.cover_path}
          uploadAction={uploadPublicPostImage}
          deleteAction={deletePublicPostImage}
          setCoverAction={setPublicPostCover}
        />
      </section>

      <form action={deletePublicPost} className="border-t pt-6">
        <input type="hidden" name="post_id" value={id} />
        <Button
          type="submit"
          className="rounded-control border border-red-200 px-3 py-2 text-sm text-red-700"
        >
          Delete post
        </Button>
      </form>
    </div>
  );
}

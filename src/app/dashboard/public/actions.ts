"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentRole, type UserRole } from "@/lib/auth/roles";
import { extensionForMime, isAllowedPublicImageType } from "@/lib/public/media";
import type {
  PublicActionState,
  PublicPostKind,
} from "@/components/public/types";

const WRITE_ROLES: UserRole[] = ["admin", "secretary"];
const KINDS: PublicPostKind[] = ["project", "activity"];

function requireWriteRole(role: UserRole | null) {
  if (!role || !WRITE_ROLES.includes(role)) {
    throw new Error("Not authorized");
  }
}

function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

async function actor(supabase: Awaited<ReturnType<typeof createClient>>) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authorized");
  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", user.id)
    .maybeSingle();
  return { id: user.id, name: profile?.full_name?.trim() || "Unknown" };
}

function revalidatePublic(postId?: string) {
  revalidatePath("/");
  revalidatePath("/dashboard/public");
  if (postId) {
    revalidatePath(`/posts/${postId}`);
    revalidatePath(`/dashboard/public/${postId}/edit`);
  }
}

function parsePostFields(formData: FormData) {
  const kind = text(formData, "kind") as PublicPostKind;
  const title = text(formData, "title");
  const body = String(formData.get("body") ?? "");
  const eventOn = text(formData, "event_on");
  const sortRaw = text(formData, "sort_order");
  const isPublished =
    formData.get("is_published") === "on" ||
    formData.get("is_published") === "true";

  const fields: Record<string, string> = {};
  if (!KINDS.includes(kind)) fields.kind = "Choose project or activity.";
  if (!title) fields.title = "Title is required.";
  if (title.length > 200) fields.title = "Title is too long.";
  const sortOrder = Number(sortRaw || "0");
  if (!Number.isFinite(sortOrder)) fields.sort_order = "Invalid sort order.";

  return {
    fields,
    values: {
      kind,
      title,
      body,
      event_on: eventOn || null,
      sort_order: Number.isFinite(sortOrder) ? Math.trunc(sortOrder) : 0,
      is_published: isPublished,
    },
  };
}

export async function savePublicSettings(
  _prev: PublicActionState,
  formData: FormData
): Promise<PublicActionState> {
  const role = await getCurrentRole();
  requireWriteRole(role);

  const publicIntro = text(formData, "public_intro");
  const facebookUrl = text(formData, "facebook_url");
  const fields: Record<string, string> = {};

  if (publicIntro.length > 500) {
    fields.public_intro = "Intro must be 500 characters or fewer.";
  }
  if (facebookUrl) {
    try {
      const url = new URL(facebookUrl);
      if (url.protocol !== "https:" && url.protocol !== "http:") {
        fields.facebook_url = "Use an http(s) Facebook URL.";
      }
    } catch {
      fields.facebook_url = "Enter a valid URL.";
    }
  }
  if (Object.keys(fields).length)
    return { fields, error: "Fix the highlighted fields." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("barangay_settings")
    .update({
      public_intro: publicIntro || null,
      facebook_url: facebookUrl || null,
    })
    .eq("id", 1);
  if (error) return { error: error.message };

  revalidatePublic();
  return {};
}

export async function createPublicPost(
  _prev: PublicActionState,
  formData: FormData
): Promise<PublicActionState> {
  const role = await getCurrentRole();
  requireWriteRole(role);

  const parsed = parsePostFields(formData);
  if (Object.keys(parsed.fields).length) {
    return { fields: parsed.fields, error: "Fix the highlighted fields." };
  }

  const supabase = await createClient();
  const who = await actor(supabase);
  const { data, error } = await supabase
    .from("public_posts")
    .insert({
      ...parsed.values,
      created_by: who.id,
      created_by_name: who.name,
    })
    .select("id")
    .single();

  if (error) return { error: error.message };
  revalidatePublic(data.id);
  redirect(`/dashboard/public/${data.id}/edit`);
}

export async function updatePublicPost(
  postId: string,
  _prev: PublicActionState,
  formData: FormData
): Promise<PublicActionState> {
  const role = await getCurrentRole();
  requireWriteRole(role);

  const parsed = parsePostFields(formData);
  if (Object.keys(parsed.fields).length) {
    return { fields: parsed.fields, error: "Fix the highlighted fields." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("public_posts")
    .update(parsed.values)
    .eq("id", postId);

  if (error) return { error: error.message };
  revalidatePublic(postId);
  return {};
}

export async function deletePublicPost(formData: FormData) {
  const role = await getCurrentRole();
  requireWriteRole(role);
  const postId = text(formData, "post_id");
  if (!postId) throw new Error("Post is required.");

  const supabase = await createClient();
  const { data: images } = await supabase
    .from("public_post_images")
    .select("storage_path")
    .eq("post_id", postId);

  if (images?.length) {
    await supabase.storage
      .from("public-media")
      .remove(images.map((row) => row.storage_path));
  }

  const { error } = await supabase
    .from("public_posts")
    .delete()
    .eq("id", postId);
  if (error) throw new Error(error.message);

  revalidatePublic(postId);
  redirect("/dashboard/public");
}

export async function uploadPublicPostImage(
  _prev: PublicActionState,
  formData: FormData
): Promise<PublicActionState> {
  const role = await getCurrentRole();
  requireWriteRole(role);

  const postId = text(formData, "post_id");
  const altText = text(formData, "alt_text");
  const sortRaw = text(formData, "sort_order");
  const file = formData.get("file");

  const fields: Record<string, string> = {};
  if (!postId) return { error: "Post is required." };
  if (!altText) fields.alt_text = "Alt text is required.";
  if (altText.length > 200) fields.alt_text = "Alt text is too long.";
  if (!(file instanceof File) || file.size === 0) {
    return { error: "Choose an image file." };
  }
  if (!isAllowedPublicImageType(file.type)) {
    return { error: "Only JPEG, PNG, or WebP images are allowed." };
  }
  if (file.size > 5 * 1024 * 1024) {
    return { error: "Image must be 5 MB or smaller." };
  }
  const sortOrder = Number(sortRaw || "0");
  if (!Number.isFinite(sortOrder)) fields.sort_order = "Invalid sort order.";
  if (Object.keys(fields).length) {
    return { fields, error: "Fix the highlighted fields." };
  }

  const supabase = await createClient();
  const { data: post } = await supabase
    .from("public_posts")
    .select("id, cover_path")
    .eq("id", postId)
    .maybeSingle();
  if (!post) return { error: "Post not found." };

  const ext = extensionForMime(file.type);
  const objectId = crypto.randomUUID();
  const storagePath = `posts/${postId}/${objectId}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const { error: uploadError } = await supabase.storage
    .from("public-media")
    .upload(storagePath, buffer, {
      contentType: file.type,
      upsert: false,
    });
  if (uploadError) return { error: uploadError.message };

  const { error: insertError } = await supabase
    .from("public_post_images")
    .insert({
      post_id: postId,
      storage_path: storagePath,
      alt_text: altText,
      sort_order: Math.trunc(sortOrder),
    });
  if (insertError) {
    await supabase.storage.from("public-media").remove([storagePath]);
    return { error: insertError.message };
  }

  if (!post.cover_path) {
    await supabase
      .from("public_posts")
      .update({ cover_path: storagePath })
      .eq("id", postId);
  }

  revalidatePublic(postId);
  return {};
}

export async function deletePublicPostImage(formData: FormData) {
  const role = await getCurrentRole();
  requireWriteRole(role);
  const imageId = text(formData, "image_id");
  const postId = text(formData, "post_id");
  if (!imageId || !postId) throw new Error("Image is required.");

  const supabase = await createClient();
  const { data: image } = await supabase
    .from("public_post_images")
    .select("id, storage_path, post_id")
    .eq("id", imageId)
    .eq("post_id", postId)
    .maybeSingle();
  if (!image) throw new Error("Image not found.");

  const { error } = await supabase
    .from("public_post_images")
    .delete()
    .eq("id", imageId);
  if (error) throw new Error(error.message);

  await supabase.storage.from("public-media").remove([image.storage_path]);

  const { data: post } = await supabase
    .from("public_posts")
    .select("cover_path")
    .eq("id", postId)
    .maybeSingle();
  if (post?.cover_path === image.storage_path) {
    const { data: next } = await supabase
      .from("public_post_images")
      .select("storage_path")
      .eq("post_id", postId)
      .order("sort_order")
      .limit(1)
      .maybeSingle();
    await supabase
      .from("public_posts")
      .update({ cover_path: next?.storage_path ?? null })
      .eq("id", postId);
  }

  revalidatePublic(postId);
}

export async function setPublicPostCover(formData: FormData) {
  const role = await getCurrentRole();
  requireWriteRole(role);
  const postId = text(formData, "post_id");
  const storagePath = text(formData, "storage_path");
  if (!postId || !storagePath) throw new Error("Cover image is required.");

  const supabase = await createClient();
  const { data: image } = await supabase
    .from("public_post_images")
    .select("id")
    .eq("post_id", postId)
    .eq("storage_path", storagePath)
    .maybeSingle();
  if (!image) throw new Error("Image not found on this post.");

  const { error } = await supabase
    .from("public_posts")
    .update({ cover_path: storagePath })
    .eq("id", postId);
  if (error) throw new Error(error.message);

  revalidatePublic(postId);
}

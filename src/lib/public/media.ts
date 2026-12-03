const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export function isAllowedPublicImageType(mime: string) {
  return ALLOWED_IMAGE_TYPES.has(mime);
}

export function publicMediaUrl(storagePath: string | null | undefined) {
  if (!storagePath) return null;
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
  if (!base) return null;
  const path = storagePath.replace(/^\//, "");
  return `${base}/storage/v1/object/public/public-media/${path}`;
}

export function extensionForMime(mime: string) {
  if (mime === "image/png") return "png";
  if (mime === "image/webp") return "webp";
  return "jpg";
}

"use client";

import { useActionState } from "react";
import { Button, Input } from "@/components/ui/primitives";
import type { PublicPostImagesFormProps } from "./types";

export default function PublicPostImagesForm({
  postId,
  images,
  coverPath,
  uploadAction,
  deleteAction,
  setCoverAction,
}: PublicPostImagesFormProps) {
  const [state, formAction, pending] = useActionState(uploadAction, {});
  const input = "w-full rounded-control border p-control text-sm";

  return (
    <div className="max-w-xl space-y-4">
      <form
        action={formAction}
        className="space-y-3 rounded-control border p-4"
      >
        <h3 className="text-sm font-semibold">Upload image</h3>
        <p className="text-xs text-stone-600">
          JPEG, PNG, or WebP only. Use generic alt text (no resident names).
        </p>
        {state.error ? (
          <p role="alert" className="text-sm text-red-600">
            {state.error}
          </p>
        ) : null}
        <input type="hidden" name="post_id" value={postId} />
        <label className="block space-y-1 text-sm">
          <span>File</span>
          <Input
            name="file"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            required
            className={input}
          />
        </label>
        <label className="block space-y-1 text-sm">
          <span>Alt text</span>
          <Input
            name="alt_text"
            required
            defaultValue="Barangay project photo"
            placeholder="Barangay hall renovation"
            className={input}
          />
          {state.fields?.alt_text ? (
            <span className="text-red-600">{state.fields.alt_text}</span>
          ) : null}
        </label>
        <label className="block space-y-1 text-sm">
          <span>Sort order</span>
          <Input
            name="sort_order"
            type="number"
            defaultValue={images.length}
            className={input}
          />
        </label>
        <Button
          type="submit"
          disabled={pending}
          className="rounded-control bg-action px-3 py-2 text-sm text-white disabled:opacity-60"
        >
          {pending ? "Uploading…" : "Upload"}
        </Button>
      </form>

      {!images.length ? (
        <p className="text-sm text-stone-600">No images yet.</p>
      ) : (
        <ul className="space-y-3">
          {images.map((image) => (
            <li
              key={image.id}
              className="flex flex-col gap-3 rounded-control border p-3 sm:flex-row sm:items-center"
            >
              {image.url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={image.url}
                  alt={image.alt_text || "Uploaded photo"}
                  className="h-24 w-full rounded object-cover sm:w-32"
                />
              ) : (
                <div className="flex h-24 w-full items-center justify-center rounded border border-dashed text-xs text-stone-500 sm:w-32">
                  No preview
                </div>
              )}
              <div className="min-w-0 flex-1 space-y-1 text-sm">
                <p className="truncate font-medium">
                  {image.alt_text || "(no alt)"}
                </p>
                <p className="truncate text-xs text-stone-500">
                  {image.storage_path}
                </p>
                {coverPath === image.storage_path ? (
                  <p className="text-xs font-medium text-emerald-800">Cover</p>
                ) : null}
              </div>
              <div className="flex flex-wrap gap-2">
                {coverPath !== image.storage_path ? (
                  <form action={setCoverAction}>
                    <input type="hidden" name="post_id" value={postId} />
                    <input
                      type="hidden"
                      name="storage_path"
                      value={image.storage_path}
                    />
                    <Button
                      type="submit"
                      className="rounded-control border px-2 py-1 text-xs"
                    >
                      Set cover
                    </Button>
                  </form>
                ) : null}
                <form action={deleteAction}>
                  <input type="hidden" name="image_id" value={image.id} />
                  <input type="hidden" name="post_id" value={postId} />
                  <Button
                    type="submit"
                    className="rounded-control border border-red-200 px-2 py-1 text-xs text-red-700"
                  >
                    Delete
                  </Button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

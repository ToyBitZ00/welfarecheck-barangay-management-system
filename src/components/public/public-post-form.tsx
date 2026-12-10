"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  Button,
  Checkbox,
  Input,
  Select,
  Textarea,
} from "@/components/ui/primitives";
import type { PublicPostFormProps } from "./types";

export default function PublicPostForm({
  action,
  post,
  cancelHref,
  submitLabel,
}: PublicPostFormProps) {
  const [state, formAction, pending] = useActionState(action, {});
  const input = "w-full rounded-control border p-control text-sm";

  return (
    <form action={formAction} className="max-w-xl space-y-2">
      {state.error ? (
        <p role="alert" className="text-sm text-red-600">
          {state.error}
        </p>
      ) : null}

      <label className="block space-y-1 text-sm">
        <span>Kind</span>
        <Select
          name="kind"
          required
          defaultValue={post?.kind ?? "project"}
          className={input}
        >
          <option value="project">Project</option>
          <option value="activity">Activity</option>
        </Select>
      </label>

      <label className="block space-y-1 text-sm">
        <span>Title</span>
        <Input
          name="title"
          required
          defaultValue={post?.title ?? ""}
          className={input}
        />
        {state.fields?.title ? (
          <span className="text-red-600">{state.fields.title}</span>
        ) : null}
      </label>

      <label className="block space-y-1 text-sm">
        <span>Body</span>
        <Textarea
          name="body"
          rows={5}
          defaultValue={post?.body ?? ""}
          className={input}
        />
      </label>

      <div className="grid gap-2 sm:grid-cols-2">
        <label className="block space-y-1 text-sm">
          <span>Event / date</span>
          <Input
            name="event_on"
            type="date"
            defaultValue={post?.event_on ?? ""}
            className={input}
          />
        </label>
        <label className="block space-y-1 text-sm">
          <span>Sort order</span>
          <Input
            name="sort_order"
            type="number"
            defaultValue={post?.sort_order ?? 0}
            className={input}
          />
        </label>
      </div>

      <label className="flex items-center gap-2 text-sm">
        <Checkbox
          name="is_published"
          defaultChecked={post?.is_published ?? false}
        />
        <span>Published</span>
      </label>

      <div className="flex flex-wrap gap-2 pt-2">
        <Button
          type="submit"
          disabled={pending}
          className="rounded-control bg-action px-4 py-2 text-sm text-white disabled:opacity-60"
        >
          {pending ? "Saving…" : submitLabel}
        </Button>
        <Link
          href={cancelHref}
          className="rounded-control border px-4 py-2 text-sm"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}

"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  Button,
  Input,
  Select,
  Textarea,
} from "@/components/ui/primitives";
import type { ProgramActionState, ProgramFormProps } from "./types";

export default function ProgramForm({
  action,
  types,
  program,
  cancelHref,
  submitLabel,
}: ProgramFormProps) {
  const [state, formAction, pending] = useActionState<
    ProgramActionState,
    FormData
  >(action, {});
  const input = "w-full rounded-control border p-control text-sm";

  return (
    <form action={formAction} className="max-w-xl space-y-3">
      {state.error && (
        <p role="alert" className="text-sm text-red-600">
          {state.error}
        </p>
      )}

      <label className="block space-y-1 text-sm">
        <span>Type</span>
        <Select
          name="type_id"
          required
          defaultValue={program?.type_id ?? ""}
          className={input}
        >
          <option value="">Select type</option>
          {types
            .filter((type) => type.is_active || type.id === program?.type_id)
            .map((type) => (
              <option key={type.id} value={type.id}>
                {type.name}
                {type.allows_payouts ? " (payouts)" : ""}
              </option>
            ))}
        </Select>
        {state.fields?.type_id && (
          <span className="text-red-600">{state.fields.type_id}</span>
        )}
      </label>

      <label className="block space-y-1 text-sm">
        <span>Title</span>
        <Input
          name="title"
          required
          defaultValue={program?.title ?? ""}
          className={input}
        />
        {state.fields?.title && (
          <span className="text-red-600">{state.fields.title}</span>
        )}
      </label>

      <label className="block space-y-1 text-sm">
        <span>Description</span>
        <Textarea
          name="description"
          rows={3}
          defaultValue={program?.description ?? ""}
          className={input}
        />
      </label>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block space-y-1 text-sm">
          <span>Status</span>
          <Select
            name="status"
            defaultValue={program?.status ?? "draft"}
            className={input}
          >
            <option value="draft">Draft</option>
            <option value="active">Active</option>
            {program && <option value="closed">Closed</option>}
          </Select>
        </label>
        <label className="block space-y-1 text-sm">
          <span>Source</span>
          <Select
            name="source"
            defaultValue={program?.source ?? "barangay"}
            className={input}
          >
            <option value="barangay">Barangay</option>
            <option value="municipal">Municipal</option>
            <option value="provincial">Provincial</option>
            <option value="other">Other</option>
          </Select>
        </label>
      </div>

      <label className="block space-y-1 text-sm">
        <span>Source detail</span>
        <Input
          name="source_detail"
          defaultValue={program?.source_detail ?? ""}
          placeholder="e.g. DSWD, municipal LGU"
          className={input}
        />
      </label>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block space-y-1 text-sm">
          <span>Starts on</span>
          <Input
            type="date"
            name="starts_on"
            defaultValue={program?.starts_on ?? ""}
            className={input}
          />
        </label>
        <label className="block space-y-1 text-sm">
          <span>Ends on</span>
          <Input
            type="date"
            name="ends_on"
            defaultValue={program?.ends_on ?? ""}
            className={input}
          />
        </label>
      </div>

      <label className="block space-y-1 text-sm">
        <span>Notes</span>
        <Textarea
          name="notes"
          rows={3}
          defaultValue={program?.notes ?? ""}
          className={input}
        />
      </label>

      <div className="flex flex-wrap gap-2 pt-2">
        <Button
          type="submit"
          disabled={pending}
          className="rounded-control bg-action px-3 py-2 text-sm text-white disabled:opacity-60"
        >
          {pending ? "Saving…" : submitLabel}
        </Button>
        <Link href={cancelHref} className="rounded-control border px-3 py-2 text-sm">
          Cancel
        </Link>
      </div>
    </form>
  );
}

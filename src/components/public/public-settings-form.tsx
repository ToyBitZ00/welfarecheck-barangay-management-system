"use client";

import { useActionState } from "react";
import { Button, Input, Textarea } from "@/components/ui/primitives";
import type { PublicSettingsFormProps } from "./types";

export default function PublicSettingsForm({
  settings,
  action,
}: PublicSettingsFormProps) {
  const [state, formAction, pending] = useActionState(action, {});
  const input = "w-full rounded-control border p-control text-sm";

  return (
    <form action={formAction} className="max-w-xl space-y-3">
      {state.error ? (
        <p role="alert" className="text-sm text-red-600">
          {state.error}
        </p>
      ) : null}
      <label className="block space-y-1 text-sm">
        <span>Public intro</span>
        <Textarea
          name="public_intro"
          rows={3}
          defaultValue={settings?.public_intro ?? ""}
          placeholder="Short blurb shown on the public landing page"
          className={input}
        />
        {state.fields?.public_intro ? (
          <span className="text-red-600">{state.fields.public_intro}</span>
        ) : null}
      </label>
      <label className="block space-y-1 text-sm">
        <span>Facebook page URL</span>
        <Input
          name="facebook_url"
          type="url"
          defaultValue={settings?.facebook_url ?? ""}
          placeholder="https://facebook.com/..."
          className={input}
        />
        {state.fields?.facebook_url ? (
          <span className="text-red-600">{state.fields.facebook_url}</span>
        ) : null}
      </label>
      <Button
        type="submit"
        disabled={pending}
        className="rounded-control bg-action px-3 py-2 text-sm text-white disabled:opacity-60"
      >
        {pending ? "Saving…" : "Save public settings"}
      </Button>
    </form>
  );
}

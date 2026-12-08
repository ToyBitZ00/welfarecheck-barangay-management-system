"use client";

import { useActionState } from "react";
import { Button, Input, Textarea } from "@/components/ui/primitives";
import type { PublicSettingsFormProps } from "./types";
import "./public-cms.css";

export default function PublicSettingsForm({
  settings,
  action,
}: PublicSettingsFormProps) {
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <form action={formAction} className="wc-cms-card">
      {state.error ? (
        <p role="alert" className="wc-cms-alert">
          {state.error}
        </p>
      ) : null}

      <label className="wc-cms-field">
        Public intro
        <Textarea
          name="public_intro"
          rows={3}
          defaultValue={settings?.public_intro ?? ""}
          placeholder="Short blurb shown on the public landing page"
          className="wc-field"
        />
        {state.fields?.public_intro ? (
          <span className="wc-cms-field-error">{state.fields.public_intro}</span>
        ) : null}
      </label>

      <label className="wc-cms-field">
        Facebook page URL
        <Input
          name="facebook_url"
          type="url"
          defaultValue={settings?.facebook_url ?? ""}
          placeholder="https://facebook.com/..."
          className="wc-field"
        />
        {state.fields?.facebook_url ? (
          <span className="wc-cms-field-error">{state.fields.facebook_url}</span>
        ) : null}
      </label>

      <div className="wc-cms-actions">
        <Button
          type="submit"
          disabled={pending}
          className="wc-btn wc-btn-primary wc-btn-row"
        >
          {pending ? "Saving…" : "Save public settings"}
        </Button>
      </div>
    </form>
  );
}

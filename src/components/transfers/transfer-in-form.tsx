"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Button, Input, Select, Textarea } from "@/components/ui/primitives";
import type { TransferActionState, TransferInFormProps } from "./types";

export default function TransferInForm({
  action,
  defaults,
}: TransferInFormProps) {
  const [state, formAction, pending] = useActionState<
    TransferActionState,
    FormData
  >(action, {});
  const input = "w-full rounded-control border p-control";

  return (
    <form action={formAction} className="max-w-xl space-y-2">
      {state.error && (
        <p role="alert" className="text-sm text-red-600">
          {state.error}
        </p>
      )}

      <fieldset className="space-y-2 rounded border p-4">
        <legend className="px-1 text-sm font-medium">Person transferring in</legend>
        <Input
          name="first_name"
          required
          placeholder="First name"
          className={input}
        />
        <Input name="middle_name" placeholder="Middle name" className={input} />
        <Input
          name="last_name"
          required
          placeholder="Last name"
          className={input}
        />
        <label className="block space-y-1 text-sm">
          <span>Birthdate</span>
          <Input name="birthdate" type="date" required className={input} />
        </label>
        <Select name="sex" className={input} defaultValue="">
          <option value="">Sex (optional)</option>
          <option value="male">Male</option>
          <option value="female">Female</option>
        </Select>
        <Select name="civil_status" className={input} defaultValue="">
          <option value="">Civil status (optional)</option>
          <option value="single">Single</option>
          <option value="married">Married</option>
          <option value="widowed">Widowed</option>
          <option value="separated">Separated</option>
        </Select>
        <Input name="purok" placeholder="Purok (optional)" className={input} />
      </fieldset>

      <fieldset className="space-y-2 rounded border p-4">
        <legend className="px-1 text-sm font-medium">From</legend>
        <Input
          name="from_barangay"
          required
          placeholder="Origin barangay"
          className={input}
        />
        <Input
          name="from_municipality"
          placeholder="Municipality"
          className={input}
        />
        <Input name="from_province" placeholder="Province" className={input} />
      </fieldset>

      <fieldset className="space-y-2 rounded border p-4">
        <legend className="px-1 text-sm font-medium">To (this barangay)</legend>
        <Input
          name="to_barangay"
          required
          defaultValue={defaults.barangay}
          placeholder="Barangay"
          className={input}
        />
        <Input
          name="to_municipality"
          defaultValue={defaults.municipality}
          placeholder="Municipality"
          className={input}
        />
        <Input
          name="to_province"
          defaultValue={defaults.province}
          placeholder="Province"
          className={input}
        />
      </fieldset>

      <label className="block space-y-1 text-sm">
        <span>Notes</span>
        <Textarea name="notes" rows={3} className={input} />
      </label>

      <div className="flex gap-2">
        <Button
          disabled={pending}
          className="rounded-control bg-action px-4 py-2 text-white disabled:opacity-50"
        >
          {pending ? "Saving…" : "Create transfer in"}
        </Button>
        <Link href="/dashboard/transfers" className="px-4 py-2 underline">
          Cancel
        </Link>
      </div>
    </form>
  );
}

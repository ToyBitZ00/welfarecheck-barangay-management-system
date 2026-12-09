"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import {
  Button,
  Checkbox,
  Input,
  Select,
  Textarea,
} from "@/components/ui/primitives";
import type {
  ResidentActionState,
  ResidentFormProps,
  ResidentValues,
} from "./types";
import ResidentBadge from "./resident-badge";
import ResidentDiscardDialog from "./resident-discard-dialog";
import { isSenior } from "./resident-utils";

function buildInitialValues(
  resident: ResidentFormProps["resident"]
): ResidentValues {
  return {
    first_name: resident?.first_name ?? "",
    middle_name: resident?.middle_name ?? "",
    last_name: resident?.last_name ?? "",
    birthdate: resident?.birthdate ?? "",
    sex: resident?.sex ?? "",
    civil_status: resident?.civil_status?.toLowerCase() ?? "",
    purok: resident?.purok ?? "",
    is_voter: resident?.is_voter ?? false,
    is_pwd: resident?.is_pwd ?? false,
    pwd_details: resident?.pwd_details ?? "",
    is_solo_parent: resident?.is_solo_parent ?? false,
    solo_parent_child_studying:
      resident?.solo_parent_child_studying ?? false,
    is_4ps: resident?.is_4ps ?? false,
    status: resident?.status ?? "active",
    contact_no: resident?.contact_no ?? "",
    household_id: resident?.household_id ?? "",
  };
}

export default function ResidentForm({
  action,
  households,
  resident,
  onCancel,
  onDirtyChange,
}: ResidentFormProps) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState<ResidentActionState, FormData>(
    action,
    {}
  );
  const [values, setValues] = useState<ResidentValues>(() =>
    buildInitialValues(resident)
  );
  const [dirty, setDirty] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const field = "wc-field";
  const selectField = "wc-select";
  const setText = (fieldName: keyof ResidentValues, value: string) => {
    setDirty(true);
    setValues((current) => ({ ...current, [fieldName]: value }));
  };
  const setChecked = (fieldName: keyof ResidentValues, checked: boolean) => {
    setDirty(true);
    setValues((current) => ({ ...current, [fieldName]: checked }));
  };
  const senior = isSenior(values.birthdate);

  function leaveForm() {
    setDirty(false);
    setConfirmDiscard(false);
    if (onCancel) onCancel();
    else router.push("/dashboard/residents");
  }

  function requestCancel() {
    if (dirty) setConfirmDiscard(true);
    else leaveForm();
  }

  useEffect(() => {
    onDirtyChange?.(dirty);
  }, [dirty, onDirtyChange]);

  return (
    <>
    <form action={formAction} className="wc-form-stack">
      {state.error && (
        <p className="text-base" style={{ color: "var(--danger)" }} role="alert">
          {state.error}
        </p>
      )}
      {state.duplicate && (
        <div
          className="rounded-control p-4 text-base"
          style={{
            border: "1px solid var(--badge-recheck)",
            background: "var(--accent-muted)",
            color: "var(--ink)",
          }}
        >
          <p>
            A resident with the same name and birthdate already exists:{" "}
            <Link
              href={`/dashboard/residents/${state.duplicate.id}/edit`}
              className="font-semibold underline"
            >
              {state.duplicate.name}
            </Link>
            .
          </p>
          <Button
            name="save_anyway"
            value="true"
            disabled={pending}
            className="wc-btn wc-btn-primary mt-2 disabled:opacity-50"
          >
            Save anyway
          </Button>
        </div>
      )}
      <Input
        name="first_name"
        placeholder="First name"
        required
        value={values.first_name}
        onChange={(event) => setText("first_name", event.target.value)}
        className={field}
      />
      <Input
        name="middle_name"
        placeholder="Middle name"
        value={values.middle_name}
        onChange={(event) => setText("middle_name", event.target.value)}
        className={field}
      />
      <Input
        name="last_name"
        placeholder="Last name"
        required
        value={values.last_name}
        onChange={(event) => setText("last_name", event.target.value)}
        className={field}
      />
      <label className="block space-y-1 text-base">
        <span>Birthdate</span>
        <Input
          name="birthdate"
          type="date"
          required
          value={values.birthdate}
          onChange={(event) => setText("birthdate", event.target.value)}
          className={field}
        />
      </label>
      {senior && <ResidentBadge label="Senior" variant="senior" />}
      <Select
        name="sex"
        required
        value={values.sex}
        onChange={(event) => setText("sex", event.target.value)}
        className={selectField}
      >
        <option value="" disabled>
          Sex
        </option>
        <option value="male">Male</option>
        <option value="female">Female</option>
      </Select>
      <Select
        name="civil_status"
        value={values.civil_status}
        onChange={(event) => setText("civil_status", event.target.value)}
        className={selectField}
      >
        <option value="">Civil status</option>
        <option value="single">Single</option>
        <option value="married">Married</option>
        <option value="widowed">Widowed</option>
        <option value="separated">Separated</option>
      </Select>
      <Input
        name="purok"
        placeholder="Purok"
        value={values.purok}
        onChange={(event) => setText("purok", event.target.value)}
        className={field}
      />
      <label className="flex items-center gap-2 text-base">
        <Checkbox
          name="is_voter"
          value="true"
          checked={values.is_voter}
          onChange={(event) => setChecked("is_voter", event.target.checked)}
        />
        Registered voter
      </label>
      <fieldset className="wc-fieldset space-y-2">
        <legend>Sectors</legend>
        <label className="flex items-center gap-2 text-base">
          <Checkbox
            name="is_pwd"
            value="true"
            checked={values.is_pwd}
            onChange={(event) => setChecked("is_pwd", event.target.checked)}
          />
          PWD
        </label>
        {values.is_pwd && (
          <label className="block space-y-1 text-base">
            <span>PWD details</span>
            <Textarea
              name="pwd_details"
              value={values.pwd_details}
              onChange={(event) => setText("pwd_details", event.target.value)}
              className={field}
              rows={3}
            />
          </label>
        )}
        <label className="flex items-center gap-2 text-base">
          <Checkbox
            name="is_solo_parent"
            value="true"
            checked={values.is_solo_parent}
            onChange={(event) =>
              setChecked("is_solo_parent", event.target.checked)
            }
          />
          Solo parent
        </label>
        {values.is_solo_parent && (
          <label className="flex items-center gap-2 text-base">
            <Checkbox
              name="solo_parent_child_studying"
              value="true"
              checked={values.solo_parent_child_studying}
              onChange={(event) =>
                setChecked(
                  "solo_parent_child_studying",
                  event.target.checked
                )
              }
            />
            Has a child currently studying
          </label>
        )}
        <label className="flex items-center gap-2 text-base">
          <Checkbox
            name="is_4ps"
            value="true"
            checked={values.is_4ps}
            onChange={(event) => setChecked("is_4ps", event.target.checked)}
          />
          4Ps
        </label>
      </fieldset>
      {values.status === "transferred_out" ? (
        <div className="space-y-1 text-base">
          <p>
            Status: <span className="font-medium">Transferred out</span> (set
            by transfer endorsement)
          </p>
          <input type="hidden" name="status" value="transferred_out" />
          <Link href="/dashboard/transfers" className="inline-block underline">
            View transfers
          </Link>
        </div>
      ) : (
        <Select
          name="status"
          value={values.status === "deceased" ? "deceased" : "active"}
          onChange={(event) => setText("status", event.target.value)}
          className={selectField}
        >
          <option value="active">Active</option>
          <option value="deceased">Deceased</option>
        </Select>
      )}
      <Input
        name="contact_no"
        placeholder="Contact no. (09XXXXXXXXX)"
        inputMode="numeric"
        maxLength={11}
        pattern="09[0-9]{9}"
        title="11 digits, starting with 09"
        value={values.contact_no}
        onChange={(event) => setText("contact_no", event.target.value)}
        className={field}
      />
      <Select
        name="household_id"
        value={values.household_id}
        onChange={(event) => setText("household_id", event.target.value)}
        className={selectField}
      >
        <option value="">No household</option>
        {households.map((household) => (
          <option key={household.id} value={household.id}>
            {household.household_no} - {household.address}
          </option>
        ))}
      </Select>
      <div className="flex flex-row items-center gap-2 pt-1">
        <Button
          disabled={pending}
          className="wc-btn wc-btn-primary wc-btn-row disabled:opacity-50"
        >
          {pending ? "Saving..." : "Save"}
        </Button>
        <Button
          type="button"
          onClick={requestCancel}
          className="wc-btn wc-btn-secondary wc-btn-row"
        >
          Cancel
        </Button>
      </div>
    </form>
    <ResidentDiscardDialog
      open={confirmDiscard}
      onKeepEditing={() => setConfirmDiscard(false)}
      onDiscard={leaveForm}
    />
    </>
  );
}

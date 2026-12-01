"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import type { ResidentActionState } from "./actions";
import ResidentBadge from "./resident-badge";
import { isSenior } from "./resident-utils";

type HouseholdOption = {
  id: string;
  household_no: string;
  address: string;
};

type ResidentValues = {
  first_name: string;
  middle_name: string;
  last_name: string;
  birthdate: string;
  sex: string;
  civil_status: string;
  purok: string;
  is_voter: boolean;
  is_pwd: boolean;
  pwd_details: string;
  is_solo_parent: boolean;
  solo_parent_child_studying: boolean;
  is_4ps: boolean;
  status: string;
  contact_no: string;
  household_id: string;
};

type ResidentRecord = Partial<ResidentValues> & {
  first_name: string;
  last_name: string;
  birthdate: string;
  is_voter?: boolean | null;
  is_pwd?: boolean | null;
  is_solo_parent?: boolean | null;
  solo_parent_child_studying?: boolean | null;
  is_4ps?: boolean | null;
};

type ResidentAction = (
  previousState: ResidentActionState,
  formData: FormData
) => Promise<ResidentActionState>;

const emptyValues: ResidentValues = {
  first_name: "",
  middle_name: "",
  last_name: "",
  birthdate: "",
  sex: "",
  civil_status: "",
  purok: "",
  is_voter: false,
  is_pwd: false,
  pwd_details: "",
  is_solo_parent: false,
  solo_parent_child_studying: false,
  is_4ps: false,
  status: "active",
  contact_no: "",
  household_id: "",
};

export default function ResidentForm({
  action,
  households,
  resident,
}: {
  action: ResidentAction;
  households: HouseholdOption[];
  resident?: ResidentRecord;
}) {
  const [state, formAction, pending] = useActionState<ResidentActionState, FormData>(
    action,
    {}
  );
  const [values, setValues] = useState<ResidentValues>({
    ...emptyValues,
    ...resident,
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
  });
  const input = "w-full rounded border p-2";
  const setText = (field: keyof ResidentValues, value: string) =>
    setValues((current) => ({ ...current, [field]: value }));
  const setChecked = (field: keyof ResidentValues, checked: boolean) =>
    setValues((current) => ({ ...current, [field]: checked }));
  const senior = isSenior(values.birthdate);

  return (
    <form action={formAction} className="space-y-3">
      {state.error && <p className="text-sm text-red-600">{state.error}</p>}
      {state.duplicate && (
        <div className="rounded border border-amber-500 bg-amber-50 p-3 text-sm text-amber-950">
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
          <button
            name="save_anyway"
            value="true"
            disabled={pending}
            className="mt-2 rounded bg-amber-800 px-3 py-1.5 text-white disabled:opacity-50"
          >
            Save anyway
          </button>
        </div>
      )}
      <input
        name="first_name"
        placeholder="First name"
        required
        value={values.first_name}
        onChange={(event) => setText("first_name", event.target.value)}
        className={input}
      />
      <input
        name="middle_name"
        placeholder="Middle name"
        value={values.middle_name}
        onChange={(event) => setText("middle_name", event.target.value)}
        className={input}
      />
      <input
        name="last_name"
        placeholder="Last name"
        required
        value={values.last_name}
        onChange={(event) => setText("last_name", event.target.value)}
        className={input}
      />
      <label className="block space-y-1 text-sm">
        <span>Birthdate</span>
        <input
          name="birthdate"
          type="date"
          required
          value={values.birthdate}
          onChange={(event) => setText("birthdate", event.target.value)}
          className={input}
        />
      </label>
      {senior && (
        <ResidentBadge label="Senior" />
      )}
      <select
        name="sex"
        required
        value={values.sex}
        onChange={(event) => setText("sex", event.target.value)}
        className={input}
      >
        <option value="" disabled>
          Sex
        </option>
        <option value="male">Male</option>
        <option value="female">Female</option>
      </select>
      <select
        name="civil_status"
        value={values.civil_status}
        onChange={(event) => setText("civil_status", event.target.value)}
        className={input}
      >
        <option value="">Civil status</option>
        <option value="single">Single</option>
        <option value="married">Married</option>
        <option value="widowed">Widowed</option>
        <option value="separated">Separated</option>
      </select>
      <input
        name="purok"
        placeholder="Purok"
        value={values.purok}
        onChange={(event) => setText("purok", event.target.value)}
        className={input}
      />
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="is_voter"
          value="true"
          checked={values.is_voter}
          onChange={(event) => setChecked("is_voter", event.target.checked)}
        />
        Registered voter
      </label>
      <fieldset className="space-y-2 rounded border p-3">
        <legend className="px-1 text-sm font-medium">Sectors</legend>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            name="is_pwd"
            value="true"
            checked={values.is_pwd}
            onChange={(event) => setChecked("is_pwd", event.target.checked)}
          />
          PWD
        </label>
        {values.is_pwd && (
          <label className="block space-y-1 text-sm">
            <span>PWD details</span>
            <textarea
              name="pwd_details"
              value={values.pwd_details}
              onChange={(event) => setText("pwd_details", event.target.value)}
              className={input}
              rows={3}
            />
          </label>
        )}
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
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
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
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
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            name="is_4ps"
            value="true"
            checked={values.is_4ps}
            onChange={(event) => setChecked("is_4ps", event.target.checked)}
          />
          4Ps
        </label>
      </fieldset>
      <select
        name="status"
        value={values.status}
        onChange={(event) => setText("status", event.target.value)}
        className={input}
      >
        <option value="active">Active</option>
        <option value="transferred_out">Transferred out</option>
        <option value="deceased">Deceased</option>
      </select>
      <input
        name="contact_no"
        placeholder="Contact no. (09XXXXXXXXX)"
        inputMode="numeric"
        maxLength={11}
        pattern="09[0-9]{9}"
        title="11 digits, starting with 09"
        value={values.contact_no}
        onChange={(event) => setText("contact_no", event.target.value)}
        className={input}
      />
      <select
        name="household_id"
        value={values.household_id}
        onChange={(event) => setText("household_id", event.target.value)}
        className={input}
      >
        <option value="">No household</option>
        {households.map((household) => (
          <option key={household.id} value={household.id}>
            {household.household_no} - {household.address}
          </option>
        ))}
      </select>
      <div className="flex gap-3">
        <button
          disabled={pending}
          className="rounded bg-black px-4 py-2 text-white disabled:opacity-50"
        >
          {pending ? "Saving..." : "Save"}
        </button>
        <Link href="/dashboard/residents" className="px-4 py-2 underline">
          Cancel
        </Link>
      </div>
    </form>
  );
}

"use client";

import { useState } from "react";
import { saveOfficial, saveSignatories } from "./actions";

type Official = {
  id: string;
  position_code: string;
  position_title: string;
  full_name: string | null;
  is_active: boolean;
  sort_order: number;
};

type CertificateType = { id: string; code: string; name: string };
type AssignedSignatory = {
  type_id: string;
  position_code: string;
  sort_order: number;
};

const input = "rounded border p-2 text-sm";

export default function OfficialsEditor({
  officials,
  certificateTypes,
  assignedSignatories,
}: {
  officials: Official[];
  certificateTypes: CertificateType[];
  assignedSignatories: AssignedSignatory[];
}) {
  const [orderByType, setOrderByType] = useState<Record<string, string[]>>(
    Object.fromEntries(
      certificateTypes.map((type) => [
        type.id,
        assignedSignatories
        .filter(
          (entry) =>
            entry.type_id === type.id &&
            officials.some(
              (official) =>
                official.position_code === entry.position_code &&
                official.is_active
            )
        )
          .sort((a, b) => a.sort_order - b.sort_order)
          .map((entry) => entry.position_code),
      ])
    )
  );
  const activeOfficials = officials.filter((official) => official.is_active);

  function togglePosition(typeId: string, code: string) {
    setOrderByType((current) => {
      const selected = current[typeId] ?? [];
      return {
        ...current,
        [typeId]: selected.includes(code)
          ? selected.filter((item) => item !== code)
          : [...selected, code],
      };
    });
  }

  function movePosition(typeId: string, index: number, offset: number) {
    setOrderByType((current) => {
      const selected = [...(current[typeId] ?? [])];
      const destination = index + offset;
      if (destination < 0 || destination >= selected.length) return current;
      [selected[index], selected[destination]] = [
        selected[destination],
        selected[index],
      ];
      return { ...current, [typeId]: selected };
    });
  }

  return (
    <div className="grid gap-6">
      <section>
        <h2 className="mb-3 text-lg font-medium">Officials</h2>
        <div className="grid gap-3">
          {officials.map((official) => (
            <form
              action={saveOfficial}
              key={official.id}
              className="flex flex-wrap items-end gap-3 rounded border p-3"
            >
              <input type="hidden" name="id" value={official.id} />
              <div className="min-w-52 flex-1">
                <p className="mb-1 text-sm font-medium">
                  {official.position_title}
                </p>
                <label className="grid gap-1 text-xs">
                  Official name
                  <input
                    name="full_name"
                    maxLength={200}
                    defaultValue={official.full_name ?? ""}
                    className={`${input} w-full`}
                  />
                </label>
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  name="is_active"
                  defaultChecked={official.is_active}
                />
                Active
              </label>
              <button className="rounded border px-3 py-2 text-sm">
                Save official
              </button>
            </form>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-1 text-lg font-medium">Certificate signatories</h2>
        <p className="mb-3 text-sm text-gray-600">
          Select active positions and arrange their signing order.
        </p>
        <div className="grid gap-4">
          {certificateTypes.map((type) => {
            const selected = orderByType[type.id] ?? [];
            return (
              <form
                action={saveSignatories}
                key={type.id}
                className="grid gap-3 rounded border p-4"
              >
                <input type="hidden" name="type_id" value={type.id} />
                <h3 className="font-medium">{type.name}</h3>
                {type.code === "first_time_job_seeker" && (
                  <p className="text-sm text-amber-800">
                    VERIFY with client: Kagawad on Education, then Punong
                    Barangay.
                  </p>
                )}
                {type.code === "donation" && (
                  <p className="text-sm text-amber-800">
                    VERIFY with client: required signatories are currently
                    unknown.
                  </p>
                )}
                {!activeOfficials.length && (
                  <p className="text-sm text-gray-600">
                    No active official positions. Activate one above first.
                  </p>
                )}
                <div className="grid gap-2 sm:grid-cols-2">
                  {activeOfficials.map((official) => (
                    <label
                      key={official.position_code}
                      className="flex items-center gap-2 text-sm"
                    >
                      <input
                        type="checkbox"
                        checked={selected.includes(official.position_code)}
                        onChange={() =>
                          togglePosition(type.id, official.position_code)
                        }
                      />
                      {official.position_title}
                    </label>
                  ))}
                </div>
                <ol className="grid gap-2">
                  {selected.map((code, index) => {
                    const official = activeOfficials.find(
                      (item) => item.position_code === code
                    );
                    return (
                      <li
                        key={code}
                        className="flex items-center gap-2 text-sm"
                      >
                        <input
                          type="hidden"
                          name="position_code"
                          value={code}
                        />
                        <span className="min-w-0 flex-1">
                          {index + 1}.{" "}
                          {official?.position_title ?? code}
                        </span>
                        <button
                          type="button"
                          onClick={() => movePosition(type.id, index, -1)}
                          disabled={index === 0}
                          aria-label={`Move ${official?.position_title ?? code} up`}
                          className="rounded border px-2 py-1 disabled:opacity-40"
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          onClick={() => movePosition(type.id, index, 1)}
                          disabled={index === selected.length - 1}
                          aria-label={`Move ${official?.position_title ?? code} down`}
                          className="rounded border px-2 py-1 disabled:opacity-40"
                        >
                          ↓
                        </button>
                      </li>
                    );
                  })}
                </ol>
                <button className="w-fit rounded bg-black px-3 py-2 text-sm text-white">
                  Save signatories
                </button>
              </form>
            );
          })}
        </div>
      </section>
    </div>
  );
}

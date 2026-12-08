"use client";

import { useState } from "react";
import type { OfficialsEditorProps } from "./types";
import { Button, Checkbox, Input } from "@/components/ui/primitives";
import "./officials-settings.css";

export default function OfficialsEditor({
  officials,
  certificateTypes,
  assignedSignatories,
  saveOfficial,
  saveSignatories,
}: OfficialsEditorProps) {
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
    <div className="wc-officials-stack">
      <section>
        <h2 className="wc-officials-section-title">Officials</h2>
        <p className="wc-officials-section-lead">
          Update names and active status for each barangay position.
        </p>
        <div className="wc-officials-list">
          {officials.map((official) => (
            <form
              action={saveOfficial}
              key={official.id}
              className="wc-official-card"
            >
              <Input type="hidden" name="id" value={official.id} />
              <div className="wc-official-card-main">
                <p className="wc-official-position">
                  {official.position_title}
                </p>
                <label className="wc-official-field">
                  Official name
                  <Input
                    name="full_name"
                    maxLength={200}
                    defaultValue={official.full_name ?? ""}
                    className="wc-field"
                  />
                </label>
              </div>
              <div className="wc-official-card-aside">
                <label className="wc-official-active">
                  <Checkbox
                    name="is_active"
                    defaultChecked={official.is_active}
                  />
                  Active
                </label>
                <Button
                  type="submit"
                  className="wc-btn wc-btn-secondary wc-btn-row"
                >
                  Save&nbsp;official
                </Button>
              </div>
            </form>
          ))}
        </div>
      </section>

      <section>
        <h2 className="wc-officials-section-title">Certificate signatories</h2>
        <p className="wc-officials-section-lead">
          Select active positions and arrange their signing order.
        </p>
        <div className="wc-signatory-list">
          {certificateTypes.map((type) => {
            const selected = orderByType[type.id] ?? [];
            return (
              <form
                action={saveSignatories}
                key={type.id}
                className="wc-signatory-card"
              >
                <Input type="hidden" name="type_id" value={type.id} />
                <h3 className="wc-signatory-card-title">{type.name}</h3>

                {type.code === "first_time_job_seeker" ? (
                  <p className="wc-signatory-note">
                    VERIFY with client: Kagawad on Education, then Punong
                    Barangay.
                  </p>
                ) : null}
                {type.code === "donation" ? (
                  <p className="wc-signatory-note">
                    VERIFY with client: required signatories are currently
                    unknown.
                  </p>
                ) : null}

                {!activeOfficials.length ? (
                  <p className="wc-signatory-empty">
                    No active official positions. Activate one above first.
                  </p>
                ) : null}

                <div className="wc-signatory-options">
                  {activeOfficials.map((official) => (
                    <label
                      key={official.position_code}
                      className="wc-signatory-option"
                    >
                      <Checkbox
                        checked={selected.includes(official.position_code)}
                        onChange={() =>
                          togglePosition(type.id, official.position_code)
                        }
                      />
                      {official.position_title}
                    </label>
                  ))}
                </div>

                <ol className="wc-signatory-order">
                  {selected.map((code, index) => {
                    const official = activeOfficials.find(
                      (item) => item.position_code === code
                    );
                    return (
                      <li key={code} className="wc-signatory-order-item">
                        <Input
                          type="hidden"
                          name="position_code"
                          value={code}
                        />
                        <span className="wc-signatory-order-label">
                          {index + 1}. {official?.position_title ?? code}
                        </span>
                        <Button
                          type="button"
                          onClick={() => movePosition(type.id, index, -1)}
                          disabled={index === 0}
                          aria-label={`Move ${official?.position_title ?? code} up`}
                          className="wc-signatory-move"
                        >
                          ↑
                        </Button>
                        <Button
                          type="button"
                          onClick={() => movePosition(type.id, index, 1)}
                          disabled={index === selected.length - 1}
                          aria-label={`Move ${official?.position_title ?? code} down`}
                          className="wc-signatory-move"
                        >
                          ↓
                        </Button>
                      </li>
                    );
                  })}
                </ol>

                <div className="wc-signatory-actions">
                  <Button
                    type="submit"
                    className="wc-btn wc-btn-primary wc-btn-row"
                  >
                    Save&nbsp;signatories
                  </Button>
                </div>
              </form>
            );
          })}
        </div>
      </section>
    </div>
  );
}

"use client";

import { useState } from "react";
import { Button } from "@/components/ui/primitives";
import HouseholdAddModal from "./household-add-modal";
import type { HouseholdAddButtonProps } from "./types";

export default function HouseholdAddButton({
  action,
  error,
}: HouseholdAddButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        type="button"
        className="wc-btn wc-btn-primary"
        onClick={() => setOpen(true)}
      >
        Add Household
      </Button>
      {open ? (
        <HouseholdAddModal
          open={open}
          onClose={() => setOpen(false)}
          action={action}
          error={error}
        />
      ) : null}
    </>
  );
}

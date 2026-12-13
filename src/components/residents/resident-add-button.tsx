"use client";

import { useState } from "react";
import { Button } from "@/components/ui/primitives";
import ResidentAddModal from "./resident-add-modal";
import type { HouseholdOption, ResidentAction } from "./types";

type ResidentAddButtonProps = {
  action: ResidentAction;
  households: HouseholdOption[];
  error?: string;
};

export default function ResidentAddButton({
  action,
  households,
  error,
}: ResidentAddButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        type="button"
        className="wc-btn wc-btn-secondary wc-btn-row"
        onClick={() => setOpen(true)}
      >
        Add&nbsp;Resident
      </Button>
      {open ? (
        <ResidentAddModal
          open={open}
          onClose={() => setOpen(false)}
          action={action}
          households={households}
          error={error}
        />
      ) : null}
    </>
  );
}

"use client";

import { useState } from "react";
import { Button } from "@/components/ui/primitives";
import ResidentEditModal from "./resident-edit-modal";
import type {
  HouseholdOption,
  ResidentRecord,
  ResidentUpdateAction,
} from "./types";

type ResidentEditButtonProps = {
  action: ResidentUpdateAction;
  households: HouseholdOption[];
  resident: ResidentRecord & { id: string };
};

export default function ResidentEditButton({
  action,
  households,
  resident,
}: ResidentEditButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        type="button"
        className="wc-link-action border-0 bg-transparent p-0"
        onClick={() => setOpen(true)}
      >
        Edit
      </Button>
      {open ? (
        <ResidentEditModal
          open={open}
          onClose={() => setOpen(false)}
          action={action}
          households={households}
          resident={resident}
        />
      ) : null}
    </>
  );
}

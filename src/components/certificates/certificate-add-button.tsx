"use client";

import { useState } from "react";
import { Button } from "@/components/ui/primitives";
import CertificateAddModal from "./certificate-add-modal";
import type { CertificateAddButtonProps } from "./types";

export default function CertificateAddButton({
  action,
  residents,
  certificateTypes,
  returnTo,
  selectedResidentId,
  error,
  className = "wc-btn wc-btn-primary w-full shrink-0 sm:w-auto lg:w-48",
}: CertificateAddButtonProps) {
  const [open, setOpen] = useState(false);
  const [session, setSession] = useState(0);

  return (
    <>
      <Button
        type="button"
        className={className}
        onClick={() => {
          setSession((value) => value + 1);
          setOpen(true);
        }}
      >
        New Certificate
      </Button>
      {open ? (
        <CertificateAddModal
          key={session}
          open={open}
          onClose={() => setOpen(false)}
          action={action}
          residents={residents}
          certificateTypes={certificateTypes}
          returnTo={returnTo}
          selectedResidentId={selectedResidentId}
          error={error}
        />
      ) : null}
    </>
  );
}

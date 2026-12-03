"use client";

import { Button } from "@/components/ui/primitives";

export default function TransferPrintButton() {
  return (
    <Button
      type="button"
      onClick={() => window.print()}
      className="rounded-control bg-action px-4 py-2 text-sm text-white"
    >
      Print
    </Button>
  );
}

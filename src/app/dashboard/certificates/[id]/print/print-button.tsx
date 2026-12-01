"use client";

import { useState, useTransition } from "react";
import { recordPrint } from "./actions";

export default function PrintButton({
  certificateId,
}: {
  certificateId: string;
}) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");

  function printCertificate() {
    setError("");
    startTransition(async () => {
      try {
        await recordPrint(certificateId);
        window.print();
      } catch (reason) {
        setError(
          reason instanceof Error ? reason.message : "Unable to record this print."
        );
      }
    });
  }

  return (
    <div>
      <button
        type="button"
        onClick={printCertificate}
        disabled={isPending}
        className="rounded bg-black px-4 py-2 text-white disabled:opacity-60 print:hidden"
      >
        {isPending ? "Preparing…" : "Print certificate"}
      </button>
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-600 print:hidden">
          {error}
        </p>
      )}
    </div>
  );
}

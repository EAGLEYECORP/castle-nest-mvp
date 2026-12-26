"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function LeadStatusSelect({ id, status }: { id: string; status: string }) {
  const [value, setValue] = useState(status);
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function change(next: string) {
    setValue(next);
    setBusy(true);
    try {
      await fetch(`/api/leads/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <select
      value={value}
      disabled={busy}
      onChange={(e) => change(e.target.value)}
      className="rounded-lg border border-[rgba(242,240,235,0.1)] bg-[#0d1118] px-2 py-1 text-xs text-[#f2f0eb]"
    >
      {["NEW", "QUALIFIED", "VIEWING", "WON", "LOST"].map((s) => (
        <option key={s} value={s}>{s}</option>
      ))}
    </select>
  );
}

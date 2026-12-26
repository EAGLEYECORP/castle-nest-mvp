"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles } from "lucide-react";

export function InvestorQualifyButton({
  label,
  investorId,
}: {
  label: string;
  investorId?: string;
}) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const router = useRouter();

  async function run() {
    setBusy(true);
    setMsg("");
    try {
      const res = await fetch("/api/agents/investor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(investorId ? { investorId } : {}),
      });
      const data = await res.json();
      if (!res.ok) {
        setMsg(data.error ?? "Qualification failed");
      } else {
        setMsg(`Score ${data.qualificationScore}/100 · ${data.opportunities?.length ?? 0} opportunities`);
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex items-center gap-3">
      <button
        onClick={run}
        disabled={busy}
        className="inline-flex items-center gap-2 rounded-lg bg-[#d4a853] px-4 py-2 text-xs font-semibold text-[#111] hover:bg-[#e6c87a] disabled:opacity-50"
      >
        <Sparkles className="h-3.5 w-3.5" />
        {busy ? "Analysing…" : label}
      </button>
      {msg && <span className="text-xs text-emerald-300">{msg}</span>}
    </div>
  );
}

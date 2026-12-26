"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";

export function FeedSyncButton({ label }: { label: string }) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const router = useRouter();

  async function run() {
    setBusy(true);
    setMsg("");
    try {
      const res = await fetch("/api/properties/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source: "FEED",
          properties: [
            {
              externalId: "CN-SYNC-DEMO-001",
              title: "Dubai Creek Harbour · Creek Edge 2BR",
              description: "Partner feed example: waterfront apartment with Creek and skyline views.",
              area: "Dubai Creek Harbour",
              developer: "Emaar Properties",
              type: "Apartment",
              bedrooms: 2,
              bathrooms: 2,
              priceAed: 2150000,
              sqft: 1120,
              status: "AVAILABLE",
              images: ["https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200"],
            },
          ],
        }),
      });
      const data = await res.json();
      setMsg(res.ok ? `Sync OK: ${data.created} created, ${data.updated} updated, ${data.deactivated} deactivated` : "Sync failed");
      router.refresh();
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
        <RefreshCw className={`h-3.5 w-3.5 ${busy ? "animate-spin" : ""}`} />
        {busy ? "Syncing…" : label}
      </button>
      {msg && <span className="text-xs text-emerald-300">{msg}</span>}
    </div>
  );
}

export function PropertyStatusToggle({
  id,
  status,
}: {
  id: string;
  status: string;
}) {
  const [value, setValue] = useState(status);
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function change(next: string) {
    setValue(next);
    setBusy(true);
    try {
      await fetch(`/api/properties/${id}`, {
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
      {["AVAILABLE", "RESERVED", "SOLD"].map((s) => (
        <option key={s} value={s}>{s}</option>
      ))}
    </select>
  );
}

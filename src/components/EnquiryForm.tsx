"use client";

import { useState } from "react";
import { Send } from "lucide-react";

export function EnquiryForm({
  propertyId,
  labels,
}: {
  propertyId: string;
  labels: Record<string, string>;
}) {
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, propertyId, channel: "WEB" }),
      });
      if (res.ok) setDone(true);
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="rounded-[10px] border border-emerald-500/25 bg-emerald-500/[0.08] p-6 text-[14px] leading-relaxed text-emerald-200">
        {labels.sent}
      </div>
    );
  }

  return (
    <form
      onSubmit={submit}
      className="space-y-3 rounded-[10px] border border-[rgba(242,240,235,0.1)] bg-[#11161d] p-6"
    >
      <p className="label-mono flex items-center gap-2"><span className="inline-block h-px w-4 bg-[#d4a853]" aria-hidden="true" />Private enquiry</p>
      <h3 className="font-display text-[1.6rem] leading-none tracking-[-0.02em] text-[#f2f0eb]">{labels.enquireTitle}</h3>
      <input
        required
        placeholder={labels.name}
        value={form.name}
        onChange={(e) => setForm({ ...form, name: e.target.value })}
        className="field-input"
      />
      <input
        required
        type="email"
        placeholder={labels.email}
        value={form.email}
        onChange={(e) => setForm({ ...form, email: e.target.value })}
        className="field-input"
      />
      <input
        placeholder={labels.phone}
        value={form.phone}
        onChange={(e) => setForm({ ...form, phone: e.target.value })}
        className="field-input"
      />
      <textarea
        rows={3}
        placeholder={labels.message}
        value={form.message}
        onChange={(e) => setForm({ ...form, message: e.target.value })}
        className="field-input"
      />
      <button type="submit" disabled={busy} className="btn-primary w-full disabled:opacity-50">
        <Send className="h-4 w-4" /> {labels.submit}
      </button>
      <p className="pt-1 text-[11px] leading-relaxed text-[#6f6d68]">By enquiring you agree to be contacted by a Castle & Nest advisor. No spam, ever.</p>
    </form>
  );
}

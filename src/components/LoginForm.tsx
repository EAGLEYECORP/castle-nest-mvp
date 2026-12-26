"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

export function LoginForm({ locale, labels }: { locale: string; labels: Record<string, string> }) {
  const [email, setEmail] = useState("admin@castlenest.ae");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await signIn("credentials", { email, password, redirect: false });
    setBusy(false);
    if (res?.error) {
      setError("Invalid credentials. Use admin@castlenest.ae / CastleNest2026!");
      return;
    }
    router.push(`/${locale}/admin`);
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="space-y-4 rounded-2xl border border-[rgba(242,240,235,0.1)] bg-white/[0.04] p-7">
      <label className="block text-xs text-[#a7a39d]">
        Email
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="mt-1 w-full rounded-lg border border-[rgba(242,240,235,0.1)] bg-[#0d1118] px-3 py-2.5 text-sm text-[#f2f0eb]"
        />
      </label>
      <label className="block text-xs text-[#a7a39d]">
        Password
        <input
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="mt-1 w-full rounded-lg border border-[rgba(242,240,235,0.1)] bg-[#0d1118] px-3 py-2.5 text-sm text-[#f2f0eb]"
        />
      </label>
      {error && <p className="text-xs text-rose-400">{error}</p>}
      <button
        type="submit"
        disabled={busy}
        className="w-full rounded-lg bg-[#d4a853] px-4 py-2.5 text-sm font-semibold text-[#111] hover:bg-[#e6c87a] disabled:opacity-50"
      >
        {busy ? "…" : labels.signIn}
      </button>
      <p className="text-center text-[11px] text-[#7f7c77]">
        Seed login: admin@castlenest.ae / CastleNest2026!
      </p>
    </form>
  );
}

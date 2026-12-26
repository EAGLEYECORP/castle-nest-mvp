"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Sparkles } from "lucide-react";

export function DiscoveryBar({
  locale,
  placeholder,
  buttonLabel,
}: {
  locale: string;
  placeholder: string;
  buttonLabel: string;
}) {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ reply: string; matches?: { id: string; title: string; priceAed: number }[] } | null>(null);
  const router = useRouter();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch("/api/agents/buyer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: query, locale, channel: "WEB" }),
      });
      setResult(await res.json());
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto mt-10 w-full max-w-[760px]">
      <form onSubmit={submit} className="group relative flex flex-col gap-2 rounded-[10px] border border-[rgba(242,240,235,0.14)] bg-[rgba(16,20,27,0.55)] p-2 shadow-[0_20px_60px_rgba(0,0,0,0.35)] backdrop-blur-xl transition-colors focus-within:border-[rgba(212,168,83,0.45)] sm:flex-row sm:items-center">
        <div className="flex min-w-0 flex-1 items-center gap-3 px-3">
          <Sparkles className="h-4 w-4 shrink-0 text-[#d4a853]" aria-hidden="true" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={placeholder}
            className="min-w-0 flex-1 bg-transparent py-3 text-[14px] text-[#f2f0eb] placeholder:text-[#7a7772] focus:outline-none"
            aria-label={placeholder}
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="btn-primary !h-12 !px-6 shrink-0 disabled:opacity-60"
        >
          {loading ? "Matching…" : buttonLabel}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </form>
      {result && (
        <div className="mt-4 rounded-[10px] border border-[rgba(242,240,235,0.1)] bg-[#121821]/95 p-5 text-[14px] leading-relaxed text-[#d6d2cb] backdrop-blur">
          <p className="whitespace-pre-wrap">{result.reply}</p>
          {result.matches && result.matches.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {result.matches.map((m) => (
                <button
                  key={m.id}
                  onClick={() => router.push(`/${locale}/properties/${m.id}`)}
                  className="rounded-[6px] border border-[rgba(212,168,83,0.35)] bg-[rgba(212,168,83,0.08)] px-3 py-2 text-left text-[12px] text-[#e6c87a] transition hover:bg-[rgba(212,168,83,0.16)]"
                >
                  <span className="block font-medium text-[#f2f0eb]">{m.title}</span>
                  <span className="mt-0.5 block font-mono text-[11px] text-[#d4a853]">AED {m.priceAed.toLocaleString()} →</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

"use client";

import { useState } from "react";
import { Bot, Send, Sparkles, X } from "lucide-react";

type ChatMessage = { role: "user" | "assistant"; text: string; matches?: { title: string; priceAed: number; area: string }[] };

export function BuyerChatWidget({
  locale,
  labels,
}: {
  locale: string;
  labels: Record<string, string>;
}) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "assistant", text: labels.greeting },
  ]);
  const [leadId, setLeadId] = useState<string | undefined>();

  async function send(text: string) {
    if (!text.trim() || busy) return;
    setBusy(true);
    setMessages((m) => [...m, { role: "user", text }]);
    setInput("");
    try {
      const res = await fetch("/api/agents/buyer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, locale, leadId, channel: "WEB" }),
      });
      const data = await res.json();
      if (data.leadId) setLeadId(data.leadId);
      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          text: data.reply ?? "Sorry, I could not process that right now.",
          matches: data.matches?.map((p: { title: string; priceAed: number; area: string }) => ({
            title: p.title,
            priceAed: p.priceAed,
            area: p.area,
          })),
        },
      ]);
    } catch {
      setMessages((m) => [...m, { role: "assistant", text: "Connection error. Please try again." }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed bottom-5 end-5 z-50">
      {open ? (
        <div className="flex h-[540px] w-[min(390px,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-[14px] border border-[rgba(212,168,83,0.22)] bg-[#11161d] shadow-[0_24px_80px_rgba(0,0,0,0.5)]">
          <div className="flex items-center justify-between border-b border-[rgba(242,240,235,0.08)] bg-[linear-gradient(180deg,rgba(212,168,83,0.10),transparent)] px-4 py-3.5">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#d4a853] text-[#111]">
                <Bot className="h-4 w-4" />
              </span>
              <div>
                <div className="text-[13px] font-semibold tracking-[-0.01em] text-[#f2f0eb]">{labels.title}</div>
                <div className="text-[10px] tracking-[0.04em] text-[#8a8782]">{labels.subtitle}</div>
              </div>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Close" className="rounded-md p-1.5 text-[#8a8782] transition hover:bg-white/[0.05] hover:text-[#f2f0eb]">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[86%] rounded-[10px] px-3.5 py-2.5 text-[13px] leading-[1.7] ${
                    m.role === "user"
                      ? "bg-[#d4a853] text-[#111]"
                      : "border border-[rgba(242,240,235,0.08)] bg-white/[0.04] text-[#e8e4dd]"
                  }`}
                >
                  <p className="whitespace-pre-wrap">{m.text}</p>
                  {m.matches && m.matches.length > 0 && (
                    <div className="mt-2.5 space-y-1.5 border-t border-[rgba(242,240,235,0.1)] pt-2.5">
                      {m.matches.map((p, j) => (
                        <div key={j} className="rounded-[6px] bg-black/25 px-2.5 py-2">
                          <div className="text-[12px] font-medium text-[#f2f0eb]">{p.title}</div>
                          <div className="mt-0.5 font-mono text-[10px] text-[#d4a853]">
                            {p.area} · AED {p.priceAed.toLocaleString()}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {busy && <div className="text-[12px] text-[#8a8782]">Thinking…</div>}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
            className="flex items-center gap-2 border-t border-[rgba(242,240,235,0.08)] p-3"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={labels.placeholder}
              className="field-input !py-2.5 !text-[13px]"
            />
            <button
              type="submit"
              disabled={busy}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] bg-[#d4a853] text-[#111] transition hover:bg-[#e6c87a] disabled:opacity-50"
              aria-label={labels.send}
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      ) : (
        <button
          onClick={() => setOpen(true)}
          className="flex items-center gap-2.5 rounded-full border border-[rgba(212,168,83,0.4)] bg-[#d4a853] px-5 py-3.5 text-[13px] font-semibold text-[#111] shadow-[0_12px_30px_rgba(0,0,0,0.35)] transition hover:bg-[#e6c87a] hover:shadow-[0_16px_40px_rgba(212,168,83,0.2)]"
        >
          <Sparkles className="h-4 w-4" />
          {labels.title}
        </button>
      )}
    </div>
  );
}

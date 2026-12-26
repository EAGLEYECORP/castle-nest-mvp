import { getTranslations, setRequestLocale } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { Bot, User, Mail, MessageSquare } from "lucide-react";

export default async function AdminInboxPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "admin" });

  const conversations = await prisma.conversation.findMany({
    orderBy: { updatedAt: "desc" },
    include: {
      lead: { select: { name: true, email: true, phone: true, score: true } },
      messages: { orderBy: { createdAt: "asc" } },
    },
  });

  const channelIcon = { WEB: MessageSquare, WHATSAPP: MessageSquare, EMAIL: Mail };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#f2f0eb]">{t("inbox")}</h1>
        <p className="mt-1 text-sm text-[#a7a39d]">Web, WhatsApp & Email conversations · AI-generated replies highlighted</p>
      </div>
      <div className="space-y-4">
        {conversations.map((c) => {
          const Icon = channelIcon[c.channel];
          return (
            <div key={c.id} className="rounded-[10px] border border-[rgba(242,240,235,0.1)] bg-white/[0.03] p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[rgba(242,240,235,0.1)] pb-3">
                <div className="flex items-center gap-2">
                  <Icon className="h-4 w-4 text-[#d4a853]" />
                  <span className="font-semibold text-[#f2f0eb]">{c.lead?.name ?? "Unassigned"}</span>
                  <span className="rounded-md border border-[rgba(242,240,235,0.15)] bg-white/[0.05] px-2 py-0.5 text-[11px] text-[#d6d2cb]">{c.channel}</span>
                  {c.lead && <span className="text-[11px] text-[#d4a853]">Score {c.lead.score}</span>}
                </div>
                <span className="text-xs text-[#7f7c77]">{c.updatedAt.toLocaleString()}</span>
              </div>
              <div className="mt-4 space-y-3">
                {c.messages.map((m) => (
                  <div key={m.id} className="flex items-start gap-3">
                    <span
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                        m.aiGenerated ? "bg-[#d4a853] text-[#111]" : "bg-white/10 text-[#d6d2cb]"
                      }`}
                    >
                      {m.aiGenerated ? <Bot className="h-3.5 w-3.5" /> : <User className="h-3.5 w-3.5" />}
                    </span>
                    <div
                      className={`flex-1 rounded-[10px] px-3 py-2 text-sm ${
                        m.aiGenerated
                          ? "border border-[rgba(212,168,83,0.3)] bg-[#d4a853]/[0.08] text-amber-100"
                          : "border border-[rgba(242,240,235,0.05)] bg-black/20 text-[#e8e4dd]"
                      }`}
                    >
                      {m.aiGenerated && (
                        <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-[#d4a853]">
                          AI-generated
                        </div>
                      )}
                      <p className="whitespace-pre-wrap">{m.body}</p>
                    </div>
                    <span className="text-[10px] text-[#6f6d68]">{m.createdAt.toLocaleTimeString()}</span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
        {conversations.length === 0 && <p className="text-sm text-[#7f7c77]">No conversations yet.</p>}
      </div>
    </div>
  );
}

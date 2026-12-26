import Link from "next/link";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { parseStringArray } from "@/lib/parse";
import { formatAed } from "@/lib/scoring";
import { LeadStatusSelect } from "@/components/CrmControls";

export default async function AdminCrmPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const sp = await searchParams;
  const status = typeof sp.status === "string" && sp.status ? sp.status : undefined;
  const channel = typeof sp.channel === "string" && sp.channel ? sp.channel : undefined;
  const minScore = typeof sp.minScore === "string" && sp.minScore ? Number(sp.minScore) : undefined;
  const t = await getTranslations({ locale, namespace: "admin" });

  const [leads, viewings] = await Promise.all([
    prisma.lead.findMany({
      where: {
        ...(status ? { status: status as "NEW" } : {}),
        ...(channel ? { channel: channel as "WEB" } : {}),
        ...(minScore ? { score: { gte: minScore } } : {}),
      },
      orderBy: [{ score: "desc" }, { createdAt: "desc" }],
      include: { assignedTo: { select: { name: true } } },
    }),
    prisma.viewing.findMany({
      orderBy: { scheduledAt: "asc" },
      include: { lead: { select: { name: true, phone: true } }, property: { select: { title: true, area: true } } },
    }),
  ]);

  const filterUrl = (next: Record<string, string>) => {
    const params = new URLSearchParams();
    const merged = { status: status ?? "", channel: channel ?? "", minScore: sp.minScore ? String(sp.minScore) : "", ...next };
    Object.entries(merged).forEach(([k, v]) => v && params.set(k, v));
    const qs = params.toString();
    return `/${locale}/admin/crm${qs ? `?${qs}` : ""}`;
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-[#f2f0eb]">{t("crm")}</h1>
        <p className="mt-1 text-sm text-[#a7a39d]">{leads.length} leads · deterministic scoring & pipeline management</p>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-[10px] border border-[rgba(242,240,235,0.1)] bg-white/[0.03] p-3 text-xs">
        <span className="text-[#a7a39d]">Filter:</span>
        {(["", "NEW", "QUALIFIED", "VIEWING", "WON", "LOST"] as const).map((s) => (
          <Link
            key={s || "all"}
            href={filterUrl({ status: s })}
            className={`rounded-lg px-2.5 py-1.5 ${status === s || (!status && !s) ? "bg-[#d4a853] text-[#111] font-semibold" : "bg-white/[0.05] text-[#d6d2cb] hover:bg-white/10"}`}
          >
            {s || "All statuses"}
          </Link>
        ))}
        <span className="mx-2 text-[#6f6d68]">|</span>
        {(["", "WEB", "WHATSAPP", "EMAIL"] as const).map((c) => (
          <Link
            key={c || "all-ch"}
            href={filterUrl({ channel: c })}
            className={`rounded-lg px-2.5 py-1.5 ${channel === c || (!channel && !c) ? "bg-white/20 text-[#f2f0eb] font-semibold" : "bg-white/[0.05] text-[#d6d2cb] hover:bg-white/10"}`}
          >
            {c || "All channels"}
          </Link>
        ))}
        <span className="mx-2 text-[#6f6d68]">|</span>
        <Link href={filterUrl({ minScore: minScore === 70 ? "" : "70" })} className={`rounded-lg px-2.5 py-1.5 ${minScore === 70 ? "bg-emerald-400 text-[#111] font-semibold" : "bg-white/[0.05] text-[#d6d2cb]"}`}>
          Score ≥ 70
        </Link>
      </div>

      <div className="oc-table overflow-x-auto rounded-[10px] border border-[rgba(242,240,235,0.1)] bg-white/[0.03]">
        <table className="w-full min-w-[900px] text-sm">
          <thead className="border-b border-[rgba(242,240,235,0.1)] text-xs uppercase tracking-wider text-[#a7a39d]">
            <tr>
              <th className="px-4 py-3 text-start">Lead</th>
              <th className="px-4 py-3 text-start">Channel</th>
              <th className="px-4 py-3 text-start">Criteria</th>
              <th className="px-4 py-3 text-end">Budget</th>
              <th className="px-4 py-3 text-end">Score</th>
              <th className="px-4 py-3 text-start">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {leads.map((l) => (
              <tr key={l.id} className="hover:bg-white/[0.02]">
                <td className="px-4 py-3">
                  <div className="font-medium text-[#f2f0eb]">{l.name}</div>
                  <div className="text-xs text-[#7f7c77]">{[l.email, l.phone].filter(Boolean).join(" · ") || "No contact details"}</div>
                </td>
                <td className="px-4 py-3 text-xs text-[#d6d2cb]">{l.channel}</td>
                <td className="px-4 py-3 text-xs text-[#d6d2cb]">
                  {parseStringArray(l.preferredAreas).join(", ") || "Any area"}
                  {" · "}{l.intent}{l.bedrooms !== null ? ` · ${l.bedrooms} BR` : ""}
                </td>
                <td className="px-4 py-3 text-end font-mono text-xs text-[#e8e4dd]">
                  {l.budgetAed ? formatAed(l.budgetAed) : "—"}
                </td>
                <td className="px-4 py-3 text-end font-mono font-semibold text-[#d4a853]">{l.score}</td>
                <td className="px-4 py-3"><LeadStatusSelect id={l.id} status={l.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div>
        <h2 className="mb-3 text-lg font-semibold text-[#f2f0eb]">Scheduled Viewings</h2>
        <div className="grid gap-3 md:grid-cols-2">
          {viewings.map((v) => (
            <div key={v.id} className="rounded-[10px] border border-[rgba(242,240,235,0.1)] bg-white/[0.03] p-4 text-sm">
              <div className="flex items-center justify-between">
                <span className="font-medium text-[#f2f0eb]">{v.lead.name}</span>
                <span className="rounded-full border border-[rgba(212,168,83,0.3)] bg-[#d4a853]/10 px-2 py-0.5 text-[11px] text-[#d4a853]">{v.status}</span>
              </div>
              <div className="mt-1 text-xs text-[#a7a39d]">{v.property.title} · {v.property.area}</div>
              <div className="mt-2 font-mono text-xs text-[#d6d2cb]">{v.scheduledAt.toLocaleString()}</div>
            </div>
          ))}
          {viewings.length === 0 && <p className="text-sm text-[#7f7c77]">No viewings scheduled yet.</p>}
        </div>
      </div>
    </div>
  );
}

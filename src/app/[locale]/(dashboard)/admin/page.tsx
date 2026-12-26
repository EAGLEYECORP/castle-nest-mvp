import Link from "next/link";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Boxes, Users, Gauge, CalendarClock, TrendingUp, ShieldCheck } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatAed } from "@/lib/scoring";

export default async function AdminOverviewPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "admin" });

  const [inventory, activeLeads, leadAgg, viewings, investorAgg, audit] = await Promise.all([
    prisma.property.count(),
    prisma.lead.count({ where: { status: { not: "LOST" } } }),
    prisma.lead.aggregate({ _avg: { score: true } }),
    prisma.viewing.count({ where: { status: "SCHEDULED" } }),
    prisma.opportunity.aggregate({ _sum: { projectedRoi: true } }),
    prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 8 }),
  ]);

  const investorPipeline = await prisma.opportunity.findMany({
    select: { property: { select: { priceAed: true } } },
  });
  const pipelineValue = investorPipeline.reduce((sum, o) => sum + o.property.priceAed, 0);

  const kpis = [
    { label: t("totalInventory"), value: inventory, icon: Boxes },
    { label: t("activeLeads"), value: activeLeads, icon: Users },
    { label: t("avgLeadScore"), value: Math.round(leadAgg._avg.score ?? 0), icon: Gauge },
    { label: t("pendingViewings"), value: viewings, icon: CalendarClock },
    { label: t("investorPipeline"), value: formatAed(pipelineValue), icon: TrendingUp },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-[#f2f0eb] sm:text-3xl">{t("overview")}</h1>
        <p className="mt-1 text-sm text-[#a7a39d]">Castle & Nest Properties LLC · real-time operations</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {kpis.map((k) => (
          <div key={k.label} className="rounded-[10px] border border-[rgba(242,240,235,0.1)] bg-white/[0.04] p-5">
            <k.icon className="h-5 w-5 text-[#d4a853]" />
            <div className="mt-4 font-mono text-2xl font-bold text-[#f2f0eb]">{k.value}</div>
            <div className="mt-1 text-xs text-[#a7a39d]">{k.label}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-[10px] border border-[rgba(242,240,235,0.1)] bg-white/[0.03] p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#f2f0eb]">Lead Scoring Overview</h2>
            <Link href={`/${locale}/admin/crm`} className="text-xs text-[#d4a853] hover:text-[#e6c87a]">View CRM →</Link>
          </div>
          <LeadBars locale={locale} />
        </div>
        <div className="rounded-[10px] border border-[rgba(242,240,235,0.1)] bg-white/[0.03] p-5">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <h2 className="text-base font-semibold text-[#f2f0eb]">{t("recentAudit")}</h2>
          </div>
          <div className="mt-4 space-y-2">
            {audit.map((a) => (
              <div key={a.id} className="rounded-lg border border-[rgba(242,240,235,0.05)] bg-black/20 px-3 py-2 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-[#d4a853]">{a.action}</span>
                  <span className="text-[#7f7c77]">{a.createdAt.toLocaleString()}</span>
                </div>
                <div className="mt-0.5 text-[#a7a39d]">{a.actor} · {a.entityType} {a.entityId ?? ""}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

async function LeadBars({ locale }: { locale: string }) {
  const leads = await prisma.lead.findMany({ orderBy: { score: "desc" }, take: 6 });
  return (
    <div className="mt-4 space-y-3">
      {leads.map((l) => (
        <div key={l.id}>
          <div className="flex items-center justify-between text-xs">
            <Link href={`/${locale}/admin/crm`} className="text-[#e8e4dd] hover:text-[#d4a853]">{l.name}</Link>
            <span className="font-mono text-[#d4a853]">{l.score}/100 · {l.status}</span>
          </div>
          <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-[#d4a853]" style={{ width: `${l.score}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}

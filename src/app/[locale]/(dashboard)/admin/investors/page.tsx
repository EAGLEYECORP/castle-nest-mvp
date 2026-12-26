import { getTranslations, setRequestLocale } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { formatAed } from "@/lib/scoring";
import { InvestorQualifyButton } from "@/components/InvestorQualifyButton";

export default async function AdminInvestorsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "admin" });

  const [investors, opportunities] = await Promise.all([
    prisma.investorProfile.findMany({ orderBy: { qualificationScore: "desc" } }),
    prisma.opportunity.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        investor: { select: { name: true } },
        property: { select: { title: true, area: true, priceAed: true } },
      },
    }),
  ]);

  const stages = ["IDENTIFIED", "PRESENTED", "NEGOTIATION", "CLOSED", "LOST"] as const;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#f2f0eb]">{t("investors")}</h1>
          <p className="mt-1 text-sm text-[#a7a39d]">Qualified mandates, yield theses & matched opportunities</p>
        </div>
        <InvestorQualifyButton label={t("runQualification")} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {investors.map((inv) => (
          <div key={inv.id} className="rounded-[10px] border border-[rgba(242,240,235,0.1)] bg-white/[0.03] p-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-semibold text-[#f2f0eb]">{inv.name}</h2>
                <div className="text-xs text-[#7f7c77]">{inv.entity || inv.region}</div>
              </div>
              <span className="rounded-lg bg-[#d4a853]/15 px-2 py-1 font-mono text-xs font-bold text-[#d4a853]">
                {inv.qualificationScore}/100
              </span>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-lg bg-black/20 p-2">
                <div className="text-[#7f7c77]">Ticket</div>
                <div className="font-mono text-[#f2f0eb]">{formatAed(inv.ticketSizeAed)}</div>
              </div>
              <div className="rounded-lg bg-black/20 p-2">
                <div className="text-[#7f7c77]">Target Yield</div>
                <div className="font-mono text-[#f2f0eb]">{inv.targetYieldPct ?? "—"}%</div>
              </div>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-[#a7a39d]">
              {inv.thesisSummary || `${inv.strategy} · ${inv.status}`}
            </p>
            <div className="mt-4">
              <InvestorQualifyButton label="Re-qualify" investorId={inv.id} />
            </div>
          </div>
        ))}
      </div>

      <div>
        <h2 className="mb-3 text-lg font-semibold text-[#f2f0eb]">Opportunity Board</h2>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {stages.map((stage) => {
            const items = opportunities.filter((o) => o.stage === stage);
            return (
              <div key={stage} className="rounded-[10px] border border-[rgba(242,240,235,0.1)] bg-white/[0.02] p-3">
                <div className="mb-3 flex items-center justify-between text-xs font-semibold text-[#d4a853]">
                  <span>{stage}</span>
                  <span className="text-[#7f7c77]">{items.length}</span>
                </div>
                <div className="space-y-2">
                  {items.map((o) => (
                    <div key={o.id} className="rounded-lg border border-[rgba(242,240,235,0.1)] bg-[#11161d] p-3 text-xs">
                      <div className="font-medium text-[#f2f0eb]">{o.property.title}</div>
                      <div className="mt-0.5 text-[#a7a39d]">{o.investor.name} · {o.property.area}</div>
                      <div className="mt-2 flex justify-between font-mono text-[#d4a853]">
                        <span>{formatAed(o.property.priceAed)}</span>
                        <span>{o.projectedRoi ?? "—"}% ROI</span>
                      </div>
                      {o.notes && <p className="mt-2 text-[11px] leading-relaxed text-[#7f7c77]">{o.notes}</p>}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

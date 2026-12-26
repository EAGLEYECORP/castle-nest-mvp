import { getTranslations, setRequestLocale } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { formatAed } from "@/lib/scoring";
import { FeedSyncButton, PropertyStatusToggle } from "@/components/InventoryControls";

export default async function AdminInventoryPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "admin" });
  const properties = await prisma.property.findMany({ orderBy: { updatedAt: "desc" } });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#f2f0eb]">{t("inventory")}</h1>
          <p className="mt-1 text-sm text-[#a7a39d]">{properties.length} unified listings · primary, secondary & feed</p>
        </div>
        <FeedSyncButton label={t("runFeedSync")} />
      </div>
      <div className="oc-table overflow-x-auto rounded-[10px] border border-[rgba(242,240,235,0.1)] bg-white/[0.03]">
        <table className="w-full min-w-[800px] text-start text-sm">
          <thead className="border-b border-[rgba(242,240,235,0.1)] text-xs uppercase tracking-wider text-[#a7a39d]">
            <tr>
              <th className="px-4 py-3 text-start">Listing</th>
              <th className="px-4 py-3 text-start">Area</th>
              <th className="px-4 py-3 text-start">Source</th>
              <th className="px-4 py-3 text-end">Price (AED)</th>
              <th className="px-4 py-3 text-start">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {properties.map((p) => (
              <tr key={p.id} className="hover:bg-white/[0.02]">
                <td className="px-4 py-3">
                  <div className="font-medium text-[#f2f0eb]">{p.title}</div>
                  <div className="text-xs text-[#7f7c77]">{p.externalId} · {p.bedrooms === 0 ? "Studio" : `${p.bedrooms} BR`} · {p.sqft.toLocaleString()} sqft</div>
                </td>
                <td className="px-4 py-3 text-[#d6d2cb]">{p.area}</td>
                <td className="px-4 py-3">
                  <span className="rounded-md border border-[rgba(242,240,235,0.1)] bg-white/[0.05] px-2 py-0.5 text-[11px] text-[#d6d2cb]">{p.source}</span>
                </td>
                <td className="px-4 py-3 text-end font-mono text-[#d4a853]">{formatAed(p.priceAed)}</td>
                <td className="px-4 py-3">
                  <PropertyStatusToggle id={p.id} status={p.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

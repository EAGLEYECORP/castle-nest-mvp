import Link from "next/link";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { SiteHeader } from "@/components/SiteHeader";
import { PropertyCard } from "@/components/PropertyCard";
import { PropertySearch } from "@/components/PropertySearch";
import { BuyerChatWidget } from "@/components/BuyerChatWidget";
import { propertyQuerySchema } from "@/lib/parse";
import type { Locale } from "@/i18n/request";

export default async function PropertiesPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const l = locale as Locale;
  const raw = await searchParams;
  const flat: Record<string, string> = {};
  Object.entries(raw).forEach(([k, v]) => {
    if (typeof v === "string") flat[k] = v;
    else if (Array.isArray(v) && v[0]) flat[k] = v[0];
  });

  const parsed = propertyQuerySchema.safeParse(flat);
  const filters = parsed.success ? parsed.data : {};

  const where: Prisma.PropertyWhereInput = { status: "AVAILABLE" };
  if (filters.area) where.area = { contains: filters.area };
  if (filters.type) where.type = { contains: filters.type };
  if (filters.bedrooms !== undefined) where.bedrooms = filters.bedrooms;
  if (filters.source) where.source = filters.source;
  if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
    where.priceAed = {
      ...(filters.minPrice !== undefined ? { gte: filters.minPrice } : {}),
      ...(filters.maxPrice !== undefined ? { lte: filters.maxPrice } : {}),
    };
  }
  if (filters.q) {
    where.OR = [
      { title: { contains: filters.q } },
      { description: { contains: filters.q } },
      { area: { contains: filters.q } },
      { developer: { contains: filters.q } },
    ];
  }

  const [properties, allProps, t, prop, chat] = await Promise.all([
    prisma.property.findMany({ where, orderBy: [{ featured: "desc" }, { priceAed: "asc" }] }),
    prisma.property.findMany({ select: { area: true, type: true }, distinct: ["area", "type"] }),
    getTranslations({ locale: l }),
    getTranslations({ locale: l, namespace: "properties" }),
    getTranslations({ locale: l, namespace: "chat" }),
  ]);

  const areas = [...new Set(allProps.map((p) => p.area))].sort();
  const types = [...new Set(allProps.map((p) => p.type))].sort();
  const labels = {
    area: prop("area"),
    type: prop("type"),
    bedrooms: prop("bedrooms"),
    anyBedrooms: prop("anyBedrooms"),
    minPrice: prop("minPrice"),
    maxPrice: prop("maxPrice"),
    source: prop("source"),
    allAreas: prop("allAreas"),
    allTypes: prop("allTypes"),
    allSources: prop("allSources"),
    developer: prop("developer"),
    secondary: prop("secondary"),
    feed: prop("feed"),
    search: prop("search"),
    reset: prop("reset"),
  };

  return (
    <div className="min-h-screen bg-[#080a0d] text-[#f2f0eb]">
      <SiteHeader locale={l} />
      <main className="mx-auto max-w-[1440px] px-6 py-14 sm:px-10 sm:py-18">
        <div className="max-w-[760px]">
          <Link href={`/${l}`} className="text-[12px] tracking-[0.04em] text-[#8a8782] transition hover:text-[#d4a853]">← {t("nav.home")}</Link>
          <p className="label-mono mt-6 flex items-center gap-3"><span className="inline-block h-px w-6 bg-[#d4a853]" aria-hidden="true" />Dubai Portfolio</p>
          <h1 className="mt-5 font-display text-[clamp(2.2rem,5.5vw,4rem)] leading-[0.94] tracking-[-0.035em] text-[#f2f0eb]">
            {prop("title")}
          </h1>
          <p className="mt-4 max-w-[560px] text-[15px] leading-[1.8] text-[#a7a39d]">{prop("subtitle")}</p>
        </div>

        <div className="mt-10">
          <PropertySearch locale={l} areas={areas} types={types} labels={labels} initial={flat} />
        </div>

        <div className="mt-8 flex items-center justify-between border-b border-[rgba(242,240,235,0.08)] pb-5 text-[13px] text-[#a7a39d]">
          <span><span className="font-mono text-[#d4a853]">{properties.length}</span> {prop("results")}</span>
          <span className="hidden text-[11px] tracking-[0.14em] uppercase text-[#6f6d68] sm:block">Primary · Secondary · Partner Feed</span>
        </div>

        {properties.length === 0 ? (
          <div className="mt-10 rounded-[10px] border border-[rgba(242,240,235,0.08)] bg-white/[0.02] p-14 text-center text-[#a7a39d]">
            {prop("noResults")}
          </div>
        ) : (
          <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {properties.map((p) => (
              <PropertyCard
                key={p.id}
                property={p}
                locale={l}
                labels={{
                  available: prop("available"),
                  reserved: prop("reserved"),
                  sold: prop("sold"),
                  viewDetails: prop("viewDetails"),
                }}
              />
            ))}
          </div>
        )}
      </main>
      <footer className="border-t border-[rgba(242,240,235,0.08)] px-6 py-8 text-center text-[12px] text-[#6f6d68] sm:px-10">
        © {new Date().getFullYear()} {t("brand")} · Dubai, UAE
      </footer>
      <BuyerChatWidget
        locale={l}
        labels={{
          title: chat("title"),
          subtitle: chat("subtitle"),
          placeholder: chat("placeholder"),
          send: chat("send"),
          greeting: chat("greeting"),
        }}
      />
    </div>
  );
}

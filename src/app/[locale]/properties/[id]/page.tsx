import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { BedDouble, Bath, Maximize2, MapPin, Building2 } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatAed } from "@/lib/scoring";
import { SiteHeader } from "@/components/SiteHeader";
import { EnquiryForm } from "@/components/EnquiryForm";
import type { Locale } from "@/i18n/request";

export default async function PropertyDetailPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const l = locale as Locale;
  const property = await prisma.property.findUnique({ where: { id } });
  if (!property) notFound();

  const t = await getTranslations({ locale: l, namespace: "detail" });
  const home = await getTranslations({ locale: l });
  let images: string[] = [];
  try {
    const p = JSON.parse(property.images);
    if (Array.isArray(p)) images = p.map(String);
  } catch {
    images = [];
  }
  if (images.length === 0) {
    images = ["https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=1200"];
  }

  const labels = Object.fromEntries(
    ["enquireTitle", "name", "email", "phone", "message", "submit", "sent"].map((k) => [k, t(k)])
  );

  return (
    <div className="min-h-screen bg-[#080a0d] text-[#f2f0eb]">
      <SiteHeader locale={l} />
      <main className="mx-auto max-w-[1440px] px-6 py-10 sm:px-10 sm:py-14">
        <Link href={`/${l}/properties`} className="text-[12px] tracking-[0.04em] text-[#8a8782] transition hover:text-[#d4a853]">
          ← {t("back")}
        </Link>
        <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-14">
          <div>
            <div className="overflow-hidden rounded-[10px] border border-[rgba(242,240,235,0.08)] bg-[#1a1f27]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={images[0]} alt={property.title} className="h-[420px] w-full object-cover sm:h-[520px]" />
            </div>
            {images.length > 1 && (
              <div className="mt-3 grid grid-cols-3 gap-3">
                {images.slice(1).map((src, i) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={i} src={src} alt={`${property.title} ${i + 2}`} className="h-28 w-full rounded-[8px] border border-[rgba(242,240,235,0.06)] object-cover sm:h-36" />
                ))}
              </div>
            )}
            <div className="mt-10">
              <p className="label-mono flex items-center gap-2 text-[#d6c9a8]">
                <MapPin className="h-3.5 w-3.5 text-[#d4a853]" aria-hidden="true" /> {property.area} <span className="text-[#6f6d68]">·</span> {property.source}
              </p>
              <h1 className="mt-4 font-display text-[clamp(2rem,4.5vw,3.5rem)] leading-[0.96] tracking-[-0.03em] text-[#f2f0eb]">{property.title}</h1>
              <p className="mt-3 text-[12px] tracking-[0.06em] text-[#7f7c77]">{home("brand")}</p>

              <div className="mt-10 border-t border-[rgba(242,240,235,0.08)] pt-8">
                <h2 className="text-[11px] font-medium tracking-[0.2em] uppercase text-[#a7a39d]">{t("overview")}</h2>
                <p className="mt-4 max-w-[680px] text-[15px] leading-[1.9] text-[#cfcac3]">{property.description}</p>
              </div>

              <div className="mt-10 border-t border-[rgba(242,240,235,0.08)] pt-8">
                <h2 className="text-[11px] font-medium tracking-[0.2em] uppercase text-[#a7a39d]">{t("specifications")}</h2>
                <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {[
                    { icon: BedDouble, label: "Bedrooms", value: property.bedrooms === 0 ? "Studio" : String(property.bedrooms) },
                    { icon: Bath, label: "Bathrooms", value: String(property.bathrooms) },
                    { icon: Maximize2, label: "Size", value: `${property.sqft.toLocaleString()} sqft` },
                    { icon: Building2, label: "Developer", value: property.developer || "—" },
                  ].map((s) => (
                    <div key={s.label} className="rounded-[8px] border border-[rgba(242,240,235,0.08)] bg-white/[0.02] p-4">
                      <s.icon className="h-4 w-4 text-[#d4a853]" aria-hidden="true" />
                      <div className="mt-3 text-[10px] tracking-[0.14em] uppercase text-[#7f7c77]">{s.label}</div>
                      <div className="mt-1 text-[14px] font-medium text-[#f2f0eb]">{s.value}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <aside className="space-y-5 lg:pt-2">
            <div className="rounded-[10px] border border-[rgba(212,168,83,0.25)] bg-[linear-gradient(180deg,rgba(212,168,83,0.10),rgba(212,168,83,0.02))] p-6">
              <div className="text-[10px] tracking-[0.18em] uppercase text-[#a7a39d]">Asking Price</div>
              <div className="mt-2 font-mono text-[2rem] font-medium tracking-[-0.02em] text-[#f2f0eb]">
                {formatAed(property.priceAed)}
              </div>
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-[#a7a39d]">
                <span>{formatAed(Math.round(property.priceAed / property.sqft))} / sqft</span>
                <span className="text-[#6f6d68]">·</span>
                <span>Status: <span className="text-[#d6c9a8]">{property.status}</span></span>
              </div>
            </div>
            <EnquiryForm propertyId={property.id} labels={labels} />
          </aside>
        </div>
      </main>
      <footer className="border-t border-[rgba(242,240,235,0.08)] px-6 py-8 text-center text-[12px] text-[#6f6d68] sm:px-10">
        © {new Date().getFullYear()} {home("brand")}
      </footer>
    </div>
  );
}

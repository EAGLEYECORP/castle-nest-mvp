import Link from "next/link";
import { BedDouble, Maximize2, MapPin, ArrowUpRight } from "lucide-react";
import type { Property } from "@prisma/client";
import { formatAed } from "@/lib/scoring";

const statusStyles: Record<string, string> = {
  AVAILABLE: "text-[#9fd6a6] border-[#9fd6a6]/25 bg-[#9fd6a6]/[0.06]",
  RESERVED: "text-[#e6c87a] border-[#e6c87a]/25 bg-[#e6c87a]/[0.06]",
  SOLD: "text-[#d6a09a] border-[#d6a09a]/25 bg-[#d6a09a]/[0.06]",
};

export function PropertyCard({
  property,
  locale,
  labels,
}: {
  property: Property;
  locale: string;
  labels: { available: string; reserved: string; sold: string; viewDetails: string };
}) {
  const images = (() => {
    try {
      const parsed = JSON.parse(property.images);
      return Array.isArray(parsed) ? parsed.map(String) : [];
    } catch {
      return [];
    }
  })();
  const cover = images[0] || "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=1200";

  const statusLabel = labels[property.status.toLowerCase() as keyof typeof labels] ?? property.status;

  return (
    <article className="group overflow-hidden rounded-[10px] border border-[rgba(242,240,235,0.09)] bg-[#11161d] transition duration-300 hover:-translate-y-1 hover:border-[rgba(212,168,83,0.28)] hover:shadow-[0_24px_60px_rgba(0,0,0,0.35)]">
      <Link href={`/${locale}/properties/${property.id}`} className="block">
        <div className="relative aspect-[4/3] overflow-hidden bg-[#1a1f27]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={cover}
            alt={property.title}
            className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-[1.04]"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#11161d] via-transparent to-transparent opacity-60" />
          <div className="absolute start-4 top-4 flex gap-2">
            <span className={`rounded-[4px] border px-2.5 py-1 text-[10px] font-medium tracking-[0.12em] uppercase backdrop-blur-sm ${statusStyles[property.status] ?? ""}`}>
              {statusLabel}
            </span>
          </div>
          <div className="absolute bottom-4 start-4 end-4 flex items-end justify-between gap-3">
            <div className="inline-flex items-center gap-1.5 text-[11px] tracking-[0.04em] text-[#e8e4dd]">
              <MapPin className="h-3.5 w-3.5 text-[#d4a853]" aria-hidden="true" />
              {property.area}
            </div>
            <span className="text-[10px] tracking-[0.14em] text-[#c9c5be] uppercase">{property.source}</span>
          </div>
        </div>
      </Link>
      <div className="p-5">
        <h3 className="font-display text-[1.45rem] leading-[1.15] tracking-[-0.02em] text-[#f2f0eb]">
          <Link href={`/${locale}/properties/${property.id}`} className="transition-colors hover:text-[#e6c87a]">
            {property.title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-2 text-[13px] leading-[1.7] text-[#a7a39d]">{property.description}</p>
        <div className="mt-5 flex items-center gap-5 text-[12px] text-[#c9c5be]">
          <span className="inline-flex items-center gap-1.5">
            <BedDouble className="h-4 w-4 text-[#d4a853]" aria-hidden="true" />
            {property.bedrooms === 0 ? "Studio" : `${property.bedrooms} BR`}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Maximize2 className="h-4 w-4 text-[#d4a853]" aria-hidden="true" />
            {property.sqft.toLocaleString()} sqft
          </span>
        </div>
        <div className="mt-5 flex items-end justify-between gap-4 border-t border-[rgba(242,240,235,0.08)] pt-4">
          <div>
            <div className="text-[10px] tracking-[0.16em] text-[#7f7c77] uppercase">Price</div>
            <div className="mt-1 font-mono text-[1.15rem] font-medium tracking-[-0.01em] text-[#f2f0eb]">{formatAed(property.priceAed)}</div>
          </div>
          <Link
            href={`/${locale}/properties/${property.id}`}
            className="inline-flex items-center gap-2 rounded-[6px] border border-[rgba(242,240,235,0.16)] px-3.5 py-2.5 text-[12px] font-medium text-[#f2f0eb] transition hover:border-[#d4a853] hover:text-[#d4a853]"
          >
            {labels.viewDetails}
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}

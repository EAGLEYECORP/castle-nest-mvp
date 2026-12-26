import Link from "next/link";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowRight, ArrowUpRight, Building2, LineChart, ShieldCheck } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { SiteHeader } from "@/components/SiteHeader";
import { PropertyCard } from "@/components/PropertyCard";
import { DiscoveryBar } from "@/components/DiscoveryBar";
import { BuyerChatWidget } from "@/components/BuyerChatWidget";
import type { Locale } from "@/i18n/request";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const l = locale as Locale;
  const t = await getTranslations({ locale: l });
  const hero = await getTranslations({ locale: l, namespace: "hero" });
  const prop = await getTranslations({ locale: l, namespace: "properties" });
  const chat = await getTranslations({ locale: l, namespace: "chat" });

  const [featured, total, areas] = await Promise.all([
    prisma.property.findMany({
      where: { status: "AVAILABLE" },
      orderBy: [{ featured: "desc" }, { priceAed: "asc" }],
      take: 3,
    }),
    prisma.property.count(),
    prisma.property.findMany({ select: { area: true }, distinct: ["area"] }),
  ]);

  return (
    <div className="min-h-screen bg-[#080a0d] text-[#f2f0eb]">
      {/* HERO */}
      <section className="relative min-h-[100svh] overflow-hidden">
        {/* Background video: Dubai waterfront skyline (media shelf #74) */}
        <div className="absolute inset-0">
          <video
            className="h-full w-full object-cover"
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            poster="https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=1800&q=80&auto=format&fit=crop"
          >
            <source
              src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260624_210218_173f8eba-17ff-4e27-972b-d128af25bf49.mp4"
              type="video/mp4"
            />
          </video>
          {/* Cinematic scrims: keep text readable, never a flat wash */}
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(8,10,13,0.52)_0%,rgba(8,10,13,0.18)_28%,rgba(8,10,13,0.28)_48%,rgba(8,10,13,0.82)_100%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_70%_40%,rgba(8,10,13,0.05),rgba(8,10,13,0.55))]" />
        </div>

        <SiteHeader locale={l} transparent />

        <div className="relative mx-auto flex min-h-[calc(100svh-88px)] max-w-[1440px] flex-col justify-end px-6 pb-10 pt-16 sm:px-10 sm:pb-14">
          <div className="max-w-[980px]">
            <p className="reveal label-mono flex items-center gap-3 text-[#d6d2cb]">
              <span className="inline-block h-px w-8 bg-[#d4a853]" aria-hidden="true" />
              {hero("eyebrow")}
            </p>
            <h1 className="reveal reveal-d1 mt-6 max-w-[980px] font-display text-[clamp(2.4rem,6.8vw,5.4rem)] leading-[0.94] tracking-[-0.035em] text-[#f2f0eb] [text-wrap:balance]">
              {hero("title")}
            </h1>
            <p className="reveal reveal-d2 mt-6 max-w-[540px] text-[15px] leading-[1.75] text-[#d6d2cb] sm:text-[17px]">
              {hero("subtitle")}
            </p>
          </div>

          <div className="reveal reveal-d3">
            <DiscoveryBar
              locale={l}
              placeholder={hero("discoverPlaceholder")}
              buttonLabel={hero("discoverButton")}
            />
          </div>

          <div className="reveal reveal-d4 mt-10 flex flex-col gap-8 border-t border-[rgba(242,240,235,0.14)] pt-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-wrap gap-x-10 gap-y-4">
              <div>
                <div className="font-display text-[2rem] leading-none tracking-[-0.03em] text-[#f2f0eb]">{total}<span className="text-[#d4a853]">+</span></div>
                <div className="mt-2 text-[11px] tracking-[0.16em] text-[#a7a39d] uppercase">{hero("statListings")}</div>
              </div>
              <div>
                <div className="font-display text-[2rem] leading-none tracking-[-0.03em] text-[#f2f0eb]">{areas.length}</div>
                <div className="mt-2 text-[11px] tracking-[0.16em] text-[#a7a39d] uppercase">{hero("statAreas")}</div>
              </div>
              <div>
                <div className="font-display text-[2rem] leading-none tracking-[-0.03em] text-[#f2f0eb]">24/7</div>
                <div className="mt-2 text-[11px] tracking-[0.16em] text-[#a7a39d] uppercase">{hero("statResponse")}</div>
              </div>
            </div>
            <Link
              href={`/${l}/properties`}
              className="group inline-flex items-center gap-3 self-start text-[13px] font-medium tracking-[-0.01em] text-[#f2f0eb] transition-colors hover:text-[#d4a853] sm:self-auto"
            >
              <span>{hero("browseButton")}</span>
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[rgba(242,240,235,0.22)] transition-all group-hover:border-[#d4a853] group-hover:bg-[#d4a853]/10">
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* FEATURED PROPERTIES */}
      <section className="relative bg-[#080a0d] px-6 py-20 sm:px-10 sm:py-28">
        <div className="mx-auto max-w-[1440px]">
          <div className="flex flex-col justify-between gap-6 border-b border-[rgba(242,240,235,0.1)] pb-8 sm:flex-row sm:items-end">
            <div>
              <p className="label-mono flex items-center gap-3">
                <span className="inline-block h-px w-6 bg-[#d4a853]" aria-hidden="true" />
                The Collection
              </p>
              <h2 className="mt-5 font-display text-[clamp(2rem,4.8vw,3.6rem)] leading-[0.95] tracking-[-0.03em] text-[#f2f0eb]">
                Selected for <span className="italic text-[#d6c9a8]">distinction.</span>
              </h2>
              <p className="mt-4 max-w-[520px] text-[15px] leading-[1.75] text-[#a7a39d]">{prop("subtitle")}</p>
            </div>
            <Link href={`/${l}/properties`} className="group inline-flex items-center gap-2 self-start text-[13px] font-medium text-[#d4a853] transition hover:text-[#e6c87a]">
              {hero("browseButton")}
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {featured.map((p) => (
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
        </div>
      </section>

      {/* VALUE / EDITORIAL STRIP */}
      <section className="border-y border-[rgba(242,240,235,0.08)] bg-[#0d1117] px-6 py-20 sm:px-10 sm:py-24">
        <div className="mx-auto grid max-w-[1440px] gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
          <div>
            <p className="label-mono flex items-center gap-3">
              <span className="inline-block h-px w-6 bg-[#d4a853]" aria-hidden="true" />
              The Castle & Nest Standard
            </p>
            <h2 className="mt-5 font-display text-[clamp(2rem,4.5vw,3.4rem)] leading-[0.96] tracking-[-0.03em] text-[#f2f0eb]">
              Intelligence behind
              <span className="block italic text-[#d6c9a8]">every decision.</span>
            </h2>
            <p className="mt-6 max-w-[440px] text-[15px] leading-[1.8] text-[#a7a39d]">
              From primary launches to secondary-market opportunities, we bring Dubai’s inventory, buyer intent, and investor logic into one calm, governed platform.
            </p>
          </div>
          <div className="grid gap-px overflow-hidden rounded-[10px] border border-[rgba(242,240,235,0.08)] bg-[rgba(242,240,235,0.08)] sm:grid-cols-3">
            {[
              { icon: Building2, n: "01", title: "Unified inventory", body: "Developer releases, secondary listings, and partner feeds normalised into one verified catalogue." },
              { icon: LineChart, n: "02", title: "AI buyer & investor agents", body: "Qualify intent, match by budget and area, and surface yield-led opportunities with transparent scoring." },
              { icon: ShieldCheck, n: "03", title: "Governed operations", body: "Every enquiry, AI action, and channel message recorded in an append-only audit trail." },
            ].map((item) => (
              <div key={item.n} className="bg-[#0d1117] p-7">
                <div className="flex items-center justify-between">
                  <item.icon className="h-5 w-5 text-[#d4a853]" aria-hidden="true" />
                  <span className="font-mono text-[11px] tracking-[0.14em] text-[#6f6d68]">{item.n}</span>
                </div>
                <h3 className="mt-8 text-[17px] font-medium tracking-[-0.01em] text-[#f2f0eb]">{item.title}</h3>
                <p className="mt-3 text-[13px] leading-[1.75] text-[#a7a39d]">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CLOSING CTA */}
      <section className="relative overflow-hidden px-6 py-24 sm:px-10 sm:py-32">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_70%_at_50%_0%,rgba(212,168,83,0.10),transparent_70%)]" />
        <div className="relative mx-auto max-w-[900px] text-center">
          <p className="label-mono justify-center flex items-center gap-3">
            <span className="inline-block h-px w-6 bg-[#d4a853]" aria-hidden="true" />
            Private advisory
            <span className="inline-block h-px w-6 bg-[#d4a853]" aria-hidden="true" />
          </p>
          <h2 className="mt-6 font-display text-[clamp(2.2rem,5.5vw,4.2rem)] leading-[0.94] tracking-[-0.035em] text-[#f2f0eb]">
            Your next address
            <span className="block italic text-[#d6c9a8]">begins with a conversation.</span>
          </h2>
          <p className="mx-auto mt-6 max-w-[480px] text-[15px] leading-[1.8] text-[#a7a39d]">
            Speak with our AI advisor or browse the collection — every enquiry is handled with discretion and speed.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link href={`/${l}/properties`} className="btn-primary min-w-[180px]">
              {hero("browseButton")}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <a href="mailto:advisory@castlenest.ae" className="btn-ghost min-w-[180px]">
              advisory@castlenest.ae
            </a>
          </div>
        </div>
      </section>

      <footer className="border-t border-[rgba(242,240,235,0.08)] px-6 py-8 sm:px-10">
        <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <span className="font-display text-[18px] tracking-[-0.02em] text-[#f2f0eb]">Castle <span className="italic text-[#d6c9a8]">&</span> Nest</span>
            <span className="text-[11px] text-[#6f6d68]">© {new Date().getFullYear()}</span>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-[12px] text-[#8a8782]">
            <span>Dubai, United Arab Emirates</span>
            <span>RERA Licensed Advisory</span>
            <span className="text-[#6f6d68]">Primary & Secondary Market</span>
          </div>
        </div>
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

import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Globe } from "lucide-react";
import type { Locale } from "@/i18n/request";

export async function SiteHeader({ locale, transparent = false }: { locale: Locale; transparent?: boolean }) {
  const t = await getTranslations({ locale, namespace: "nav" });
  const other: Locale = locale === "en" ? "ar" : "en";

  return (
    <header className={`relative z-50 ${transparent ? "bg-transparent" : "border-b border-[rgba(242,240,235,0.08)] bg-[#080a0d]/90 backdrop-blur-md"}`}>
      <div className="mx-auto flex max-w-[1440px] items-center justify-between px-6 py-6 sm:px-10">
        <Link href={`/${locale}`} className="group flex items-center gap-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-[4px] border border-[rgba(242,240,235,0.2)] bg-white/[0.04]">
            <svg viewBox="0 0 24 24" className="h-4 w-4 text-[#d4a853]" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="M3 10.5 12 3l9 7.5" />
              <path d="M5.5 9.8V21h13V9.8" />
              <path d="M9.5 21v-5.5h5V21" />
            </svg>
          </span>
          <div className="leading-none">
            <div className="text-[13px] font-semibold tracking-[0.08em] text-[#f2f0eb] uppercase">Castle & Nest</div>
            <div className="mt-1 text-[9px] tracking-[0.28em] text-[#a7a39d] uppercase">Properties · Dubai</div>
          </div>
        </Link>
        <nav className="flex items-center gap-5 sm:gap-8">
          <Link href={`/${locale}/properties`} className="hidden text-[13px] tracking-[-0.01em] text-[#d6d2cb] transition-colors hover:text-[#f2f0eb] sm:block">
            {t("properties")}
          </Link>
          <Link href={`/${locale}/admin`} className="hidden text-[13px] tracking-[-0.01em] text-[#d6d2cb] transition-colors hover:text-[#f2f0eb] md:block">
            {t("admin")}
          </Link>
          <Link
            href={`/${other}`}
            className="inline-flex items-center gap-1.5 text-[11px] tracking-[0.12em] text-[#a7a39d] uppercase transition-colors hover:text-[#f2f0eb]"
            aria-label={`Switch to ${other === "ar" ? "Arabic" : "English"}`}
          >
            <Globe className="h-3.5 w-3.5" /> {other}
          </Link>
          <Link
            href={`/${locale}/properties`}
            className="inline-flex h-10 items-center rounded-[6px] border border-[rgba(242,240,235,0.22)] bg-white/[0.04] px-4 text-[12px] font-medium tracking-[-0.01em] text-[#f2f0eb] backdrop-blur-sm transition hover:border-[rgba(242,240,235,0.5)] hover:bg-white/[0.08] sm:hidden"
          >
            {t("properties")}
          </Link>
        </nav>
      </div>
    </header>
  );
}

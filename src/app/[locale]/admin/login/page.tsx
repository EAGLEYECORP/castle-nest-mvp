import { getTranslations, setRequestLocale } from "next-intl/server";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { LoginForm } from "@/components/LoginForm";
import { Building2 } from "lucide-react";

export default async function AdminLoginPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const session = await getServerSession(authOptions);
  if (session) redirect(`/${locale}/admin`);
  const t = await getTranslations({ locale, namespace: "admin" });

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#080a0d] px-5">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#d4a853] text-[#111]">
            <Building2 className="h-6 w-6" />
          </span>
          <h1 className="mt-4 text-2xl font-bold text-[#f2f0eb]">{t("loginTitle")}</h1>
          <p className="mt-1 text-sm text-[#a7a39d]">{t("loginSubtitle")}</p>
        </div>
        <LoginForm locale={locale} labels={{ signIn: t("signIn") }} />
      </div>
    </div>
  );
}

import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { authOptions } from "@/lib/auth";
import { AdminSidebar } from "@/components/AdminSidebar";
import type { Locale } from "@/i18n/request";

export default async function AdminLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const session = await getServerSession(authOptions);
  if (!session) redirect(`/${locale}/admin/login`);

  const t = await getTranslations({ locale: locale as Locale, namespace: "admin" });
  const user = session.user as { name?: string | null; email?: string | null; role?: string };

  return (
    <div className="flex min-h-screen flex-col bg-[#080a0d] text-[#f2f0eb] lg:flex-row">
      <AdminSidebar
        locale={locale}
        user={{ name: user.name, email: user.email, role: user.role }}
        labels={{
          title: t("title"),
          overview: t("overview"),
          inventory: t("inventory"),
          crm: t("crm"),
          investors: t("investors"),
          inbox: t("inbox"),
          signOut: t("signOut"),
        }}
      />
      <main className="min-w-0 flex-1 p-6 lg:p-8">{children}</main>
    </div>
  );
}

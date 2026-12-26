"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Building2, LayoutDashboard, Boxes, Users, TrendingUp, Inbox, LogOut, Globe } from "lucide-react";
import { signOut } from "next-auth/react";

export function AdminSidebar({
  locale,
  labels,
  user,
}: {
  locale: string;
  labels: Record<string, string>;
  user: { name?: string | null; email?: string | null; role?: string };
}) {
  const pathname = usePathname();
  const base = `/${locale}/admin`;
  const items = [
    { href: base, label: labels.overview, icon: LayoutDashboard },
    { href: `${base}/inventory`, label: labels.inventory, icon: Boxes },
    { href: `${base}/crm`, label: labels.crm, icon: Users },
    { href: `${base}/investors`, label: labels.investors, icon: TrendingUp },
    { href: `${base}/inbox`, label: labels.inbox, icon: Inbox },
  ];

  return (
    <aside className="flex w-full flex-col border-b border-[rgba(242,240,235,0.1)] bg-[#0e1728] lg:w-64 lg:border-b-0 lg:border-e">
      <div className="flex items-center gap-3 border-b border-[rgba(242,240,235,0.1)] px-5 py-5">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#d4a853] text-[#111]">
          <Building2 className="h-5 w-5" />
        </span>
        <div>
          <div className="text-sm font-bold text-[#f2f0eb]">Castle & Nest</div>
          <div className="text-[11px] text-[#d4a853]/80">{labels.title}</div>
        </div>
      </div>
      <nav className="flex flex-wrap gap-1 p-3 lg:flex-col">
        {items.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`inline-flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm transition ${
                active
                  ? "bg-[#d4a853]/15 font-semibold text-[#d4a853]"
                  : "text-[#a7a39d] hover:bg-white/[0.05] hover:text-[#f2f0eb]"
              }`}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto border-t border-[rgba(242,240,235,0.1)] p-4 text-xs text-[#a7a39d]">
        <div className="font-medium text-[#f2f0eb]">{user.name}</div>
        <div className="truncate">{user.email} · {user.role}</div>
        <div className="mt-3 flex gap-3">
          <Link href={`/${locale}/properties`} className="inline-flex items-center gap-1 text-[#d4a853] hover:text-[#e6c87a]">
            <Globe className="h-3.5 w-3.5" /> Public site
          </Link>
          <button onClick={() => signOut({ callbackUrl: `/${locale}/admin/login` })} className="inline-flex items-center gap-1 text-[#a7a39d] hover:text-[#f2f0eb]">
            <LogOut className="h-3.5 w-3.5" /> {labels.signOut}
          </button>
        </div>
      </div>
    </aside>
  );
}

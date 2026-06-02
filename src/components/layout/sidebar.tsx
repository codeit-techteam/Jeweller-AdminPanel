"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { sidebarNav } from "@/lib/constants/navigation";
import { listBoutiques } from "@/lib/api/services/boutiques";
import { isAwaitingAdminReview } from "@/lib/jeweller-documents";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/common/logo";

function useJewellerPendingCount() {
  const { data } = useQuery({
    queryKey: ["boutiques", "pending-count"],
    queryFn: listBoutiques,
    refetchInterval: 30_000,
    staleTime: 20_000,
  });
  if (!data) return 0;
  return data.filter(
    (b) => b.is_self_managed && isAwaitingAdminReview(b.store_status),
  ).length;
}

export function Sidebar() {
  const pathname = usePathname();
  const pendingCount = useJewellerPendingCount();

  return (
    <aside className="hidden w-72 border-r border-slate-800 bg-slate-950/90 p-4 lg:block">
      <div className="mb-8 px-2">
        <Logo />
      </div>
      <nav className="space-y-1">
        {sidebarNav.map((item) => {
          const active =
            pathname === item.href ||
            (item.href !== "/" && pathname.startsWith(`${item.href}/`));
          const Icon = item.icon;
          const badge =
            item.badgeKey === "jeweller_pending" && pendingCount > 0
              ? pendingCount
              : null;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition",
                active
                  ? "bg-amber-500/15 text-amber-300"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white",
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="flex-1">{item.title}</span>
              {badge !== null ? (
                <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-500 px-1.5 text-xs font-semibold text-slate-900">
                  {badge}
                </span>
              ) : null}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}

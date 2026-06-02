"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { ChevronRight, ShieldCheck } from "lucide-react";
import { listBoutiques } from "@/lib/api/services/boutiques";
import { ROUTES } from "@/lib/constants/routes";
import { isAwaitingAdminReview } from "@/lib/jeweller-documents";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/feedback/error-state";
import type { Boutique, StoreApprovalStatus } from "@/types";

type TabFilter = "review" | "approved" | "rejected" | "all";

function StatusBadge({ status }: { status: StoreApprovalStatus | null }) {
  if (status === "review") {
    return (
      <span className="inline-flex items-center rounded-full bg-amber-500/15 px-2.5 py-1 text-xs font-semibold text-amber-400">
        Pending Review
      </span>
    );
  }
  if (status === "pending") {
    return (
      <span className="inline-flex items-center rounded-full bg-slate-700 px-2.5 py-1 text-xs font-semibold text-slate-400">
        Onboarding
      </span>
    );
  }
  if (status === "approved") {
    return (
      <span className="inline-flex items-center rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-400">
        Approved
      </span>
    );
  }
  if (status === "rejected") {
    return (
      <span className="inline-flex items-center rounded-full bg-red-500/15 px-2.5 py-1 text-xs font-semibold text-red-400">
        Rejected
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full bg-slate-700 px-2.5 py-1 text-xs font-semibold text-slate-400">
      Not Submitted
    </span>
  );
}

function matchesTab(store: Boutique, tab: TabFilter): boolean {
  if (tab === "all") return true;
  if (tab === "review") return isAwaitingAdminReview(store.store_status);
  return store.store_status === tab;
}

const TAB_LABELS: { key: TabFilter; label: string }[] = [
  { key: "review", label: "Pending Review" },
  { key: "approved", label: "Approved" },
  { key: "rejected", label: "Rejected" },
  { key: "all", label: "All" },
];

export default function JewellerApprovalsPage() {
  const router = useRouter();
  const [tab, setTab] = useState<TabFilter>("review");

  const query = useQuery({
    queryKey: ["boutiques"],
    queryFn: listBoutiques,
    refetchInterval: 30_000,
  });

  const allJeweller = (query.data ?? []).filter((b) => b.is_self_managed);

  const counts: Record<TabFilter, number> = {
    review: allJeweller.filter((b) => isAwaitingAdminReview(b.store_status)).length,
    approved: allJeweller.filter((b) => b.store_status === "approved").length,
    rejected: allJeweller.filter((b) => b.store_status === "rejected").length,
    all: allJeweller.length,
  };

  const filtered = allJeweller.filter((b) => matchesTab(b, tab));

  if (query.isLoading) {
    return (
      <section className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-12 w-full" />
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-16 w-full" />
        ))}
      </section>
    );
  }

  if (query.isError) {
    return <ErrorState message={query.error.message} onRetry={() => query.refetch()} />;
  }

  return (
    <section className="space-y-5">
      <div>
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-6 w-6 text-amber-400" />
          <h1 className="text-xl font-semibold text-slate-100">Jeweller Approvals</h1>
        </div>
        <p className="mt-1 text-sm text-slate-400">
          Stores appear here only after the jeweller completes onboarding, adds at least 5
          products, and launches. Click a store to review documents and approve or reject.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {TAB_LABELS.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`rounded-xl border p-3 text-left transition ${
              tab === key
                ? "border-amber-500/50 bg-amber-500/10"
                : "border-slate-800 bg-slate-900/50 hover:border-slate-700"
            }`}
          >
            <p className="text-xs text-slate-400">{label}</p>
            <p
              className={`mt-1 text-2xl font-semibold ${
                key === "review"
                  ? "text-amber-400"
                  : key === "approved"
                    ? "text-emerald-400"
                    : key === "rejected"
                      ? "text-red-400"
                      : "text-slate-100"
              }`}
            >
              {counts[key]}
            </p>
          </button>
        ))}
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {TAB_LABELS.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition ${
              tab === key
                ? "bg-amber-500 text-slate-900"
                : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
            {label}
            {counts[key] > 0 ? (
              <span className="ml-2 rounded-full bg-slate-700 px-1.5 py-0.5 text-xs">
                {counts[key]}
              </span>
            ) : null}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-base font-medium text-slate-300">
            No stores in &ldquo;{TAB_LABELS.find((t) => t.key === tab)?.label}&rdquo;
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {tab === "review"
              ? "No jeweller stores are awaiting review. Stores still onboarding do not appear here until launch."
              : "Nothing to show here."}
          </p>
        </Card>
      ) : (
        <Card className="overflow-x-auto p-0">
          <table className="w-full min-w-[800px] text-left text-sm">
            <thead className="border-b border-slate-800 bg-slate-900">
              <tr>
                <th className="px-4 py-3 font-medium text-slate-300">Store</th>
                <th className="px-4 py-3 font-medium text-slate-300">Owner</th>
                <th className="px-4 py-3 font-medium text-slate-300">Phone</th>
                <th className="px-4 py-3 font-medium text-slate-300">Location</th>
                <th className="px-4 py-3 font-medium text-slate-300">Products</th>
                <th className="px-4 py-3 font-medium text-slate-300">Status</th>
                <th className="px-4 py-3 font-medium text-slate-300">Submitted</th>
                <th className="px-4 py-3 font-medium text-slate-300" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((boutique) => (
                <tr
                  key={boutique.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => router.push(ROUTES.storeReview(boutique.id))}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      router.push(ROUTES.storeReview(boutique.id));
                    }
                  }}
                  className="cursor-pointer border-b border-slate-800/70 align-middle transition-colors hover:bg-slate-900/60 focus:bg-slate-900/60 focus:outline-none"
                >
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-100">{boutique.name}</p>
                    {boutique.member_id ? (
                      <p className="text-xs text-slate-500">{boutique.member_id}</p>
                    ) : null}
                    {boutique.store_tagline ? (
                      <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">
                        {boutique.store_tagline}
                      </p>
                    ) : null}
                  </td>
                  <td className="px-4 py-3 text-slate-300">{boutique.owner_name ?? "-"}</td>
                  <td className="px-4 py-3 text-slate-300">
                    {boutique.contact_number ?? "-"}
                  </td>
                  <td className="px-4 py-3 text-slate-400">
                    {boutique.location ?? boutique.address ?? "-"}
                  </td>
                  <td className="px-4 py-3 text-slate-300">
                    {boutique.products_count != null ? boutique.products_count : "-"}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={boutique.store_status} />
                  </td>
                  <td className="px-4 py-3 text-slate-400">
                    {boutique.created_at
                      ? format(new Date(boutique.created_at), "dd MMM yyyy")
                      : "-"}
                  </td>
                  <td className="px-4 py-3 text-amber-400">
                    <span className="inline-flex items-center gap-1 text-xs font-medium">
                      Review <ChevronRight className="h-3.5 w-3.5" />
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </section>
  );
}

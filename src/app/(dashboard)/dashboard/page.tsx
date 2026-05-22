"use client";

import { useMemo, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { AnalyticsSkeleton } from "@/components/analytics/analytics-skeleton";
import { BoutiqueDashboard } from "@/components/analytics/boutique-dashboard";
import { CustomerDashboard } from "@/components/analytics/customer-dashboard";
import { DashboardSwitcher } from "@/components/analytics/dashboard-switcher";
import { DateRangeFilter } from "@/components/analytics/date-range-filter";
import { ExportToolbar } from "@/components/analytics/export-toolbar";
import { PlatformDashboard } from "@/components/analytics/platform-dashboard";
import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { Store } from "lucide-react";
import {
  useAnalyticsBoutiques,
  useBoutiqueAnalytics,
  useCustomerAnalytics,
  usePlatformAnalytics,
} from "@/hooks/use-analytics";
import type { AnalyticsPreset, DashboardLayer, DateRangeQuery } from "@/types/analytics";

export default function DashboardPage() {
  const [layer, setLayer] = useState<DashboardLayer>("platform");
  const [preset, setPreset] = useState<AnalyticsPreset>("30d");
  const [customFrom, setCustomFrom] = useState<string>();
  const [customTo, setCustomTo] = useState<string>();
  const [boutiqueId, setBoutiqueId] = useState<string>("");

  const dateQuery: DateRangeQuery = useMemo(() => {
    const q: DateRangeQuery = { range: preset };
    if (preset === "custom" && customFrom && customTo) {
      q.from = customFrom;
      q.to = customTo;
    }
    if (layer === "boutique" && boutiqueId) {
      q.boutiqueId = boutiqueId;
    }
    return q;
  }, [preset, customFrom, customTo, layer, boutiqueId]);

  const platform = usePlatformAnalytics(dateQuery, layer === "platform");
  const boutique = useBoutiqueAnalytics({ ...dateQuery, boutiqueId }, layer === "boutique");
  const customer = useCustomerAnalytics(dateQuery, layer === "customer");
  const boutiquesList = useAnalyticsBoutiques();

  const activeQuery =
    layer === "platform" ? platform : layer === "boutique" ? boutique : customer;

  const handlePresetChange = (next: AnalyticsPreset) => {
    setPreset(next);
    if (next !== "custom") {
      setCustomFrom(undefined);
      setCustomTo(undefined);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-100">Super Admin Analytics</h1>
          <p className="mt-1 text-sm text-slate-500">
            Multi-layer marketplace intelligence with live refresh every 60 seconds
          </p>
        </div>
        <ExportToolbar layer={layer} query={dateQuery} />
      </div>

      <DashboardSwitcher active={layer} onChange={setLayer} />

      <div className="flex flex-col gap-4 rounded-xl border border-slate-800 bg-slate-900/40 p-4 lg:flex-row lg:items-center lg:justify-between">
        <DateRangeFilter
          preset={preset}
          from={customFrom}
          to={customTo}
          onPresetChange={handlePresetChange}
          onCustomChange={(from, to) => {
            setCustomFrom(from);
            setCustomTo(to);
            setPreset("custom");
          }}
        />
        {layer === "boutique" ? (
          <select
            value={boutiqueId}
            onChange={(e) => setBoutiqueId(e.target.value)}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-200"
          >
            <option value="">Select boutique…</option>
            {(boutiquesList.data ?? []).map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
                {b.location ? ` — ${b.location}` : ""}
              </option>
            ))}
          </select>
        ) : null}
      </div>

      {activeQuery.isLoading ? <AnalyticsSkeleton /> : null}

      {activeQuery.isError ? (
        <ErrorState
          message={activeQuery.error?.message ?? "Failed to load analytics"}
          onRetry={() => void activeQuery.refetch()}
        />
      ) : null}

      <AnimatePresence mode="wait">
        {layer === "platform" && platform.data && !platform.isLoading ? (
          <PlatformDashboard data={platform.data} isFetching={platform.isFetching} />
        ) : null}

        {layer === "boutique" ? (
          !boutiqueId ? (
            <EmptyState
              icon={Store}
              title="Choose a boutique"
              description="Pick a boutique from the dropdown above to explore performance metrics, revenue trends, and customer engagement."
              hint="Use the boutique selector in the filter bar"
            />
          ) : boutique.data && !boutique.isLoading ? (
            <BoutiqueDashboard data={boutique.data} isFetching={boutique.isFetching} />
          ) : null
        ) : null}

        {layer === "customer" && customer.data && !customer.isLoading ? (
          <CustomerDashboard data={customer.data} isFetching={customer.isFetching} />
        ) : null}
      </AnimatePresence>
    </div>
  );
}

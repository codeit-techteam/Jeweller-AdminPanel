"use client";

import { Card } from "@/components/ui/card";
import { DataTable } from "@/components/tables/data-table";
import { RevenueAreaChart } from "@/components/charts/revenue-area-chart";
import { StatCard } from "@/components/dashboard/stat-card";
import { DashboardSkeleton } from "@/components/loaders/dashboard-skeleton";
import { ErrorState } from "@/components/feedback/error-state";
import { useDashboardStats } from "@/hooks/use-dashboard-stats";

const recentActivity = [
  { action: "New boutique verified", actor: "Admin", time: "2m ago" },
  { action: "Product updated", actor: "Merchandiser", time: "13m ago" },
  { action: "User blocked", actor: "Support", time: "22m ago" },
];

export default function DashboardPage() {
  const { data, isLoading, isError, error, refetch, isFetching } = useDashboardStats();

  if (isLoading) return <DashboardSkeleton />;

  if (isError) {
    return (
      <ErrorState
        message={error.message}
        onRetry={() => {
          void refetch();
        }}
      />
    );
  }

  if (!data) {
    return (
      <ErrorState
        message="No dashboard data available yet."
        onRetry={() => {
          void refetch();
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total Users" value={data.totalUsers} />
        <StatCard title="Total Boutiques" value={data.totalBoutiques} />
        <StatCard title="Total Products" value={data.totalProducts} />
        <StatCard title="Total Collections" value={data.totalCollections} subText={isFetching ? "Refreshing..." : undefined} />
      </section>

      <Card>
        <h2 className="mb-4 text-lg font-semibold text-slate-100">Performance Analytics</h2>
        <RevenueAreaChart />
      </Card>

      <section>
        <h2 className="mb-3 text-lg font-semibold">Recent Activity</h2>
        <DataTable
          columns={[
            { key: "action", header: "Action" },
            { key: "actor", header: "Actor" },
            { key: "time", header: "Time" },
          ]}
          data={recentActivity}
        />
      </section>
    </div>
  );
}

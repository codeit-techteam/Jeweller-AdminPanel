"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AnalyticsAreaChart } from "@/components/analytics/analytics-area-chart";
import { AnalyticsStatCard } from "@/components/analytics/analytics-stat-card";
import { RankedList } from "@/components/analytics/ranked-list";
import { RealtimeStrip } from "@/components/analytics/realtime-strip";
import { Card } from "@/components/ui/card";
import { DataTable } from "@/components/tables/data-table";
import type { PlatformAnalytics } from "@/types/analytics";

interface PlatformDashboardProps {
  data: PlatformAnalytics;
  isFetching?: boolean;
}

function formatCurrency(n: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);
}

export function PlatformDashboard({ data, isFetching }: PlatformDashboardProps) {
  const { cards, charts, sections, realtime } = data;

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key="platform"
        initial={{ opacity: 0, x: 12 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -12 }}
        transition={{ duration: 0.3 }}
        className="space-y-6"
      >
        <RealtimeStrip
          onlineUsers={realtime.onlineUsers}
          activeBoutiques={realtime.activeBoutiques}
          pendingApprovals={realtime.pendingApprovals}
        />

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <AnalyticsStatCard title="Total Users" value={cards.totalUsers} highlight />
          <AnalyticsStatCard title="Total Boutiques" value={cards.totalBoutiques} />
          <AnalyticsStatCard title="Total Products" value={cards.totalProducts} />
          <AnalyticsStatCard title="Total Collections" value={cards.totalCollections} />
          <AnalyticsStatCard title="Total Orders" value={cards.totalOrders} />
          <AnalyticsStatCard title="Total Revenue" value={formatCurrency(cards.totalRevenue)} highlight />
          <AnalyticsStatCard title="Total Appointments" value={cards.totalAppointments} />
          <AnalyticsStatCard
            title="Active Users Today"
            value={cards.activeUsersToday}
            subText={isFetching ? "Refreshing…" : undefined}
          />
        </section>

        <section className="grid gap-4 lg:grid-cols-2">
          <AnalyticsAreaChart title="Revenue Growth" data={charts.revenueGrowth} valueFormatter={formatCurrency} />
          <AnalyticsAreaChart title="User Growth" data={charts.userGrowth} />
          <AnalyticsAreaChart title="Boutique Registrations" data={charts.boutiqueRegistrations} />
          <AnalyticsAreaChart title="Product Upload Trends" data={charts.productUploadTrends} />
          <div className="lg:col-span-2">
            <AnalyticsAreaChart title="Appointment Trends" data={charts.appointmentTrends} />
          </div>
        </section>

        <section className="grid gap-4 lg:grid-cols-3">
          <RankedList title="Most Viewed Products" items={sections.mostViewedProducts} />
          <RankedList title="Most Saved Products" items={sections.mostSavedProducts} />
          <RankedList title="Most Searched Categories" items={sections.mostSearchedCategories} />
        </section>

        <section className="grid gap-4 lg:grid-cols-2">
          <Card>
            <h3 className="mb-3 text-sm font-medium text-slate-300">Top Performing Boutiques</h3>
            <DataTable
              columns={[
                { key: "name", header: "Boutique" },
                { key: "appointments", header: "Appointments" },
                { key: "revenue", header: "Revenue" },
              ]}
              data={sections.topPerformingBoutiques.map((b) => ({
                ...b,
                revenue: formatCurrency(b.revenue),
              }))}
            />
          </Card>
          <Card>
            <h3 className="mb-3 text-sm font-medium text-slate-300">Latest Registered Boutiques</h3>
            <DataTable
              columns={[
                { key: "name", header: "Name" },
                { key: "location", header: "Location" },
                { key: "status", header: "Status" },
              ]}
              data={sections.latestRegisteredBoutiques as Array<Record<string, string>>}
            />
          </Card>
        </section>

        <section className="grid gap-4 lg:grid-cols-2">
          <Card>
            <h3 className="mb-3 text-sm font-medium text-slate-300">Recent Activities</h3>
            <DataTable
              columns={[
                { key: "action", header: "Action" },
                { key: "createdAt", header: "When" },
              ]}
              data={sections.recentActivities.map((a) => ({
                action: a.action,
                createdAt: a.createdAt ? new Date(a.createdAt).toLocaleString() : "—",
              }))}
            />
          </Card>
          <Card>
            <h3 className="mb-3 text-sm font-medium text-slate-300">Platform Health</h3>
            <ul className="space-y-2 text-sm">
              {Object.entries(sections.platformHealth).map(([key, value]) => (
                <li key={key} className="flex justify-between rounded-lg border border-slate-800 px-3 py-2">
                  <span className="capitalize text-slate-400">{key.replace(/([A-Z])/g, " $1")}</span>
                  <span className="font-medium text-emerald-400">{String(value)}</span>
                </li>
              ))}
            </ul>
            {data.aiInsightsReady ? (
              <p className="mt-4 text-xs text-slate-500">
                AI insights module ready — connect recommendations when enabled.
              </p>
            ) : null}
          </Card>
        </section>
      </motion.div>
    </AnimatePresence>
  );
}

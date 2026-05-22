"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AnalyticsAreaChart } from "@/components/analytics/analytics-area-chart";
import { AnalyticsStatCard } from "@/components/analytics/analytics-stat-card";
import { RankedList } from "@/components/analytics/ranked-list";
import type { CustomerAnalytics } from "@/types/analytics";

interface CustomerDashboardProps {
  data: CustomerAnalytics;
  isFetching?: boolean;
}

function formatDuration(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}m ${s}s`;
}

export function CustomerDashboard({ data, isFetching }: CustomerDashboardProps) {
  const { cards, charts, sections } = data;

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key="customer"
        initial={{ opacity: 0, x: 12 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -12 }}
        transition={{ duration: 0.3 }}
        className="space-y-6"
      >
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <AnalyticsStatCard title="Total Customers" value={cards.totalCustomers} highlight />
          <AnalyticsStatCard title="Returning Users" value={cards.returningUsers} />
          <AnalyticsStatCard title="New Users" value={cards.newUsers} />
          <AnalyticsStatCard title="Wishlist Activity" value={cards.wishlistActivity} />
          <AnalyticsStatCard title="Search Trends" value={cards.searchTrends} />
          <AnalyticsStatCard title="Recently Viewed" value={cards.recentlyViewedCount} />
          <AnalyticsStatCard
            title="Avg Session Duration"
            value={formatDuration(cards.avgSessionDuration)}
            subText={isFetching ? "Refreshing…" : undefined}
          />
          <AnalyticsStatCard title="Active Cities" value={sections.mostActiveCities.length} />
        </section>

        <section className="grid gap-4 lg:grid-cols-2">
          <AnalyticsAreaChart title="User Activity Timeline" data={charts.userActivityTimeline} />
          <AnalyticsAreaChart title="Search Analytics" data={charts.searchAnalytics} />
          <AnalyticsAreaChart title="Wishlist Growth" data={charts.wishlistGrowth} />
          <AnalyticsAreaChart title="Category Interest Trends" data={charts.categoryInterestTrends} />
        </section>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <RankedList title="Top Search Keywords" items={sections.topSearchKeywords} />
          <RankedList title="Most Viewed Categories" items={sections.mostViewedCategories} />
          <RankedList title="Most Purchased Styles" items={sections.mostPurchasedStyles} />
          <RankedList title="Customer Interests" items={sections.customerInterests} />
          <RankedList title="Popular Occasions" items={sections.popularOccasions} />
          <RankedList title="Popular Relationship Sections" items={sections.popularRelationshipSections} />
          <RankedList title="Most Active Cities" items={sections.mostActiveCities} />
          <RankedList title="Recently Viewed Products" items={sections.recentlyViewedProducts} />
        </section>

        {data.aiInsightsReady ? (
          <p className="text-center text-xs text-slate-500">
            Customer AI recommendations can plug into this dashboard layer when enabled.
          </p>
        ) : null}
      </motion.div>
    </AnimatePresence>
  );
}

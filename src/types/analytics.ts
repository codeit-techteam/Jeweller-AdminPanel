export type AnalyticsPreset = "today" | "7d" | "30d" | "custom";
export type DashboardLayer = "platform" | "boutique" | "customer";

export interface DateRangeQuery {
  range?: AnalyticsPreset;
  from?: string;
  to?: string;
  boutiqueId?: string;
}

export interface AnalyticsSeriesPoint {
  date: string;
  value: number;
}

export interface RankedItem {
  id: string;
  label: string;
  count: number;
  meta?: Record<string, unknown>;
}

export interface PlatformAnalytics {
  range: { from: string; to: string; preset: string };
  cards: {
    totalUsers: number;
    totalBoutiques: number;
    totalProducts: number;
    totalCollections: number;
    totalOrders: number;
    totalRevenue: number;
    totalAppointments: number;
    activeUsersToday: number;
  };
  realtime: {
    onlineUsers: number;
    activeBoutiques: number;
    pendingApprovals: number;
  };
  charts: {
    revenueGrowth: AnalyticsSeriesPoint[];
    userGrowth: AnalyticsSeriesPoint[];
    boutiqueRegistrations: AnalyticsSeriesPoint[];
    productUploadTrends: AnalyticsSeriesPoint[];
    appointmentTrends: AnalyticsSeriesPoint[];
  };
  sections: {
    topPerformingBoutiques: Array<{
      id: string;
      name: string;
      appointments: number;
      revenue: number;
    }>;
    mostViewedProducts: RankedItem[];
    mostSavedProducts: RankedItem[];
    mostSearchedCategories: RankedItem[];
    recentActivities: Array<{
      id: string;
      action: string;
      boutiqueId?: string | null;
      metadata?: Record<string, unknown>;
      createdAt: string;
    }>;
    latestRegisteredBoutiques: Array<Record<string, unknown>>;
    platformHealth: Record<string, unknown>;
  };
  aiInsightsReady: boolean;
}

export interface BoutiqueAnalytics {
  range: { from: string; to: string; preset: string };
  boutiqueId: string;
  cards: {
    totalProducts: number;
    totalCollectionViews: number;
    totalWishlistSaves: number;
    appointmentBookings: number;
    revenueGenerated: number;
    conversionRate: number;
    profileVisits: number;
    callClicks: number;
    whatsappClicks: number;
  };
  charts: {
    productViewTrends: AnalyticsSeriesPoint[];
    appointmentTrends: AnalyticsSeriesPoint[];
    revenueAnalytics: AnalyticsSeriesPoint[];
    customerEngagement: AnalyticsSeriesPoint[];
  };
  sections: {
    topPerformingProducts: RankedItem[];
    lowPerformingProducts: RankedItem[];
    recentlyAddedProducts: Array<Record<string, unknown>>;
    mostBookedCollections: RankedItem[];
    trafficSources: RankedItem[];
  };
  aiInsightsReady: boolean;
}

export interface CustomerAnalytics {
  range: { from: string; to: string; preset: string };
  cards: {
    totalCustomers: number;
    returningUsers: number;
    newUsers: number;
    wishlistActivity: number;
    searchTrends: number;
    recentlyViewedCount: number;
    avgSessionDuration: number;
  };
  charts: {
    userActivityTimeline: AnalyticsSeriesPoint[];
    searchAnalytics: AnalyticsSeriesPoint[];
    wishlistGrowth: AnalyticsSeriesPoint[];
    categoryInterestTrends: AnalyticsSeriesPoint[];
  };
  sections: {
    topSearchKeywords: RankedItem[];
    mostViewedCategories: RankedItem[];
    mostPurchasedStyles: RankedItem[];
    customerInterests: RankedItem[];
    popularOccasions: RankedItem[];
    popularRelationshipSections: RankedItem[];
    mostActiveCities: RankedItem[];
    recentlyViewedProducts: RankedItem[];
  };
  aiInsightsReady: boolean;
}

export interface BoutiqueAnalyticsOption {
  id: string;
  name: string;
  location?: string | null;
  status?: string;
  verified?: boolean;
}

/**
 * NONPROFIT ANALYTICS TYPES
 * ─────────────────────────
 * Returned by GET /nonprofits/me/analytics?range=...
 */

export type AnalyticsRange = '7d' | '30d' | '90d' | 'year' | 'all';

export interface AnalyticsKPI {
    total_raised: number;
    raised_trend_pct: number;
    tickets_sold: number;
    tickets_trend_pct: number;
    new_followers: number;
    followers_trend_pct: number;
    avg_per_buyer: number;
    avg_trend_pct: number;
}

export interface RevenuePoint {
    label: string;   // "W1", "Jan", etc.
    amount: number;
}

export interface TopRaffle {
    id: string;
    title: string;
    tickets_sold: number;
    max_tickets: number | null;
    raised: number;
}

export interface BuyerBreakdown {
    repeat_pct: number;
    first_time_pct: number;
    from_followers_pct: number;
}

export interface ConversionStats {
    views: number;
    buyers: number;
    rate_pct: number;
}

export type InsightType = 'pricing' | 'timing' | 'prize' | 'growth' | 'engagement';

export interface AnalyticsInsight {
    type: InsightType;
    message: string;
}

export interface AnalyticsResponse {
    range: AnalyticsRange;
    kpis: AnalyticsKPI;
    revenue_series: RevenuePoint[];
    top_raffles: TopRaffle[];
    buyer_breakdown: BuyerBreakdown;
    conversion: ConversionStats;
    insights: AnalyticsInsight[];
}

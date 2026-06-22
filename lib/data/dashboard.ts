import { apiFetch } from './client';
import { RaffleListItem } from './raffles';

// ─── Dashboard ───────────────────────────────────────────────────────────────

export interface ActivityEvent {
    id: number;
    actor_user_id: { UUID: string; Valid: boolean };
    nonprofit_id: { UUID: string; Valid: boolean };
    raffle_item_id: { UUID: string; Valid: boolean };
    event_type: string;
    metadata: Record<string, unknown>;
    created_at: string;
}

export interface UnclaimedPrize {
    id: string;
    rank: number;
    ticket_number: number;
    user_id: string;
    prize_title: string;
    prize_value_cents: { Int32: number; Valid: boolean };
    prize_claimed: boolean;
    raffle_title: string;
    raffle_item_id: string;
}

export interface DashboardResponse {
    this_month: {
        raised: string; // NUMERIC → string
        tickets_sold: number;
        tickets_today: number;
        tickets_last_hour: number;
    };
    all_time: {
        total_raised_cents: number;
        raffles_run: number;
        follower_count: number;
        total_tickets_sold: number;
    };
    active_raffles: RaffleListItem[];
    recent_activity: ActivityEvent[];
    unclaimed_prizes: UnclaimedPrize[];
}

export function getDashboard() {
    return apiFetch<DashboardResponse>('/nonprofits/me/dashboard');
}

// ─── Analytics ───────────────────────────────────────────────────────────────

export type AnalyticsRange = '7d' | '30d' | '90d' | 'year' | 'all';

export interface RevenuePoint {
    day?: string; // GetRevenueByDay
    month?: string; // GetRevenueByMonth
    amount: string;
}

export interface TopRaffle {
    id: string;
    title: string;
    tickets_sold: number;
    max_tickets: { Int32: number; Valid: boolean };
    raised: string;
}

export interface BuyerBreakdown {
    repeat_buyers: number;
    first_time_buyers: number;
    follower_buyers: number;
    total_buyers: number;
}

export interface ConversionStats {
    views: number;
    buyers: number;
}

export interface AnalyticsResponse {
    range: AnalyticsRange;
    kpis: {
        total_raised: string;
        raised_trend_pct: number;
        tickets_sold: number;
        tickets_trend_pct: number;
        unique_buyers: number;
        new_followers: number;
        followers_trend_pct: number;
    };
    revenue_series: RevenuePoint[];
    top_raffles: TopRaffle[];
    buyer_breakdown: BuyerBreakdown;
    conversion: ConversionStats;
}

export function getAnalytics(range: AnalyticsRange = '30d') {
    return apiFetch<AnalyticsResponse>('/nonprofits/me/analytics', { query: { range } });
}

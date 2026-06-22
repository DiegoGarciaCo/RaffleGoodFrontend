/**
 * NONPROFIT DASHBOARD TYPES
 * ─────────────────────────
 * Returned by GET /nonprofits/me/dashboard
 * One endpoint powers the entire dashboard screen.
 */

export type AlertType =
    | 'raffle_ending_soon'    // raffle closes in < 24h
    | 'low_ticket_sales'      // raffle is < 30% sold with < 48h left
    | 'draw_today'            // a draw fires today
    | 'unclaimed_prize'       // winner hasn't responded in 48h
    | 'raffle_complete';      // a raffle just finished

export interface DashboardAlert {
    id: string;
    type: AlertType;
    message: string;
    raffle_id: string | null;   // tap navigates to this raffle
    created_at: string;
}

export type ActivityType =
    | 'ticket_purchase'
    | 'new_follower'
    | 'milestone'             // e.g. "passed 90% of ticket sales"
    | 'draw_complete'
    | 'unclaimed_prize'
    | 'new_raffle';

export interface ActivityItem {
    id: string;
    type: ActivityType;
    message: string;
    raffle_id: string | null;
    created_at: string;         // ISO string
}

export type ActiveRaffleStatus = 'active' | 'drawing' | 'ending_soon';

export interface DashboardRaffle {
    id: string;
    title: string;
    status: ActiveRaffleStatus;
    tickets_sold: number;
    max_tickets: number | null;
    draw_at: string | null;     // ISO string
    raised: number;             // dollars
}

export interface DashboardAllTime {
    total_raised: number;
    raffles_run: number;
    follower_count: number;
    total_tickets_sold: number;
}

export interface DashboardThisMonth {
    raised: number;
    raised_trend_pct: number;   // e.g. 18 = +18% vs last month
    tickets_today: number;
    tickets_last_hour: number;
}

export interface DashboardResponse {
    org_name: string;
    org_id: string;
    this_month: DashboardThisMonth;
    alerts: DashboardAlert[];
    active_raffles: DashboardRaffle[];
    all_time: DashboardAllTime;
    recent_activity: ActivityItem[];
}

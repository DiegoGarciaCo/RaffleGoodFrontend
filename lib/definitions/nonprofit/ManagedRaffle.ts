/**
 * NONPROFIT RAFFLE MANAGEMENT TYPES
 * ───────────────────────────────────
 * Returned by GET /nonprofits/me/raffles
 */

export type ManagedRaffleStatus =
    | 'active'
    | 'draft'
    | 'drawing'
    | 'ending_soon'   // active but draw_at < 24h away
    | 'completed'
    | 'cancelled';

export interface ManagedRaffle {
    id: string;
    title: string;
    status: ManagedRaffleStatus;
    ticket_price: number;
    tickets_sold: number;
    max_tickets: number | null;
    draw_at: string | null;         // ISO string
    raised: number;
    winner_count: number;           // 0 until completed
    prize_claimed: boolean;         // for completed with winners
    // Draft-specific
    is_complete_draft: boolean;     // all required fields filled
    missing_fields: string[];       // e.g. ["draw_at", "prize"]
    created_at: string;
}

export type RaffleFilterTab = 'all' | 'active' | 'drafts' | 'drawing' | 'completed';

export interface RafflesListResponse {
    raffles: ManagedRaffle[];
    counts: {
        active: number;
        drafts: number;
        drawing: number;
        completed: number;
        total: number;
    };
    has_more: boolean;
    page: number;
}

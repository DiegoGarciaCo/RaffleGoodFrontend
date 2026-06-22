import { NullTime } from "../nullValues";

export type PurchaseStatus = 'completed' | 'refunded' | 'pending';
export type RaffleStatus = 'active' | 'drawing' | 'completed' | 'cancelled' | 'draft';

export interface UserTicketStats {
    total_tickets_purchased: number;
    total_spent: number;   // float — format as currency on frontend
    total_raffles_entered: number;
    total_wins: number;
    active_count: number;
}

export interface UserTicket {
    purchase_id: string;
    quantity: number;
    total_paid: number;
    purchased_at: string;           // ISO string

    raffle_id: string;
    raffle_title: string;
    raffle_status: RaffleStatus;
    org_name: string;
    org_id: string;
    image_urls: string[];
    ticket_price: number;
    draw_at: NullTime;
    drawn_at: NullTime;

    is_winner: boolean;
    prize_claimed: boolean;
    prize_claimed_at: NullTime;
    ticket_numbers: number[];

    // UI helpers — set by frontend from placeholder data when image_urls is empty
    placeholder_color?: string;
    placeholder_emoji?: string;
}

export interface UserTicketsResponse {
    active: UserTicket[];
    won: UserTicket[];
    past: UserTicket[];
    stats: UserTicketStats;
}

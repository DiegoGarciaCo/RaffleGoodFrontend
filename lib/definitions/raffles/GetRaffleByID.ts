import { NullInt, NullString, NullTime, NullUUID } from '../nullValues';

export interface Nonprofit {
    id: string;
    name: string;
    description: NullString;
    image: NullString;
    address: NullString;
    phone: NullString;
    ein: NullString;
    has_to_pay: boolean;
    website: NullString;
    created_at: string;
    updated_at: string;
}

export interface GetRaffleByID {
    id: string;
    category_id: string;
    category_path: string;
    title: string;
    description: NullString;
    status: 'draft' | 'active' | 'drawing' | 'completed' | 'cancelled';
    ticket_strategy: 'fixed' | 'tiered' | 'free' | 'donation';
    pulling_strategy: 'random' | 'earliest' | 'weighted';
    ticket_price: NullString;
    free_tickets: number;
    free_ticket_start_range: NullInt;
    free_ticket_end_range: NullInt;
    max_tickets: NullInt;
    tickets_sold: number;
    attributes: Record<string, unknown> | null;
    image_urls: string[];
    draw_at: NullTime;
    drawn_at: NullTime;
    winner_user_id: NullUUID;
    created_by: NullUUID;
    created_at: string;
    updated_at: string;
    // Nested — populated by the API join
    nonprofit: Nonprofit | null;
}

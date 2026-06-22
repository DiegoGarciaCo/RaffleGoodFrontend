import { NullInt, NullString, NullTime, NullUUID } from "../nullValues";

export interface GetAllRaffles {
    id: string;
    category_id: string;
    category_path: string;
    title: string;
    description: NullString;
    status: string; // consider enum
    ticket_strategy: string;
    pulling_strategy: string;
    ticket_price: NullString;
    free_tickets: number;
    free_ticket_start_range: NullInt;
    free_ticket_end_range: NullInt;
    max_tickets: NullInt;
    tickets_sold: number;
    attributes: any; // refine if you know the shape
    image_urls: string[];
    draw_at: NullTime;
    drawn_at: NullTime;
    winner_user_id: NullUUID;
    created_by: NullUUID;
    created_at: string;
    updated_at: string;
}

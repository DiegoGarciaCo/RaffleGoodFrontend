export interface CreateRaffle {
    category_id: string;
    category_path: string;
    title: string;
    description: string;
    status: string; // consider enum
    ticket_strategy: string;
    pulling_strategy: string;
    ticket_price: string;
    free_tickets: number;
    free_ticket_start_range?: number; // omitempty → optional
    free_ticket_end_range?: number;
    max_tickets?: number;
    attributes: any; // refine if you know the shape
    image_urls: string[];
    draw_at: string; // ISO string
    created_by: string;
}

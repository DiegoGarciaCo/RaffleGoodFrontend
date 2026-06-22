import { NullString } from '../nullValues';

export interface SocialLink {
    platform: 'instagram' | 'twitter' | 'facebook' | 'linkedin' | 'youtube';
    url: string;
}

export interface RaffleListItem {
    id: string;
    title: string;
    status: 'active' | 'completed' | 'draft' | 'cancelled';
    ticket_price: NullString;
    tickets_sold: number;
    max_tickets: NullString;
    raised: number;
    draw_at: NullString;
    image_urls: string[];
    placeholder_color?: string;
    placeholder_emoji?: string;
}

export interface NonprofitReview {
    id: string;
    user_id: string;
    raffle_id: string;
    rating: number;           // 1–5
    comment: NullString;
    created_at: string;
    user_initials: string;
    raffle_title: string;
}

// Lightweight — used in search results list
export interface NonprofitListItem {
    id: string;
    name: string;
    description: NullString;
    image: NullString;
    ein: NullString;
    categories: string[];
    is_verified: boolean;
    is_following: boolean;
    active_raffles: number;
    total_raised: number;
    follower_count: number;
}

// Full — used on the profile screen
export interface NonprofitDetail {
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

    // Discovery & trust
    is_verified: boolean;
    categories: string[];
    is_following: boolean;
    social_links: SocialLink[];

    // Analytics
    active_raffles: number;
    past_raffles: number;
    total_raised: number;
    total_tickets: number;
    avg_raise_per_raffle: number;
    follower_count: number;

    // Reviews
    review_count: number;
    average_rating: number;
    reviews: NonprofitReview[];

    // Related content
    active_raffles_list: RaffleListItem[];
    past_raffles_list: RaffleListItem[];
}

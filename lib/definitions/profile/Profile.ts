export interface UserProfile {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
    phone: string | null;
    avatar_url: string | null;
    member_since: string;       // ISO date string
    role: 'participant' | 'nonprofit';
}

export interface PaymentMethod {
    id: string;
    brand: string;              // "visa" | "mastercard" | "amex" | "discover"
    last4: string;
    exp_month: number;
    exp_year: number;
    is_default: boolean;
}

export interface ShippingAddress {
    id: string;
    line1: string;
    line2: string | null;
    city: string;
    state: string;
    zip: string;
    country: string;
    is_default: boolean;
}

export interface NotificationPreferences {
    draw_results: boolean;
    draw_reminders: boolean;
    new_raffles_from_following: boolean;
    promotions: boolean;
}

export interface ProfileResponse {
    user: UserProfile;
    payment_methods: PaymentMethod[];
    shipping_addresses: ShippingAddress[];
    notification_prefs: NotificationPreferences;
    stats: {
        total_tickets_purchased: number;
        total_raffles_entered: number;
        total_spent: number;
        total_wins: number;
    };
}

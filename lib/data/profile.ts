import { apiFetch } from './client';
import { NullString, NullInt32, NullTime } from './types';
import { RaffleListItem } from './raffles';
import { Nonprofit } from './nonprofits';
import { MyTicketStats } from './tickets';

// ─── Profile bundle ──────────────────────────────────────────────────────────

export interface PaymentMethod {
    id: string;
    user_id: string;
    processor: string;
    processor_pm_id: NullString;
    brand: NullString;
    last4: NullString;
    exp_month: NullInt32;
    exp_year: NullInt32;
    is_default: boolean;
    created_at: string;
}

export interface ShippingAddress {
    id: string;
    user_id: string;
    line1: string;
    line2: NullString;
    city: string;
    state: string;
    zip: string;
    country: string;
    is_default: boolean;
    created_at: string;
}

export interface NotificationPreferences {
    user_id?: { UUID: string; Valid: boolean };
    nonprofit_id?: { UUID: string; Valid: boolean };
    prefs: Record<string, boolean>;
    updated_at: NullTime;
}

export interface ProfileResponse {
    user: { id: string; name: string; email: string };
    payment_methods: PaymentMethod[];
    shipping_addresses: ShippingAddress[];
    notification_preferences: NotificationPreferences;
    stats: MyTicketStats;
}

export function getProfile() {
    return apiFetch<ProfileResponse>('/users/me/profile');
}

export function updateUserNotificationPrefs(prefs: Record<string, boolean>) {
    return apiFetch<unknown>('/users/me/notification-preferences', { method: 'PATCH', body: prefs });
}

// ─── Engagement: saved + following ───────────────────────────────────────────

export interface SavedRaffle extends RaffleListItem {
    saved_at: string;
}

export function listSavedRaffles() {
    return apiFetch<SavedRaffle[]>('/users/me/saved-raffles');
}

export function saveRaffle(raffleId: string) {
    return apiFetch<void>(`/raffles/${raffleId}/save`, { method: 'POST' });
}

export function unsaveRaffle(raffleId: string) {
    return apiFetch<void>(`/raffles/${raffleId}/save`, { method: 'DELETE' });
}

export interface FollowedOrg extends Nonprofit {
    followed_at: string;
}

export function listFollowing() {
    return apiFetch<FollowedOrg[]>('/users/me/following');
}

// ─── Behavioral events (fire-and-forget) ─────────────────────────────────────

export function recordView(raffleId: string, source?: string, referrer?: string) {
    return apiFetch<void>('/events/view', {
        method: 'POST',
        body: { raffle_id: raffleId, source, referrer },
    });
}

export function recordSearch(query: string, resultCount: number, clickedRaffleId?: string) {
    return apiFetch<void>('/events/search', {
        method: 'POST',
        body: { query, result_count: resultCount, clicked_raffle_id: clickedRaffleId },
    });
}

export interface Share {
    id: string;
    user_id: { UUID: string; Valid: boolean };
    raffle_item_id: { UUID: string; Valid: boolean };
    nonprofit_id: { UUID: string; Valid: boolean };
    channel: NullString;
    share_token: NullString;
    created_at: string;
}

export function recordShare(raffleId: string, channel: string, shareToken: string) {
    return apiFetch<Share>('/events/share', {
        method: 'POST',
        body: { raffle_id: raffleId, channel, share_token: shareToken },
    });
}

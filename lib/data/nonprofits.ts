import { apiFetch } from './client';
import { Pagination, NullString } from './types';

export interface Nonprofit {
    id: string;
    name: string;
    slug: NullString;
    description: NullString;
    image: NullString;
    address: NullString;
    phone: NullString;
    ein: NullString;
    website: NullString;
    categories: string[];
    follower_count: number;
    total_raised_cents: number;
    raffles_run: number;
    created_at: string;
}

export interface SocialLink {
    id: string;
    nonprofit_id: string;
    platform: string;
    url: string;
}

export interface ReviewSummary {
    review_count: number;
    average_rating: string; // NUMERIC → string
}

export interface NonprofitProfileResponse {
    profile: Nonprofit;
    social_links: SocialLink[];
    review_summary: ReviewSummary;
    is_following: boolean;
}

export interface Review {
    id: string;
    nonprofit_id: string;
    user_id: string;
    rating: number;
    body: NullString;
    created_at: string;
    user_name: string;
    user_image: NullString;
}

export function getNonprofit(idOrSlug: string) {
    return apiFetch<NonprofitProfileResponse>(`/nonprofits/${encodeURIComponent(idOrSlug)}`, {
        auth: false,
    });
}

export function listNonprofitReviews(id: string, params: Pagination = {}) {
    return apiFetch<Review[]>(`/nonprofits/${id}/reviews`, {
        auth: false,
        query: { limit: params.limit, offset: params.offset },
    });
}

export function followNonprofit(id: string) {
    return apiFetch<void>(`/nonprofits/${id}/follow`, { method: 'POST' });
}

export function unfollowNonprofit(id: string) {
    return apiFetch<void>(`/nonprofits/${id}/follow`, { method: 'DELETE' });
}

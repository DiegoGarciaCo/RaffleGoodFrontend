import { apiFetch } from './client';
import {
  Pagination,
  RaffleStatus,
  TicketStrategy,
  TicketAssignmentStrategy,
  DrawStrategy,
  NullString,
  NullInt32,
  NullTime,
  NullUUID,
} from './types';

// ─── Row shapes ────────────────────────────────────────────────────────────────

/** A row from v_active_raffles (browse/feed). */
export interface RaffleListItem {
  id: string;
  title: string;
  slug: NullString;
  description: NullString;
  status: RaffleStatus;
  ticket_strategy: TicketStrategy;
  draw_strategy: DrawStrategy;
  nonprofit_name: NullString;
  ticket_price: NullString; // NUMERIC → string
  max_tickets: NullInt32;
  tickets_sold: number;
  draw_at: NullTime;
  attributes: Record<string, unknown>;
  image_urls: string[];
  category_path: NullString;
  nonprofit_id: NullUUID;
  category_id: string;
  category_name: string;
  category_slug: string;
  category_icon: NullString;
  category_depth: number;
}

/** Full raffle row joined with category + nonprofit (GetRaffleByID/BySlug). */
export interface RaffleDetail {
  id: string;
  category_id: string;
  category_path: string;
  title: string;
  slug: NullString;
  description: NullString;
  status: RaffleStatus;
  ticket_strategy: TicketStrategy;
  ticket_assignment_strategy: TicketAssignmentStrategy;
  draw_strategy: DrawStrategy;
  ticket_price: NullString;
  free_tickets: number;
  free_ticket_start_range: NullInt32;
  free_ticket_end_range: NullInt32;
  max_tickets: NullInt32;
  tickets_sold: number;
  attributes: Record<string, unknown>;
  image_urls: string[];
  draw_at: NullTime;
  drawn_at: NullTime;
  created_by: NullUUID;
  created_at: string;
  updated_at: string;
  category_name: string;
  category_slug: string;
  category_icon: NullString;
  nonprofit_name: NullString;
  nonprofit_slug: NullString;
  nonprofit_image: NullString;
}

export interface PrizeTier {
  id: string;
  raffle_item_id: string;
  rank: number;
  title: string;
  description: NullString;
  value_cents: NullInt32;
  image_url: NullString;
}

export interface RaffleDetailResponse {
  raffle: RaffleDetail;
  prize_tiers: PrizeTier[];
  is_saved: boolean;
}

// ─── Browse / read ──────────────────────────────────────────────────────────────

export function listRaffles(
  params: Pagination & { category?: string; sort?: string } = {},
) {
  return apiFetch<RaffleListItem[]>('/raffles', {
    auth: false,
    query: { limit: params.limit, offset: params.offset, category: params.category, sort: params.sort },
  });
}

export function listFeaturedRaffles(limit = 5) {
  return apiFetch<RaffleListItem[]>('/raffles/featured', { auth: false, query: { limit } });
}

export function listEndingSoonRaffles(limit = 10) {
  return apiFetch<RaffleListItem[]>('/raffles/ending-soon', { auth: false, query: { limit } });
}

export function searchRaffles(q: string, params: Pagination = {}) {
  return apiFetch<RaffleListItem[]>('/raffles/search', {
    auth: false,
    query: { q, limit: params.limit, offset: params.offset },
  });
}

/**
 * Public list of a single nonprofit's raffles, for the org profile screen.
 * status: 'active' (default view), 'past' (completed/drawn), or 'all'.
 * Backed by GET /nonprofits/{id}/raffles (optional auth → personalizes nothing yet,
 * but kept optional so a future "saved" flag can be added without a breaking change).
 */
export function listNonprofitRaffles(
  id: string,
  params: Pagination & { status?: 'active' | 'past' | 'all' } = {},
) {
  return apiFetch<RaffleListItem[]>(`/nonprofits/${encodeURIComponent(id)}/raffles`, {
    auth: false,
    query: { status: params.status, limit: params.limit, offset: params.offset },
  });
}

export function getRaffle(idOrSlug: string) {
  // Default auth: sends the token when logged in (for is_saved), nothing for guests.
  return apiFetch<RaffleDetailResponse>(`/raffles/${encodeURIComponent(idOrSlug)}`);
}

// ─── Manage (nonprofit) ──────────────────────────────────────────────────────────

export interface CreateRafflePayload {
  category_id: string;
  title: string;
  description: string;
  status: 'draft' | 'active';
  ticket_strategy: TicketStrategy;
  ticket_assignment_strategy: TicketAssignmentStrategy;
  draw_strategy: DrawStrategy;
  ticket_price: string; // "0.00"
  free_tickets: number;
  free_ticket_start_range: number;
  free_ticket_end_range: number;
  max_tickets: number;
  attributes: Record<string, unknown>;
  image_urls: string[];
  prize_tiers: { rank: number; title: string; description: string; value_cents: number }[];
  winner_count: number;
}

export function createRaffle(payload: CreateRafflePayload) {
  return apiFetch<RaffleDetail>('/raffles', { method: 'POST', body: payload });
}

export function publishRaffle(id: string) {
  return apiFetch<RaffleDetail>(`/raffles/${id}/publish`, { method: 'POST' });
}

export function deleteRaffle(id: string) {
  return apiFetch<void>(`/raffles/${id}`, { method: 'DELETE' });
}

export function listMyRaffles(params: Pagination & { status?: RaffleStatus | 'all' } = {}) {
  return apiFetch<RaffleDetail[]>('/nonprofits/me/raffles', {
    query: { status: params.status, limit: params.limit, offset: params.offset },
  });
}

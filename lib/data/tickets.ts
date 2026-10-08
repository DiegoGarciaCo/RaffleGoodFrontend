import { apiFetch } from './client';
import { NullString, NullInt32, NullTime } from './types';

// ─── Checkout ────────────────────────────────────────────────────────────────

export interface CheckoutRequest {
  // For pay_what_you_pull / user_picks: the chosen numbers.
  ticket_numbers?: number[];
  // For fixed/bundle/donation with random assignment.
  quantity?: number;
  // Optional add-on donation, in cents.
  donation_cents?: number;
  payment_method_id?: string;
}

export interface Ticket {
  id: string;
  raffle_item_id: string;
  user_id: string;
  order_id: { UUID: string; Valid: boolean };
  ticket_number: number;
  price_paid: string; // NUMERIC → string
  purchased_at: string;
}

export interface Order {
  id: string;
  user_id: string;
  raffle_item_id: string;
  ticket_count: number;
  subtotal_cents: number;
  donation_cents: number;
  total_cents: number;
  processor: string;
  processor_payment_id: NullString;
  status: string;
  receipt_number: NullString;
  created_at: string;
}

export interface CheckoutInitResponse {
  // Paid flow: present an intent with this secret via PaymentSheet.
  client_secret?: string;
  order_id: string;
  publishable_key?: string;

  // Free flow (total was $0): tickets were created immediately, no payment.
  free?: boolean;
  order?: Order;
  tickets?: Ticket[];
}

// POST /raffles/{id}/checkout
//   - paid raffle  → { client_secret, order_id, publishable_key }
//   - free raffle  → { free: true, order, tickets }
export function checkout(raffleId: string, req: CheckoutRequest) {
  return apiFetch<CheckoutInitResponse>(`/raffles/${raffleId}/checkout`, {
    method: 'POST',
    body: req,
  });
}

// ─── My tickets ──────────────────────────────────────────────────────────────

/** One row per raffle the user has tickets in (ListUserTicketsGrouped). */
export interface MyTicketGroup {
  raffle_item_id: string;
  title: string;
  status: string;
  draw_at: NullTime;
  image_urls: string[];
  nonprofit_name: NullString;
  ticket_numbers: number[];
  ticket_count: number;
  total_spent: string;
}

export function listMyTickets() {
  return apiFetch<MyTicketGroup[]>('/users/me/tickets');
}

export interface MyTicketStats {
  total_tickets_purchased: number;
  total_raffles_entered: number;
  total_spent: string;
  total_wins: number;
}

export function getMyTicketStats() {
  return apiFetch<MyTicketStats>('/users/me/tickets/stats');
}

// ─── Wins + claim ──────────────────────────────────────────────────────────────

export interface MyWin {
  id: string;
  draw_result_id: string;
  pull_index: number;
  rank: number;
  ticket_id: string;
  ticket_number: number;
  user_id: string;
  prize_title: string;
  prize_description: NullString;
  prize_value_cents: NullInt32;
  prize_claimed: boolean;
  claimed_at: NullTime;
  revealed_at_ms: number;
  raffle_item_id: string;
  raffle_title: string;
  image_urls: string[];
  nonprofit_name: NullString;
}

export function listMyWins() {
  return apiFetch<MyWin[]>('/users/me/wins');
}

export function claimPrize(winnerId: string) {
  return apiFetch<MyWin>(`/tickets/winners/${winnerId}/claim`, { method: 'POST' });
}

// ─── Receipt ─────────────────────────────────────────────────────────────────

export interface Receipt extends Order {
  raffle_title: string;
  nonprofit_name: NullString;
  nonprofit_ein: NullString;
}

export function getReceipt(receiptNumber: string) {
  return apiFetch<Receipt>(`/orders/${encodeURIComponent(receiptNumber)}/receipt`);
}

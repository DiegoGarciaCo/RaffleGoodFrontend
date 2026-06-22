/**
 * CREATE RAFFLE TYPES
 * ───────────────────
 * Mirrors the Go CreateRaffle struct, plus the wizard's form-state shape.
 *
 * The wizard collects everything in `RaffleFormState`, then serializes it
 * into the `CreateRafflePayload` that gets POSTed to the backend.
 */

// ─── Enums (mirror Go database enums) ──────────────────────────────────────────

export type RaffleItemStatus = 'draft' | 'active' | 'closed' | 'drawing' | 'completed' | 'cancelled';

export type TicketStrategy =
    | 'fixed'             // every ticket the same price
    | 'bundle'            // discounted multi-ticket packs
    | 'donation'          // pay-what-you-want, suggested amount
    | 'free'             // all tickets free
    | 'pay_what_you_pull'; // ticket NUMBER is its price (#1 = $1, #65 = $65)
// NOTE: 'pay_what_you_pull' is NEW — add to the Go TicketStrategy enum.

export type PullingStrategy = 'single' | 'ranked' | 'multiple_equal' | 'countdown';

// ─── The payload sent to the API ───────────────────────────────────────────────

export interface CreateRafflePayload {
    category_id: string;          // uuid
    category_path: string;          // e.g. "electronics/gaming"
    title: string;
    slug: string;          // NEW — shareable URL slug
    description: string;
    status: RaffleItemStatus;
    ticket_strategy: TicketStrategy;
    pulling_strategy: PullingStrategy;
    ticket_price: string;          // money as string, e.g. "5.00"
    free_tickets: number;
    free_ticket_start_range: number;          // omitempty in Go
    free_ticket_end_range: number;          // omitempty in Go
    max_tickets: number;          // omitempty in Go
    attributes: Record<string, unknown>;  // prize details + draw config → json.RawMessage
    image_urls: string[];
    draw_at: string | null;   // NULL at creation — set when sold out
    // created_by comes from the auth session, not the form
}

// ─── Prize category & dynamic attributes ───────────────────────────────────────

export type AttributeFieldType = 'text' | 'number' | 'select';

export interface AttributeField {
    key: string;            // serialized key, e.g. "make"
    label: string;            // display label, e.g. "Make"
    type: AttributeFieldType;
    options?: string[];          // for select fields
    placeholder?: string;
    required?: boolean;
}

export interface PrizeCategory {
    id: string;            // uuid (mock for now)
    label: string;            // "Vehicles"
    path: string;            // "vehicles"
    icon: string;            // Ionicons name
    fields: AttributeField[];  // dynamic attribute fields for this category
}

// ─── Draw config (reused from the draw system) ────────────────────────────────

export interface PrizeTierInput {
    rank: number;
    title: string;
}

export interface DrawConfigInput {
    draw_type: PullingStrategy;
    winner_count: number;
    prize_tiers: PrizeTierInput[];
}

// ─── Wizard form state ─────────────────────────────────────────────────────────

export interface RaffleFormState {
    // Step 1 — Prize & category
    title: string;
    description: string;
    category_id: string;
    category_path: string;
    attributes: Record<string, string>;   // dynamic by category
    image_urls: string[];

    // Step 2 — Tickets & pricing
    ticket_strategy: TicketStrategy;
    ticket_price: string;
    max_tickets: string;                  // string in form, parsed on submit
    free_tickets: number;
    free_ticket_start_range: number;
    free_ticket_end_range: number;

    // Step 3 — The draw
    draw: DrawConfigInput;
}

// ─── Initial empty state ───────────────────────────────────────────────────────

export const emptyRaffleForm: RaffleFormState = {
    title: '',
    description: '',
    category_id: '',
    category_path: '',
    attributes: {},
    image_urls: [],

    ticket_strategy: 'fixed',
    ticket_price: '',
    max_tickets: '',
    free_tickets: 0,
    free_ticket_start_range: 0,
    free_ticket_end_range: 0,

    draw: {
        draw_type: 'single',
        winner_count: 1,
        prize_tiers: [{ rank: 1, title: '' }],
    },
};

/**
 * CREATE RAFFLE TYPES
 * ───────────────────
 * The wizard collects everything in `RaffleFormState`, then serializes it into
 * the `CreateRafflePayload` that POSTs to the backend.
 *
 * CreateRafflePayload mirrors the real API contract (see lib/data createRaffle
 * and the raffle_items / prize_tiers schema): draw config is top-level
 * (draw_strategy + prize_tiers + winner_count), category_path is trigger-synced,
 * and slug / draw_at are backend-derived — so none of those are sent.
 */

// ─── Enums (mirror Go database enums) ──────────────────────────────────────────

export type RaffleItemStatus = 'draft' | 'active' | 'closed' | 'drawing' | 'completed' | 'cancelled';

export type TicketStrategy =
  | 'fixed'              // every ticket the same price
  | 'bundle'             // discounted multi-ticket packs
  | 'donation'           // pay-what-you-want, suggested amount
  | 'free'               // all tickets free
  | 'pay_what_you_pull'; // ticket NUMBER is its price (#1 = $1, #65 = $65)

export type TicketAssignmentStrategy = 'random' | 'user_picks';

export type PullingStrategy = 'single' | 'ranked' | 'multiple_equal' | 'countdown';

// ─── The payload sent to the API ───────────────────────────────────────────────

export interface CreateRafflePrizeTier {
  rank: number;
  title: string;
  description: string;     // optional per-tier blurb ('' when unused)
  value_cents: number;     // 0 when not specified
}

export interface CreateRafflePayload {
  category_id: string;                 // uuid; category_path is derived by trigger
  title: string;
  description: string;
  status: RaffleItemStatus;            // 'draft' | 'active' at create time
  ticket_strategy: TicketStrategy;
  ticket_assignment_strategy: TicketAssignmentStrategy;
  draw_strategy: PullingStrategy;      // schema enum: single | ranked | multiple_equal | countdown
  ticket_price: string;                // money as string, e.g. "5.00"
  free_tickets: number;
  free_ticket_start_range: number;
  free_ticket_end_range: number;
  max_tickets: number;
  attributes: Record<string, unknown>; // category prize details, flat per categories.attribute_schema
  image_urls: string[];
  prize_tiers: CreateRafflePrizeTier[];
  winner_count: number;
  // NOT sent: slug + draw_at (backend-derived), category_path (trigger-synced),
  // created_by (from the auth session).
}

// ─── Prize category & dynamic attributes ───────────────────────────────────────

export type AttributeFieldType = 'text' | 'number' | 'select';

export interface AttributeField {
  key: string;            // serialized key, e.g. "make"
  label: string;          // display label, e.g. "Make"
  type: AttributeFieldType;
  options?: string[];     // for select fields
  placeholder?: string;
  required?: boolean;
}

export interface PrizeCategory {
  id: string;             // uuid
  label: string;          // "Vehicles"
  path: string;           // "vehicles"
  icon: string;           // Ionicons name
  fields: AttributeField[];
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
  max_tickets: string;                   // string in form, parsed on submit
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

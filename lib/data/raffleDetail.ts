import { getRaffle } from './raffles';
import { getNonprofit } from './nonprofits';
import type {
  GetRaffleByID,
  Nonprofit as DetailNonprofit,
} from '../definitions/raffles/GetRaffleByID';

/**
 * Bridges the real API responses to the `GetRaffleByID` shape the detail screen
 * and its components (RaffleStatsBar, TicketSelector, NonprofitCard, …) expect.
 *
 * Why an adapter: the frontend definitions were written to a slightly different
 * contract than the Go backend actually returns. This file isolates every
 * mismatch in one place so the components stay untouched:
 *   - nonprofit: backend returns flat name/slug/image on the raffle; we fetch
 *     the full org separately and compose the nested object the card needs.
 *   - NullInt: backend INT columns are {Int32}, the frontend type reads {Int64}
 *     — we copy the value into the Int64 field.
 *   - enums: map backend ticket_strategy / assignment to the frontend unions.
 */

// Backend → frontend ticket_strategy union.
function mapTicketStrategy(s: string): GetRaffleByID['ticket_strategy'] {
  switch (s) {
    case 'bundle':
      return 'tiered';
    case 'pay_what_you_pull':
      return 'donation';
    case 'free':
      return 'free';
    case 'donation':
      return 'donation';
    default:
      return 'fixed';
  }
}

// Backend ticket_assignment_strategy → frontend pulling_strategy (display only).
function mapPulling(assignment: string): GetRaffleByID['pulling_strategy'] {
  return assignment === 'user_picks' ? 'earliest' : 'random';
}

// Backend status → frontend status union ('closed' isn't in the frontend union).
function mapStatus(s: string): GetRaffleByID['status'] {
  if (s === 'closed') return 'completed';
  return (['draft', 'active', 'drawing', 'completed', 'cancelled'].includes(s)
    ? s
    : 'active') as GetRaffleByID['status'];
}

// {Int32,Valid} (backend) → {Int64,Valid} (frontend NullInt).
function int32ToInt64(n: any): { Int64: number; Valid: boolean } {
  if (n && typeof n === 'object') {
    return { Int64: Number(n.Int32 ?? n.Int64 ?? 0), Valid: Boolean(n.Valid) };
  }
  return { Int64: 0, Valid: false };
}

/**
 * Fetches a raffle and returns it in the detail-screen shape. If the raffle has
 * an owning nonprofit, its full profile is fetched and nested.
 */
export async function getRaffleForDetail(idOrSlug: string): Promise<GetRaffleByID> {
  const { raffle, is_saved } = await getRaffle(idOrSlug);
  const r = raffle as any;

  // Full nonprofit (second call) so the card has description/phone/ein/etc.
  let nonprofit: DetailNonprofit | null = null;
  const orgId = r.created_by?.Valid ? r.created_by.UUID : null;
  if (orgId) {
    try {
      const res = await getNonprofit(orgId);
      const p = res.profile as any;
      nonprofit = {
        id: p.id,
        name: p.name,
        description: p.description,
        image: p.image,
        address: p.address,
        phone: p.phone,
        ein: p.ein,
        has_to_pay: Boolean(p.has_to_pay ?? p.hasToPay ?? false),
        website: p.website,
        created_at: p.created_at,
        updated_at: p.updated_at ?? p.created_at,
      };
    } catch {
      nonprofit = null; // card just won't render if the org fetch fails
    }
  }

  return {
    id: r.id,
    category_id: r.category_id,
    category_path: r.category_path ?? '',
    title: r.title,
    description: r.description,
    status: mapStatus(String(r.status)),
    ticket_strategy: mapTicketStrategy(String(r.ticket_strategy)),
    pulling_strategy: mapPulling(String(r.ticket_assignment_strategy)),
    ticket_price: r.ticket_price,
    free_tickets: r.free_tickets ?? 0,
    free_ticket_start_range: int32ToInt64(r.free_ticket_start_range),
    free_ticket_end_range: int32ToInt64(r.free_ticket_end_range),
    max_tickets: int32ToInt64(r.max_tickets),
    tickets_sold: r.tickets_sold ?? 0,
    attributes: r.attributes ?? null,
    image_urls: r.image_urls ?? [],
    draw_at: r.draw_at,
    drawn_at: r.drawn_at,
    winner_user_id: { UUID: '', Valid: false }, // backend tracks winners in draw_winners
    created_by: r.created_by,
    created_at: r.created_at,
    updated_at: r.updated_at,
    nonprofit,
    // carried through for the detail screen's initial heart state
    is_saved: !!is_saved,
  } as GetRaffleByID & { is_saved: boolean };
}

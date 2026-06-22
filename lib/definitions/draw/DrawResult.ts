import { NullString, NullTime, NullUUID } from '../nullValues';
import { DrawType, RevealOrder, PrizeTier } from './DrawConfig';

/**
 * DRAW RESULT
 * ───────────
 * This is what the SERVER produces the moment a draw fires. It is computed
 * ONCE, atomically, and then frozen. Both live viewers and people who
 * replay later read this exact same object — winners never change.
 *
 * The reveal engine animates this. It does NOT compute anything; it just
 * plays back the ordered list the server already decided.
 */

export type DrawStatus =
    | 'scheduled'    // draw hasn't fired yet, countdown to draw_at
    | 'in_progress'  // draw is firing right now, reveal animating live
    | 'completed';   // draw done, results final

/**
 * One winning entry. The order of these in `winners[]` IS the pull order.
 * position 0 = first ticket pulled.
 *
 * IMPORTANT: winner identity (user_id, masked_name) lets the viewing user
 * know if THEY won, and lets everyone see who won, while keeping privacy
 * (mask the name unless it's the viewer themselves).
 */
export interface DrawWinner {
    pull_index: number;           // 0-based order this ticket was pulled
    rank: number;                 // 1 = grand/first prize (after applying reveal_order)
    ticket_number: number;        // the winning ticket
    user_id: NullUUID;            // who holds it
    masked_name: string;          // "J••• D•••" — privacy-preserving display
    is_current_user: boolean;     // true if the viewing user owns this ticket
    prize: PrizeTier;             // what they won (resolved from config)
    revealed_at_ms: number;       // ms offset from draw start when this entry reveals
}

export interface DrawResult {
    raffle_id: string;
    status: DrawStatus;

    // Echo of the config so the reveal engine has everything in one object
    draw_type: DrawType;
    reveal_order: RevealOrder;
    winner_count: number;

    // Timing — drives live sync AND replay
    draw_started_at: NullTime;    // server timestamp the draw fired
    draw_duration_ms: number;     // total length of the reveal animation
    // Each winner has revealed_at_ms; client schedules reveals against
    // (draw_started_at + revealed_at_ms). Late joiners compute elapsed time
    // and skip-forward to the right point, or replay from 0 if completed.

    // The frozen result — order is pull order
    winners: DrawWinner[];

    // Total entrant pool size (for the drum animation density + stats)
    total_tickets: number;
    total_participants: number;

    // ── Provable fairness ──
    // Published before draw: commitment_hash (in DrawConfig)
    // Revealed after draw: the seed + how to verify
    seed: NullString;             // the secret seed, revealed post-draw
    verification_url: NullString; // link to a page explaining how to verify
}

/**
 * Live viewer count — fetched separately / via websocket during a live draw.
 * Not part of the frozen result since it changes in real time.
 */
export interface DrawLiveState {
    raffle_id: string;
    watchers_now: number;
    is_live: boolean;
}

/**
 * Resolve the rank-sorted winners for the RESULTS view (not the reveal).
 * For reverse/countdown the last-pulled ticket is rank 1, so we sort by rank
 * to show the final standings cleanly regardless of pull order.
 */
export function winnersByRank(result: DrawResult): DrawWinner[] {
    return [...result.winners].sort((a, b) => a.rank - b.rank);
}

/**
 * Did the current user win anything? Returns their winning entry or null.
 */
export function currentUserWin(result: DrawResult): DrawWinner | null {
    return result.winners.find(w => w.is_current_user) ?? null;
}

/**
 * For a live draw, how many ms have elapsed since it started.
 * Used to decide: still revealing? caught up? replay from scratch?
 */
export function elapsedMs(result: DrawResult): number {
    if (!result.draw_started_at?.Valid) return 0;
    return Date.now() - new Date(result.draw_started_at.Time).getTime();
}

/**
 * Which winners should already be visible given elapsed time.
 * Live viewers use this to render the correct in-progress state;
 * replay viewers pass elapsed = 0 and let it animate forward.
 */
export function revealedSoFar(result: DrawResult, elapsed: number): DrawWinner[] {
    return result.winners.filter(w => w.revealed_at_ms <= elapsed);
}

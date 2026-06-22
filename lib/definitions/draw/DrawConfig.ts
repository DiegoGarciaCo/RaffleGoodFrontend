import { NullString, NullTime } from '../nullValues';

/**
 * DRAW CONFIGURATION
 * ──────────────────
 * This is what a nonprofit sets up when creating/editing a raffle.
 * It defines HOW the draw will run, but contains no results — results
 * don't exist until the draw actually fires.
 *
 * All four draw types reduce to the same underlying model:
 *   "pull an ordered list of winning tickets, map each position to a prize"
 *
 * The type only changes:
 *   - how many winners (winner_count)
 *   - whether order matters (is_ordered)
 *   - whether the reveal plays forward or in reverse (reveal_order)
 *   - whether each position has its own prize or they share one
 */

export type DrawType =
    | 'single'            // 1 winner, 1 prize
    | 'ranked'            // N winners, each a different prize, first pulled = 1st
    | 'multiple_equal'    // N winners, all the same prize, order irrelevant
    | 'countdown';        // N winners, last ticket standing wins grand prize

export type RevealOrder =
    | 'forward'           // reveal in pull order (1st pulled shown first)
    | 'reverse';          // reveal last-to-first (countdown suspense)

/**
 * A single prize tier. For multiple_equal draws there's one tier that
 * applies to every winner. For ranked/countdown there's one per rank.
 */
export interface PrizeTier {
    rank: number;                 // 1 = first place, 2 = second, etc.
    title: string;                // "$2,400 vacation package"
    description: NullString;      // optional longer description
    value_cents: number | null;   // optional monetary value for display/analytics
    image_url: NullString;        // optional prize image
}

export interface DrawConfig {
    draw_type: DrawType;
    winner_count: number;          // how many tickets will be pulled
    is_ordered: boolean;           // does pull-order map to different prizes?
    reveal_order: RevealOrder;     // forward or reverse animation
    prize_tiers: PrizeTier[];      // length 1 (single/multiple_equal) or N (ranked/countdown)

    // Scheduling — draw fires automatically at this time
    draw_at: NullTime;             // when sales close AND draw triggers

    // Fairness commitment — published BEFORE the draw
    // (hash of the secret seed; the seed itself is revealed after)
    commitment_hash: NullString;   // null until raffle is published
}

/**
 * Helpers to derive config from a draw type — keeps the org form logic
 * consistent and prevents invalid combinations.
 */
export function defaultConfigForType(type: DrawType): Partial<DrawConfig> {
    switch (type) {
        case 'single':
            return { draw_type: 'single', winner_count: 1, is_ordered: false, reveal_order: 'forward' };
        case 'ranked':
            return { draw_type: 'ranked', winner_count: 3, is_ordered: true, reveal_order: 'forward' };
        case 'multiple_equal':
            return { draw_type: 'multiple_equal', winner_count: 5, is_ordered: false, reveal_order: 'forward' };
        case 'countdown':
            return { draw_type: 'countdown', winner_count: 3, is_ordered: true, reveal_order: 'reverse' };
    }
}

/**
 * For ranked/countdown the org defines a prize per rank.
 * For single/multiple_equal there's just one shared prize.
 */
export function needsPrizePerRank(type: DrawType): boolean {
    return type === 'ranked' || type === 'countdown';
}

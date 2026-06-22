import { useState, useEffect, useRef, useCallback } from 'react';
import { DrawResult, DrawWinner } from '../lib/definitions/draw/DrawResult';

/**
 * useDrawReveal
 * ─────────────
 * The timing brain of the reveal. Reads a FROZEN DrawResult and emits which
 * winners are currently visible plus the live "stage" of the animation.
 *
 * It handles three entry scenarios from one code path:
 *   1. Replay (status completed)      → animate from t=0
 *   2. Live, joined at start          → animate in real time
 *   3. Live, joined late (mid-draw)   → jump to the right point, continue live
 *
 * It never computes winners — it only schedules the reveal of the
 * server-decided order using each winner's revealed_at_ms offset.
 */

export type RevealPhase =
    | 'idle'          // nothing happening yet (scheduled, before draw)
    | 'spinning'      // drum is tumbling, about to reveal the next winner
    | 'revealing'     // a winner just popped — brief emphasis moment
    | 'complete';     // all winners shown

interface UseDrawRevealOptions {
    result: DrawResult | null;
    /** force replay from 0 even if the draw is completed (default true for completed) */
    autoReplay?: boolean;
    /** ms the drum spins before each reveal (purely visual pacing on the client) */
    spinLeadMs?: number;
}

interface UseDrawRevealState {
    phase: RevealPhase;
    revealedWinners: DrawWinner[];   // winners shown so far, in reveal order
    nextWinner: DrawWinner | null;   // the winner currently being drawn (during spin)
    currentRevealIndex: number;      // how many have been revealed
    isLive: boolean;                 // true if syncing to a live in-progress draw
    progress: number;                // 0..1 across the whole reveal
    skipToEnd: () => void;           // jump straight to final results
}

/**
 * Returns reveal order. For 'reverse' the LAST pulled ticket is revealed last
 * and is rank 1 — but the array `winners` is already in pull order, and each
 * winner carries revealed_at_ms set by the server, so we simply sort by that.
 */
function inRevealOrder(result: DrawResult): DrawWinner[] {
    return [...result.winners].sort((a, b) => a.revealed_at_ms - b.revealed_at_ms);
}

export function useDrawReveal({
    result,
    autoReplay = true,
    spinLeadMs = 2200,
}: UseDrawRevealOptions): UseDrawRevealState {
    const [revealedCount, setRevealedCount] = useState(0);
    const [phase, setPhase] = useState<RevealPhase>('idle');
    const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
    const order = result ? inRevealOrder(result) : [];

    const clearTimers = useCallback(() => {
        timers.current.forEach(clearTimeout);
        timers.current = [];
    }, []);

    const skipToEnd = useCallback(() => {
        clearTimers();
        setRevealedCount(order.length);
        setPhase('complete');
    }, [clearTimers, order.length]);

    useEffect(() => {
        if (!result) return;
        clearTimers();

        const ordered = inRevealOrder(result);
        if (ordered.length === 0) {
            setPhase('complete');
            return;
        }

        // Decide the time baseline.
        // Live in-progress: schedule against (started_at + revealed_at_ms).
        // Completed (replay): schedule against now + revealed_at_ms.
        const isInProgress = result.status === 'in_progress';
        const startedAtMs = result.draw_started_at?.Valid
            ? new Date(result.draw_started_at.Time).getTime()
            : Date.now();

        const now = Date.now();
        const elapsed = isInProgress ? now - startedAtMs : 0;

        // If completed and not auto-replaying, jump straight to the end.
        if (result.status === 'completed' && !autoReplay) {
            setRevealedCount(ordered.length);
            setPhase('complete');
            return;
        }

        // Figure out which are already revealed (late join) vs upcoming.
        let alreadyRevealed = 0;
        ordered.forEach((w) => {
            if (w.revealed_at_ms <= elapsed) alreadyRevealed += 1;
        });

        setRevealedCount(alreadyRevealed);
        setPhase(alreadyRevealed >= ordered.length ? 'complete' : 'spinning');

        // Schedule the remaining reveals.
        ordered.forEach((w, i) => {
            if (i < alreadyRevealed) return;

            const fireInMs = Math.max(0, w.revealed_at_ms - elapsed);

            // Spin phase: switch to 'spinning' shortly before the reveal.
            const spinAt = Math.max(0, fireInMs - spinLeadMs);
            const spinTimer = setTimeout(() => setPhase('spinning'), spinAt);
            timers.current.push(spinTimer);

            // Reveal phase: pop the winner.
            const revealTimer = setTimeout(() => {
                setRevealedCount(i + 1);
                setPhase('revealing');
                // settle back to spinning (or complete) after a short emphasis
                const settle = setTimeout(() => {
                    setPhase(i + 1 >= ordered.length ? 'complete' : 'spinning');
                }, 900);
                timers.current.push(settle);
            }, fireInMs);
            timers.current.push(revealTimer);
        });

        return clearTimers;
    }, [result, autoReplay, spinLeadMs, clearTimers]);

    const revealedWinners = order.slice(0, revealedCount);
    const nextWinner =
        phase === 'spinning' && revealedCount < order.length
            ? order[revealedCount]
            : null;
    const progress = order.length === 0 ? 1 : revealedCount / order.length;

    return {
        phase,
        revealedWinners,
        nextWinner,
        currentRevealIndex: revealedCount,
        isLive: result?.status === 'in_progress',
        progress,
        skipToEnd,
    };
}

import { apiFetch, getAuthToken, BASE_URL } from './client';
import { DrawStrategy, DrawResultStatus, NullTime } from './types';

// ─── Shapes ──────────────────────────────────────────────────────────────────

export interface DrawWinner {
    id: string;
    draw_result_id: string;
    pull_index: number;
    rank: number;
    ticket_id: string;
    ticket_number: number;
    user_id: string;
    user_name: string;
    prize_title: string;
    prize_description: { String: string; Valid: boolean };
    prize_value_cents: { Int32: number; Valid: boolean };
    prize_claimed: boolean;
    revealed_at_ms: number;
}

export interface DrawResponse {
    raffle_item_id: string;
    status: DrawResultStatus;
    draw_strategy: DrawStrategy;
    reveal_order: 'forward' | 'reverse';
    winner_count: number;
    draw_started_at: NullTime;
    draw_duration_ms: number;
    commitment_hash: string;
    seed: string; // empty until status === 'completed'
    watchers_now: number;
    current_user_id: string;
    winners: DrawWinner[];
}

export interface VerifyDataResponse {
    commitment_hash: string;
    seed: string;
    draw_strategy: DrawStrategy;
    reveal_order: 'forward' | 'reverse';
    winner_count: number;
    algorithm: {
        commitment: string;
        hmac_key: string;
        hmac_msg: string;
        order: string;
    };
    tickets: { ticket_number: number; ticket_id: string; user_id: string }[];
}

// ─── Read ──────────────────────────────────────────────────────────────────────

export function getDraw(raffleId: string) {
    return apiFetch<DrawResponse>(`/raffles/${raffleId}/draw`);
}

export function getVerifyData(raffleId: string) {
    return apiFetch<VerifyDataResponse>(`/raffles/${raffleId}/draw/verify`, { auth: false });
}

// ─── Live draw WebSocket ─────────────────────────────────────────────────────
// The server pushes only small state signals; the client animates the frozen
// result locally from draw_started_at + each winner's revealed_at_ms. Dropping
// and reconnecting is safe.

export type DrawSocketMessage =
    | { type: 'status_change'; payload: { status: string; draw_started_at?: string; draw_duration_ms?: number } }
    | { type: 'watcher_count'; payload: { count: number } };

export interface DrawSocketHandlers {
    onStatusChange?: (status: string, startedAt?: string, durationMs?: number) => void;
    onWatcherCount?: (count: number) => void;
    onOpen?: () => void;
    onClose?: () => void;
    onError?: (e: Event) => void;
}

/**
 * connectDrawSocket opens a WebSocket to watch a live draw. Returns a close fn.
 *
 *   const close = connectDrawSocket(raffleId, {
 *     onStatusChange: (status, startedAt, durationMs) => { ... },
 *     onWatcherCount: (n) => setWatchers(n),
 *   });
 *   // later: close();
 */
export function connectDrawSocket(raffleId: string, handlers: DrawSocketHandlers): () => void {
    const wsBase = BASE_URL.replace(/^http/, 'ws');
    const token = getAuthToken();
    const qs = token ? `?token=${encodeURIComponent(token)}` : '';
    const ws = new WebSocket(`${wsBase}/raffles/${raffleId}/draw/ws${qs}`);

    ws.onopen = () => handlers.onOpen?.();
    ws.onerror = (e) => handlers.onError?.(e);
    ws.onclose = () => handlers.onClose?.();
    ws.onmessage = (ev) => {
        let msg: DrawSocketMessage;
        try {
            msg = JSON.parse(typeof ev.data === 'string' ? ev.data : '');
        } catch {
            return;
        }
        if (msg.type === 'status_change') {
            handlers.onStatusChange?.(msg.payload.status, msg.payload.draw_started_at, msg.payload.draw_duration_ms);
        } else if (msg.type === 'watcher_count') {
            handlers.onWatcherCount?.(msg.payload.count);
        }
    };

    return () => {
        try {
            ws.close();
        } catch {
            /* noop */
        }
    };
}

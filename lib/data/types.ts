/**
 * Shared types that mirror how the Go backend serializes data.
 *
 * Because the backend uses sqlc with emit_json_tags, columns are snake_case and
 * nullable columns serialize as { Valid: boolean, ... }. These mirror that.
 */

// ─── Go sql.Null* shapes ──────────────────────────────────────────────────────

export interface NullString {
    String: string;
    Valid: boolean;
}
export interface NullInt32 {
    Int32: number;
    Valid: boolean;
}
export interface NullInt64 {
    Int64: number;
    Valid: boolean;
}
export interface NullBool {
    Bool: boolean;
    Valid: boolean;
}
export interface NullTime {
    Time: string; // RFC3339
    Valid: boolean;
}
// uuid.NullUUID
export interface NullUUID {
    UUID: string;
    Valid: boolean;
}

// Accessors that tolerate either a raw value or a Null* wrapper.
export const nullStr = (v: NullString | string | null | undefined): string | null =>
    v == null ? null : typeof v === 'string' ? v : v.Valid ? v.String : null;

export const nullInt = (v: NullInt32 | NullInt64 | number | null | undefined): number | null => {
    if (v == null) return null;
    if (typeof v === 'number') return v;
    if ('Int32' in v) return v.Valid ? v.Int32 : null;
    if ('Int64' in v) return v.Valid ? v.Int64 : null;
    return null;
};

export const nullTime = (v: NullTime | string | null | undefined): string | null =>
    v == null ? null : typeof v === 'string' ? v : v.Valid ? v.Time : null;

// ─── Enums (mirror the Postgres enums) ────────────────────────────────────────

export type RaffleStatus = 'draft' | 'active' | 'closed' | 'drawing' | 'completed' | 'cancelled';
export type TicketStrategy = 'fixed' | 'bundle' | 'donation' | 'free' | 'pay_what_you_pull';
export type TicketAssignmentStrategy = 'random' | 'user_picks';
export type DrawStrategy = 'single' | 'ranked' | 'multiple_equal' | 'countdown';
export type DrawResultStatus = 'scheduled' | 'in_progress' | 'completed';

// ─── Pagination helper used by list calls ─────────────────────────────────────

export interface Pagination {
    limit?: number;
    offset?: number;
}

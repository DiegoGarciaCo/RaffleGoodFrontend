import { GetRaffleByID } from '../lib/definitions/raffles/GetRaffleByID';
import { NullTime, nullTime } from '../lib/definitions/nullValues';

// ── Status ─────────────────────────────────────────────────────────────────

export type RaffleStatus = GetRaffleByID['status'];

export const statusLabel = (s: RaffleStatus) => ({
    draft: 'Draft',
    active: 'Live',
    drawing: 'Drawing',
    completed: 'Ended',
    cancelled: 'Cancelled',
}[s] ?? s);

export const statusColors = (s: RaffleStatus): { bg: string; text: string; border: string } => ({
    draft: { bg: '#F1EFE8', text: '#5F5E5A', border: '#D3D1C7' },
    active: { bg: '#E1F5EE', text: '#0F6E56', border: '#9FE1CB' },
    drawing: { bg: '#FAEEDA', text: '#854F0B', border: '#FAC775' },
    completed: { bg: '#E6F1FB', text: '#0C447C', border: '#B5D4F4' },
    cancelled: { bg: '#FCEBEB', text: '#A32D2D', border: '#F7C1C1' },
}[s] ?? { bg: '#F1EFE8', text: '#5F5E5A', border: '#D3D1C7' });

// ── Ticket price ───────────────────────────────────────────────────────────

export const formatPrice = (raffle: GetRaffleByID): string => {
    if (raffle.ticket_strategy === 'free') return 'Free';
    if (!raffle.ticket_price?.Valid) return 'Free';
    const n = parseFloat(raffle.ticket_price.String);
    return isNaN(n) ? raffle.ticket_price.String : `$${n % 1 === 0 ? n : n.toFixed(2)}`;
};

export const priceAsNumber = (raffle: GetRaffleByID): number => {
    if (raffle.ticket_strategy === 'free') return 0;
    if (!raffle.ticket_price?.Valid) return 0;
    return parseFloat(raffle.ticket_price.String) || 0;
};

// ── Tickets ────────────────────────────────────────────────────────────────

export const maxAvailable = (raffle: GetRaffleByID): number | null =>
    raffle.max_tickets?.Valid ? raffle.max_tickets.Int64 - raffle.tickets_sold : null;

export const soldPercent = (raffle: GetRaffleByID): number => {
    if (!raffle.max_tickets?.Valid || raffle.max_tickets.Int64 === 0) return 0;
    return Math.min((raffle.tickets_sold / raffle.max_tickets.Int64) * 100, 100);
};

// ── Category path ──────────────────────────────────────────────────────────

// "environment/ocean" → "Environment › Ocean"
export const formatCategoryPath = (path: string): string =>
    path.split('/').map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(' › ');

// First segment emoji map for common categories
const CATEGORY_EMOJI: Record<string, string> = {
    environment: '🌿',
    health: '🏥',
    education: '📚',
    animals: '🐾',
    community: '🏘️',
    arts: '🎨',
};
export const categoryEmoji = (path: string): string =>
    CATEGORY_EMOJI[path.split('/')[0]?.toLowerCase() ?? ''] ?? '';

// ── Ticket strategy label ──────────────────────────────────────────────────

export const strategyLabel = (s: GetRaffleByID['ticket_strategy']): string => ({
    fixed: 'Fixed price',
    tiered: 'Bundle pricing',
    free: 'Free entry',
    donation: 'Pay what you want',
}[s] ?? s);

export const pullingLabel = (s: GetRaffleByID['pulling_strategy']): string => ({
    random: 'Random draw',
    earliest: 'First ticket drawn',
    weighted: 'Weighted random',
}[s] ?? s);

// ── Countdown ──────────────────────────────────────────────────────────────

export interface TimeRemaining {
    days: number; hours: number; minutes: number; seconds: number;
    expired: boolean;
}

export const getTimeRemaining = (drawAt: NullTime): TimeRemaining | null => {
    const date = nullTime(drawAt);
    if (!date) return null;
    const diff = date.getTime() - Date.now();
    if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
    return {
        days: Math.floor(diff / 86400000),
        hours: Math.floor((diff % 86400000) / 3600000),
        minutes: Math.floor((diff % 3600000) / 60000),
        seconds: Math.floor((diff % 60000) / 1000),
        expired: false,
    };
};

export const formatDrawDate = (drawAt: NullTime): string => {
    const date = nullTime(drawAt);
    if (!date) return 'TBD';
    return date.toLocaleDateString('en-US', {
        month: 'short', day: 'numeric', year: 'numeric',
        hour: 'numeric', minute: '2-digit',
    });
};

// ── Prize ──────────────────────────────────────────────────────────────────

export const getPrize = (raffle: GetRaffleByID): string | null => {
    if (!raffle.attributes) return null;
    const a = raffle.attributes as Record<string, unknown>;
    return typeof a.prize === 'string' ? a.prize : null;
};

// ── Date formatting ────────────────────────────────────────────────────────

export const formatDate = (iso: string): string =>
    new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

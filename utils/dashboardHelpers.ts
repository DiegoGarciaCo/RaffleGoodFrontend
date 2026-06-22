import { ActiveRaffleStatus, ActivityType, AlertType } from '../lib/definitions/nonprofit/Dashboard';

// ─── Currency ─────────────────────────────────────────────────────────────────

export function formatRaised(amount: number): string {
    if (amount >= 1_000_000) return `$${(amount / 1_000_000).toFixed(1)}M`;
    if (amount >= 1_000) return `$${(amount / 1_000).toFixed(1)}K`;
    return `$${amount.toFixed(0)}`;
}

export function formatCurrency(amount: number): string {
    return `$${amount % 1 === 0 ? amount.toLocaleString() : amount.toFixed(2)}`;
}

// ─── Countdown ────────────────────────────────────────────────────────────────

export function formatTimeUntil(iso: string | null): string {
    if (!iso) return 'TBD';
    const diff = new Date(iso).getTime() - Date.now();
    if (diff <= 0) return 'Now';
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);
    if (days > 1) return `${days} days`;
    if (days === 1) return `${hours}h ${minutes}m`;
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
}

export function formatRelative(iso: string): string {
    const diff = Date.now() - new Date(iso).getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
}

// ─── Raffle status ────────────────────────────────────────────────────────────

export function raffleStatusLabel(status: ActiveRaffleStatus): string {
    return { active: 'Live', drawing: 'Drawing', ending_soon: 'Ending soon' }[status];
}

export function raffleStatusColors(status: ActiveRaffleStatus): { bg: string; text: string; bar: string } {
    return {
        active: { bg: '#E1F5EE', text: '#0F6E56', bar: '#1D9E75' },
        drawing: { bg: '#EEEDFE', text: '#3C3489', bar: '#534AB7' },
        ending_soon: { bg: '#FAEEDA', text: '#854F0B', bar: '#BA7517' },
    }[status];
}

export function soldPercent(sold: number, max: number | null): number {
    if (!max || max === 0) return 0;
    return Math.min((sold / max) * 100, 100);
}

// ─── Activity dot colour ──────────────────────────────────────────────────────

export function activityColor(type: ActivityType): string {
    return {
        ticket_purchase: '#1D9E75',
        new_follower: '#534AB7',
        milestone: '#BA7517',
        draw_complete: '#1D9E75',
        unclaimed_prize: '#E24B4A',
        new_raffle: '#534AB7',
    }[type] ?? '#9B9B97';
}

// ─── Alert ────────────────────────────────────────────────────────────────────

export function alertIcon(type: AlertType): string {
    return {
        raffle_ending_soon: 'time-outline',
        low_ticket_sales: 'trending-down-outline',
        draw_today: 'trophy-outline',
        unclaimed_prize: 'alert-circle-outline',
        raffle_complete: 'checkmark-circle-outline',
    }[type] ?? 'information-circle-outline';
}

// ─── Greeting ─────────────────────────────────────────────────────────────────

export function timeGreeting(): string {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
}

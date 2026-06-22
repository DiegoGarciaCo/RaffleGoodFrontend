import { ManagedRaffleStatus, ManagedRaffle, RaffleFilterTab } from '../lib/definitions/nonprofit/ManagedRaffle';

export function statusLabel(status: ManagedRaffleStatus): string {
    return {
        active: 'Live',
        draft: 'Draft',
        drawing: 'Drawing',
        ending_soon: 'Ending soon',
        completed: 'Completed',
        cancelled: 'Cancelled',
    }[status] ?? status;
}

export function statusColors(status: ManagedRaffleStatus): { bg: string; text: string; bar: string } {
    return {
        active: { bg: '#E1F5EE', text: '#0F6E56', bar: '#1D9E75' },
        draft: { bg: '#F1EFE8', text: '#5F5E5A', bar: '#B4B2A9' },
        drawing: { bg: '#EEEDFE', text: '#3C3489', bar: '#534AB7' },
        ending_soon: { bg: '#FAEEDA', text: '#854F0B', bar: '#BA7517' },
        completed: { bg: '#E6F1FB', text: '#0C447C', bar: '#378ADD' },
        cancelled: { bg: '#FCEBEB', text: '#A32D2D', bar: '#E24B4A' },
    }[status] ?? { bg: '#F1EFE8', text: '#5F5E5A', bar: '#B4B2A9' };
}

export function soldPercent(raffle: ManagedRaffle): number {
    if (!raffle.max_tickets || raffle.max_tickets === 0) return 0;
    return Math.min((raffle.tickets_sold / raffle.max_tickets) * 100, 100);
}

export function formatPrice(price: number): string {
    if (price === 0) return 'Free';
    return `$${price % 1 === 0 ? price : price.toFixed(2)}/ticket`;
}

export function formatRaised(amount: number): string {
    if (amount >= 1_000_000) return `$${(amount / 1_000_000).toFixed(1)}M`;
    if (amount >= 1_000) return `$${(amount / 1_000).toFixed(1)}K`;
    return `$${amount}`;
}

export function formatDrawDate(iso: string | null): string {
    if (!iso) return 'No draw date set';
    const d = new Date(iso);
    const diff = d.getTime() - Date.now();
    if (diff < 0) {
        return `Drew ${d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
    }
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    if (days > 1) return `Draws ${d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
    if (days === 1) return `Draws tomorrow`;
    if (hours > 0) return `Draws in ${hours}h`;
    return 'Drawing now';
}

export function matchesFilter(raffle: ManagedRaffle, filter: RaffleFilterTab): boolean {
    if (filter === 'all') return true;
    if (filter === 'active') return raffle.status === 'active' || raffle.status === 'ending_soon';
    if (filter === 'drafts') return raffle.status === 'draft';
    if (filter === 'drawing') return raffle.status === 'drawing';
    if (filter === 'completed') return raffle.status === 'completed' || raffle.status === 'cancelled';
    return true;
}

export function matchesSearch(raffle: ManagedRaffle, query: string): boolean {
    if (!query.trim()) return true;
    return raffle.title.toLowerCase().includes(query.toLowerCase());
}

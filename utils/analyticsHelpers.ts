import { AnalyticsRange, InsightType } from '../lib/definitions/nonprofit/Analytics';

export function formatMoney(amount: number): string {
    if (amount >= 1_000_000) return `$${(amount / 1_000_000).toFixed(1)}M`;
    if (amount >= 10_000) return `$${(amount / 1_000).toFixed(1)}K`;
    return `$${amount.toLocaleString()}`;
}

export function formatMoneyFull(amount: number): string {
    return `$${amount % 1 === 0 ? amount.toLocaleString() : amount.toFixed(2)}`;
}

export function rangeLabel(range: AnalyticsRange): string {
    return { '7d': '7 days', '30d': '30 days', '90d': '90 days', year: 'Year', all: 'All' }[range];
}

export function trendIsUp(pct: number): boolean {
    return pct >= 0;
}

export function soldPercent(sold: number, max: number | null): number {
    if (!max || max === 0) return 0;
    return Math.min(Math.round((sold / max) * 100), 100);
}

export function insightIcon(type: InsightType): string {
    return {
        pricing: 'pricetag-outline',
        timing: 'time-outline',
        prize: 'gift-outline',
        growth: 'trending-up-outline',
        engagement: 'people-outline',
    }[type] ?? 'bulb-outline';
}

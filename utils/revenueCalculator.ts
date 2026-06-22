import { TicketStrategy } from '../lib/definitions/raffle/CreateRaffle';

/**
 * REVENUE CALCULATOR
 * ──────────────────
 * Computes "if all tickets sell, you'll raise $X" for each strategy, and
 * builds a comparison so the org can see which approach raises the most.
 *
 * Key mechanic — pay_what_you_pull:
 *   The ticket NUMBER is its price. Ticket #1 costs $1, #65 costs $65.
 *   Total = sum of all payable ticket numbers.
 *   Free ranges remove those numbers from the payable set.
 */

export interface CalcInput {
    strategy: TicketStrategy;
    totalTickets: number;
    ticketPrice: number;        // for fixed/donation/bundle
    freeStart: number;        // free range start (0 = none)
    freeEnd: number;        // free range end
    bundleSize?: number;       // for bundle: tickets per pack
    bundlePrice?: number;       // for bundle: price per pack
}

/** Sum of integers from a to b inclusive */
function sumRange(a: number, b: number): number {
    if (b < a) return 0;
    return ((a + b) * (b - a + 1)) / 2;
}

/** Pay-what-you-pull total, excluding any free range */
export function payWhatYouPullTotal(totalTickets: number, freeStart: number, freeEnd: number): number {
    const fullSum = sumRange(1, totalTickets);
    if (freeStart > 0 && freeEnd >= freeStart) {
        const freeSum = sumRange(Math.max(1, freeStart), Math.min(totalTickets, freeEnd));
        return fullSum - freeSum;
    }
    return fullSum;
}

/** Count of payable (non-free) tickets */
function payableCount(totalTickets: number, freeStart: number, freeEnd: number): number {
    if (freeStart > 0 && freeEnd >= freeStart) {
        const freeCount = Math.min(totalTickets, freeEnd) - Math.max(1, freeStart) + 1;
        return totalTickets - Math.max(0, freeCount);
    }
    return totalTickets;
}

/** Projected revenue if every ticket sells, for the chosen strategy */
export function projectedRevenue(input: CalcInput): number {
    const { strategy, totalTickets, ticketPrice, freeStart, freeEnd, bundleSize, bundlePrice } = input;
    const payable = payableCount(totalTickets, freeStart, freeEnd);

    switch (strategy) {
        case 'pay_what_you_pull':
            return payWhatYouPullTotal(totalTickets, freeStart, freeEnd);
        case 'fixed':
        case 'donation':
            return payable * ticketPrice;
        case 'bundle':
            if (bundleSize && bundlePrice && bundleSize > 0) {
                return (payable / bundleSize) * bundlePrice;
            }
            return payable * ticketPrice;
        case 'free':
            return 0;
        default:
            return 0;
    }
}

export interface StrategyComparison {
    label: string;
    value: number;
    isBest: boolean;
    isCurrent: boolean;
}

/**
 * Build a comparison of the current strategy against alternatives so the org
 * sees the trade-offs (the PS5 insight: PWP vs fixed pricing).
 */
export function buildComparison(input: CalcInput): StrategyComparison[] {
    const { totalTickets, ticketPrice, freeStart, freeEnd } = input;

    const pwp = payWhatYouPullTotal(totalTickets, freeStart, freeEnd);
    const payable = payableCount(totalTickets, freeStart, freeEnd);

    const rows: { label: string; value: number; key: TicketStrategy | 'pwp_equiv' }[] = [];

    // Pay what you pull
    rows.push({ label: 'Pay what you pull', value: pwp, key: 'pay_what_you_pull' });

    // The fixed price that would match PWP revenue (the strategic insight)
    if (payable > 0) {
        const equivPrice = Math.round(pwp / payable);
        rows.push({ label: `Fixed $${equivPrice}/ticket`, value: equivPrice * payable, key: 'pwp_equiv' });
    }

    // The org's current fixed price (if set)
    if (ticketPrice > 0) {
        rows.push({ label: `Fixed $${ticketPrice}/ticket`, value: ticketPrice * payable, key: 'fixed' });
    }

    const maxVal = Math.max(...rows.map(r => r.value));

    return rows.map(r => ({
        label: r.label,
        value: r.value,
        isBest: r.value === maxVal && maxVal > 0,
        isCurrent: r.key === input.strategy,
    }));
}

export function formatMoney(amount: number): string {
    return `$${Math.round(amount).toLocaleString()}`;
}

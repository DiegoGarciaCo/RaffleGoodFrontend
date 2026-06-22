import React, { useMemo } from 'react';
import {
    View, Text, TouchableOpacity, ScrollView, StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { RaffleFormState } from '../../lib/definitions/raffle/CreateRaffle';
import { categoryById } from '../../utils/prizeCategories';
import { projectedRevenue, formatMoney } from '../../utils/revenueCalculator';
import { slugify } from '../../utils/slugify';
import { Colors, Spacing, Radius, Typography } from '../../theme/colors';

const PURPLE = '#534AB7';

const STRATEGY_LABELS: Record<string, string> = {
    fixed: 'Fixed price',
    pay_what_you_pull: 'Pay what you pull',
    bundle: 'Bundle',
    donation: 'Donation',
    free: 'Free',
};

const DRAW_LABELS: Record<string, string> = {
    single: 'Single winner',
    ranked: 'Ranked prizes',
    multiple_equal: 'Multiple equal winners',
    countdown: 'Countdown (last wins)',
};

interface Step4Props {
    form: RaffleFormState;
    onEditStep: (step: number) => void;
}

export const Step4Review: React.FC<Step4Props> = ({ form, onEditStep }) => {
    const category = categoryById(form.category_id);
    const totalTickets = parseInt(form.max_tickets, 10) || 0;
    const ticketPrice = parseFloat(form.ticket_price) || 0;

    const revenue = useMemo(() => projectedRevenue({
        strategy: form.ticket_strategy,
        totalTickets,
        ticketPrice,
        freeStart: form.free_ticket_start_range,
        freeEnd: form.free_ticket_end_range,
    }), [form, totalTickets, ticketPrice]);

    const slug = slugify(form.title);

    const priceDisplay = form.ticket_strategy === 'pay_what_you_pull'
        ? 'Ticket number = price'
        : form.ticket_strategy === 'free'
            ? 'Free'
            : `$${ticketPrice.toFixed(2)} each`;

    const attributeSummary = category?.fields
        .map(f => form.attributes[f.key])
        .filter(Boolean)
        .join(' · ') || '—';

    return (
        <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.body}
        >
            {/* Projected revenue highlight */}
            <View style={styles.revenueCard}>
                <Text style={styles.revenueLabel}>If all tickets sell</Text>
                <Text style={styles.revenueBig}>{formatMoney(revenue)}</Text>
            </View>

            {/* Prize & category */}
            <ReviewSection title="Prize & category" onEdit={() => onEditStep(1)}>
                <ReviewRow label="Title" value={form.title || '—'} />
                <ReviewRow label="Category" value={category?.label ?? '—'} />
                <ReviewRow label="Details" value={attributeSummary} />
                <ReviewRow label="Photos" value={form.image_urls.length ? `${form.image_urls.length} added` : 'None yet'} />
                <ReviewRow label="Share link" value={`/r/${slug}`} last />
            </ReviewSection>

            {/* Tickets & pricing */}
            <ReviewSection title="Tickets & pricing" onEdit={() => onEditStep(2)}>
                <ReviewRow label="Strategy" value={STRATEGY_LABELS[form.ticket_strategy]} />
                <ReviewRow label="Price" value={priceDisplay} />
                <ReviewRow label="Total tickets" value={totalTickets ? totalTickets.toLocaleString() : '—'} />
                {form.free_ticket_start_range > 0 && (
                    <ReviewRow
                        label="Free tickets"
                        value={`#${form.free_ticket_start_range}–${form.free_ticket_end_range}`}
                    />
                )}
                <ReviewRow label="Projected raised" value={formatMoney(revenue)} last />
            </ReviewSection>

            {/* The draw */}
            <ReviewSection title="The draw" onEdit={() => onEditStep(3)}>
                <ReviewRow label="Draw type" value={DRAW_LABELS[form.draw.draw_type]} />
                <ReviewRow label="Winners" value={String(form.draw.winner_count)} />
                <ReviewRow
                    label="Prizes"
                    value={form.draw.prize_tiers.map(t => t.title || '—').join(', ')}
                />
                <ReviewRow label="Draw date" value="Set when sold out" last />
            </ReviewSection>
        </ScrollView>
    );
};

// ─── Sub-components ─────────────────────────────────────────────────────────

function ReviewSection({ title, onEdit, children }: {
    title: string; onEdit: () => void; children: React.ReactNode;
}) {
    return (
        <View style={styles.section}>
            <View style={styles.sectionHead}>
                <Text style={styles.sectionTitle}>{title}</Text>
                <TouchableOpacity onPress={onEdit} hitSlop={8}>
                    <Text style={styles.editLink}>Edit</Text>
                </TouchableOpacity>
            </View>
            <View style={styles.card}>{children}</View>
        </View>
    );
}

function ReviewRow({ label, value, last = false }: {
    label: string; value: string; last?: boolean;
}) {
    return (
        <View style={[styles.row, !last && styles.rowBorder]}>
            <Text style={styles.rowLabel}>{label}</Text>
            <Text style={styles.rowValue} numberOfLines={2}>{value}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    body: { padding: Spacing.xl, gap: Spacing.lg, paddingBottom: 40 },

    revenueCard: {
        backgroundColor: Colors.primaryBg,
        borderWidth: 0.5,
        borderColor: Colors.primaryLight,
        borderRadius: Radius.lg,
        padding: Spacing.lg,
        alignItems: 'center',
    },
    revenueLabel: {
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sansMedium,
        color: Colors.primary,
    },
    revenueBig: {
        fontSize: 30,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.primaryDark,
        marginTop: 2,
    },

    section: { gap: Spacing.sm },
    sectionHead: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    sectionTitle: {
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textTertiary,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    editLink: {
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: PURPLE,
    },
    card: {
        backgroundColor: Colors.surface,
        borderWidth: 0.5,
        borderColor: Colors.border,
        borderRadius: Radius.lg,
        overflow: 'hidden',
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.md,
        gap: Spacing.md,
    },
    rowBorder: {
        borderBottomWidth: 0.5,
        borderBottomColor: Colors.borderMuted,
    },
    rowLabel: {
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textTertiary,
        flexShrink: 0,
    },
    rowValue: {
        flex: 1,
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textPrimary,
        textAlign: 'right',
    },
});

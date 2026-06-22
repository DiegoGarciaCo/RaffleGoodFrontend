import React, { useMemo } from 'react';
import {
    View, Text, TextInput, TouchableOpacity,
    ScrollView, StyleSheet, Switch,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { RaffleFormState, TicketStrategy } from '../../lib/definitions/raffle/CreateRaffle';
import {
    projectedRevenue, buildComparison, formatMoney,
} from '../../utils/revenueCalculator';
import { Colors, Spacing, Radius, Typography } from '../../theme/colors';

const PURPLE = '#534AB7';
const PURPLE_BG = '#EEEDFE';
const PURPLE_DARK = '#3C3489';

const STRATEGIES: { id: TicketStrategy; label: string; hint: string }[] = [
    { id: 'fixed', label: 'Fixed', hint: 'Every ticket the same price' },
    { id: 'pay_what_you_pull', label: 'Pay what you pull', hint: 'The ticket number is its price — #1 costs $1, #65 costs $65' },
    { id: 'bundle', label: 'Bundle', hint: 'Discounted multi-ticket packs' },
    { id: 'donation', label: 'Donation', hint: 'Pay what you want, with a suggested amount' },
    { id: 'free', label: 'Free', hint: 'All tickets free — great for awareness drives' },
];

interface Step2Props {
    form: RaffleFormState;
    update: (patch: Partial<RaffleFormState>) => void;
}

export const Step2TicketsPricing: React.FC<Step2Props> = ({ form, update }) => {
    const totalTickets = parseInt(form.max_tickets, 10) || 0;
    const ticketPrice = parseFloat(form.ticket_price) || 0;
    const hasFreeRange = form.free_ticket_start_range > 0;

    const calcInput = useMemo(() => ({
        strategy: form.ticket_strategy,
        totalTickets,
        ticketPrice,
        freeStart: form.free_ticket_start_range,
        freeEnd: form.free_ticket_end_range,
    }), [form.ticket_strategy, totalTickets, ticketPrice, form.free_ticket_start_range, form.free_ticket_end_range]);

    const revenue = useMemo(() => projectedRevenue(calcInput), [calcInput]);
    const comparison = useMemo(() => buildComparison(calcInput), [calcInput]);

    const isPWP = form.ticket_strategy === 'pay_what_you_pull';
    const isFree = form.ticket_strategy === 'free';
    const showCalc = totalTickets > 0 && (isPWP || ticketPrice > 0);

    const priceLabel = form.ticket_strategy === 'donation' ? 'Suggested amount' : 'Price per ticket';

    return (
        <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.body}
            keyboardShouldPersistTaps="handled"
        >
            {/* Strategy */}
            <View style={styles.field}>
                <Text style={styles.label}>Pricing strategy</Text>
                <View style={styles.stratList}>
                    {STRATEGIES.map(s => {
                        const active = s.id === form.ticket_strategy;
                        return (
                            <TouchableOpacity
                                key={s.id}
                                style={[styles.stratOpt, active && styles.stratOptActive]}
                                onPress={() => update({ ticket_strategy: s.id })}
                                activeOpacity={0.85}
                            >
                                <View style={[styles.radio, active && styles.radioActive]} />
                                <View style={styles.stratInfo}>
                                    <Text style={styles.stratName}>{s.label}</Text>
                                    <Text style={styles.stratHint}>{s.hint}</Text>
                                </View>
                            </TouchableOpacity>
                        );
                    })}
                </View>
            </View>

            {/* Price (hidden for free and pay-what-you-pull) */}
            {!isFree && !isPWP && (
                <View style={styles.field}>
                    <Text style={styles.label}>{priceLabel}</Text>
                    <View style={styles.priceRow}>
                        <Text style={styles.dollar}>$</Text>
                        <TextInput
                            style={styles.priceInput}
                            value={form.ticket_price}
                            onChangeText={t => update({ ticket_price: t.replace(/[^0-9.]/g, '') })}
                            placeholder="0.00"
                            placeholderTextColor={Colors.textTertiary}
                            keyboardType="decimal-pad"
                        />
                    </View>
                </View>
            )}

            {/* Total tickets */}
            <View style={styles.field}>
                <Text style={styles.label}>
                    {isPWP ? 'Total tickets (numbered 1 to N)' : 'Maximum tickets'}
                </Text>
                <TextInput
                    style={styles.input}
                    value={form.max_tickets}
                    onChangeText={t => update({ max_tickets: t.replace(/[^0-9]/g, '') })}
                    placeholder={isPWP ? 'e.g. 65' : 'e.g. 2,000'}
                    placeholderTextColor={Colors.textTertiary}
                    keyboardType="number-pad"
                />
                {isPWP && (
                    <Text style={styles.hint}>
                        Ticket #1 costs $1, ticket #{totalTickets || 'N'} costs ${totalTickets || 'N'} — the number is the price.
                    </Text>
                )}
            </View>

            {/* Free ticket range (for PWP and fixed) */}
            {!isFree && (
                <View style={styles.field}>
                    <View style={styles.toggleRow}>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.label}>Offer some free tickets</Text>
                            <Text style={styles.hint}>Reward early supporters with free entries</Text>
                        </View>
                        <Switch
                            value={hasFreeRange}
                            onValueChange={(on) => update({
                                free_ticket_start_range: on ? 1 : 0,
                                free_ticket_end_range: on ? 10 : 0,
                                free_tickets: on ? 10 : 0,
                            })}
                            trackColor={{ false: Colors.borderMuted, true: PURPLE }}
                            thumbColor={Colors.white}
                            ios_backgroundColor={Colors.borderMuted}
                        />
                    </View>

                    {hasFreeRange && (
                        <View style={styles.freeRangeRow}>
                            <View style={styles.freeRangeField}>
                                <Text style={styles.freeRangeLabel}>From #</Text>
                                <TextInput
                                    style={styles.freeRangeInput}
                                    value={String(form.free_ticket_start_range)}
                                    onChangeText={t => {
                                        const v = parseInt(t, 10) || 0;
                                        update({ free_ticket_start_range: v });
                                    }}
                                    keyboardType="number-pad"
                                />
                            </View>
                            <View style={styles.freeRangeField}>
                                <Text style={styles.freeRangeLabel}>To #</Text>
                                <TextInput
                                    style={styles.freeRangeInput}
                                    value={String(form.free_ticket_end_range)}
                                    onChangeText={t => {
                                        const v = parseInt(t, 10) || 0;
                                        update({
                                            free_ticket_end_range: v,
                                            free_tickets: Math.max(0, v - form.free_ticket_start_range + 1),
                                        });
                                    }}
                                    keyboardType="number-pad"
                                />
                            </View>
                        </View>
                    )}
                </View>
            )}

            {/* ── Revenue calculator ── */}
            {showCalc && (
                <View style={styles.calc}>
                    <View style={styles.calcHead}>
                        <Ionicons name="calculator-outline" size={16} color={Colors.primaryDark} />
                        <Text style={styles.calcHeadText}>If all tickets sell</Text>
                    </View>

                    <Text style={styles.calcBig}>{formatMoney(revenue)}</Text>
                    <Text style={styles.calcBigLabel}>projected total raised</Text>

                    {comparison.length > 1 && (
                        <View style={styles.compareCard}>
                            {comparison.map((row, i) => (
                                <View
                                    key={i}
                                    style={[
                                        styles.compareRow,
                                        i < comparison.length - 1 && styles.compareRowBorder,
                                        row.isBest && styles.compareRowBest,
                                    ]}
                                >
                                    <View style={styles.compareLabelWrap}>
                                        <Text style={[styles.compareLabel, row.isBest && styles.compareLabelBest]}>
                                            {row.label}
                                        </Text>
                                        {row.isBest && (
                                            <View style={styles.bestBadge}>
                                                <Text style={styles.bestBadgeText}>BEST</Text>
                                            </View>
                                        )}
                                    </View>
                                    <Text style={[styles.compareVal, row.isBest && styles.compareValBest]}>
                                        {formatMoney(row.value)}
                                    </Text>
                                </View>
                            ))}
                        </View>
                    )}

                    {isPWP && (
                        <Text style={styles.calcInsight}>
                            Pay-what-you-pull earns more when high numbers sell, since the biggest
                            ticket numbers carry the most value.
                        </Text>
                    )}
                </View>
            )}
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    body: { padding: Spacing.xl, gap: Spacing.xl, paddingBottom: 40 },
    field: { gap: Spacing.sm },
    label: {
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textPrimary,
    },
    hint: {
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textTertiary,
        lineHeight: 16,
    },
    input: {
        backgroundColor: Colors.surface,
        borderWidth: 0.5,
        borderColor: Colors.border,
        borderRadius: Radius.md,
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.md,
        fontSize: Typography.size.base,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textPrimary,
    },

    stratList: { gap: Spacing.sm },
    stratOpt: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.md,
        borderWidth: 0.5,
        borderColor: Colors.border,
        borderRadius: Radius.lg,
        padding: Spacing.md,
        backgroundColor: Colors.surface,
    },
    stratOptActive: { borderWidth: 1.5, borderColor: PURPLE, backgroundColor: PURPLE_BG },
    radio: {
        width: 18, height: 18,
        borderRadius: Radius.full,
        borderWidth: 1.5,
        borderColor: Colors.border,
        flexShrink: 0,
    },
    radioActive: { borderWidth: 5, borderColor: PURPLE },
    stratInfo: { flex: 1, gap: 1 },
    stratName: {
        fontSize: Typography.size.base,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textPrimary,
    },
    stratHint: {
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textTertiary,
        lineHeight: 15,
    },

    priceRow: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.surface,
        borderWidth: 0.5,
        borderColor: Colors.border,
        borderRadius: Radius.md,
        paddingHorizontal: Spacing.md,
    },
    dollar: {
        fontSize: Typography.size.lg,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textSecondary,
    },
    priceInput: {
        flex: 1,
        paddingVertical: Spacing.md,
        paddingLeft: 4,
        fontSize: Typography.size.base,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textPrimary,
    },

    toggleRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
    freeRangeRow: { flexDirection: 'row', gap: Spacing.md, marginTop: Spacing.xs },
    freeRangeField: { flex: 1, gap: 4 },
    freeRangeLabel: {
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sansMedium,
        color: Colors.textTertiary,
    },
    freeRangeInput: {
        backgroundColor: Colors.surface,
        borderWidth: 0.5,
        borderColor: Colors.border,
        borderRadius: Radius.md,
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
        fontSize: Typography.size.base,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textPrimary,
    },

    // Calculator
    calc: {
        backgroundColor: Colors.primaryBg,
        borderWidth: 0.5,
        borderColor: Colors.primaryLight,
        borderRadius: Radius.lg,
        padding: Spacing.md,
    },
    calcHead: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: Spacing.sm },
    calcHeadText: {
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.primaryDark,
    },
    calcBig: {
        fontSize: 30,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.primaryDark,
        textAlign: 'center',
    },
    calcBigLabel: {
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.primary,
        textAlign: 'center',
        marginBottom: Spacing.md,
    },
    compareCard: {
        backgroundColor: Colors.surface,
        borderRadius: Radius.md,
        overflow: 'hidden',
    },
    compareRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
    },
    compareRowBorder: {
        borderBottomWidth: 0.5,
        borderBottomColor: Colors.borderMuted,
    },
    compareRowBest: { backgroundColor: Colors.primaryBg },
    compareLabelWrap: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    compareLabel: {
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textSecondary,
    },
    compareLabelBest: { color: Colors.primaryDark, fontFamily: Typography.fontFamily.sansSemiBold },
    bestBadge: {
        backgroundColor: Colors.primaryLight,
        paddingHorizontal: 5,
        paddingVertical: 1,
        borderRadius: Radius.full,
    },
    bestBadgeText: {
        fontSize: 8,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.primaryDark,
    },
    compareVal: {
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textPrimary,
    },
    compareValBest: { color: Colors.primaryDark },
    calcInsight: {
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.primaryDark,
        lineHeight: 16,
        marginTop: Spacing.sm,
    },
});

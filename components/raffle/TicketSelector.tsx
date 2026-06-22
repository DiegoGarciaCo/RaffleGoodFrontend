import React, { useState } from 'react';
import { View, Text, TouchableOpacity, TextInput, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { GetRaffleByID } from '../../lib/definitions/raffles/GetRaffleByID';
import { priceAsNumber, maxAvailable } from '../../utils/raffleHelpers';
import { Colors, Spacing, Radius, Typography } from '../../theme/colors';

const QUICK_PICKS = [1, 3, 5, 10];

interface TicketSelectorProps {
    raffle: GetRaffleByID;
    onQuantityChange: (qty: number) => void;
}

export const TicketSelector: React.FC<TicketSelectorProps> = ({ raffle, onQuantityChange }) => {
    const [qty, setQty] = useState(1);
    const price = priceAsNumber(raffle);
    const isFree = raffle.ticket_strategy === 'free' || price === 0;
    const maxAvail = maxAvailable(raffle) ?? 999;
    const total = price * qty;

    const update = (val: number) => {
        const clamped = Math.max(1, Math.min(val, maxAvail));
        setQty(clamped);
        onQuantityChange(clamped);
    };

    const priceLabel = isFree ? 'Free' : `$${price % 1 === 0 ? price : price.toFixed(2)} each`;

    return (
        <View style={styles.wrapper}>
            <View style={styles.header}>
                <Text style={styles.title}>Select tickets</Text>
                <Text style={styles.priceTag}>{priceLabel}</Text>
            </View>

            {/* Quick picks */}
            <View style={styles.quickRow}>
                {QUICK_PICKS.map((n) => (
                    <TouchableOpacity
                        key={n}
                        style={[styles.quickBtn, qty === n && styles.quickBtnActive, n > maxAvail && styles.quickBtnDisabled]}
                        onPress={() => update(n)}
                        disabled={n > maxAvail}
                        activeOpacity={0.75}
                    >
                        <Text style={[styles.quickLabel, qty === n && styles.quickLabelActive]}>
                            {n}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            {/* Stepper */}
            <View style={styles.stepper}>
                <TouchableOpacity
                    style={[styles.stepBtn, qty <= 1 && styles.stepBtnDisabled]}
                    onPress={() => update(qty - 1)}
                    disabled={qty <= 1}
                    activeOpacity={0.7}
                >
                    <Ionicons name="remove" size={20} color={qty <= 1 ? Colors.textTertiary : Colors.textPrimary} />
                </TouchableOpacity>

                <TextInput
                    style={styles.stepInput}
                    value={String(qty)}
                    keyboardType="number-pad"
                    selectTextOnFocus
                    onChangeText={(t) => { const n = parseInt(t, 10); if (!isNaN(n)) update(n); }}
                />

                <TouchableOpacity
                    style={[styles.stepBtn, qty >= maxAvail && styles.stepBtnDisabled]}
                    onPress={() => update(qty + 1)}
                    disabled={qty >= maxAvail}
                    activeOpacity={0.7}
                >
                    <Ionicons name="add" size={20} color={qty >= maxAvail ? Colors.textTertiary : Colors.textPrimary} />
                </TouchableOpacity>
            </View>

            {maxAvailable(raffle) !== null && (
                <Text style={styles.remaining}>{maxAvail.toLocaleString()} tickets remaining</Text>
            )}

            {!isFree && (
                <View style={styles.totalRow}>
                    <Text style={styles.totalLabel}>Total</Text>
                    <Text style={styles.totalValue}>
                        ${total % 1 === 0 ? total : total.toFixed(2)}
                    </Text>
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    wrapper: {
        backgroundColor: Colors.surface,
        borderRadius: Radius.lg,
        borderWidth: 0.5,
        borderColor: Colors.border,
        padding: Spacing.lg,
        gap: Spacing.md,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    title: {
        fontSize: Typography.size.base,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textPrimary,
    },
    priceTag: {
        fontSize: Typography.size.base,
        fontFamily: Typography.fontFamily.sansMedium,
        color: Colors.primary,
    },
    quickRow: { flexDirection: 'row', gap: Spacing.sm },
    quickBtn: {
        flex: 1,
        paddingVertical: Spacing.sm,
        borderRadius: Radius.md,
        borderWidth: 0.5,
        borderColor: Colors.border,
        alignItems: 'center',
        backgroundColor: Colors.background,
    },
    quickBtnActive: {
        backgroundColor: Colors.primaryBg,
        borderColor: Colors.primary,
    },
    quickBtnDisabled: { opacity: 0.35 },
    quickLabel: {
        fontSize: Typography.size.base,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textSecondary,
    },
    quickLabelActive: { color: Colors.primary },
    stepper: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 0.5,
        borderColor: Colors.border,
        borderRadius: Radius.md,
        overflow: 'hidden',
    },
    stepBtn: {
        width: 48, height: 48,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: Colors.background,
    },
    stepBtnDisabled: { opacity: 0.4 },
    stepInput: {
        flex: 1,
        height: 48,
        textAlign: 'center',
        fontSize: Typography.size.xl,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textPrimary,
        borderLeftWidth: 0.5,
        borderRightWidth: 0.5,
        borderColor: Colors.border,
    },
    remaining: {
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textTertiary,
        textAlign: 'center',
    },
    totalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: Spacing.sm,
        borderTopWidth: 0.5,
        borderTopColor: Colors.borderMuted,
    },
    totalLabel: {
        fontSize: Typography.size.base,
        fontFamily: Typography.fontFamily.sansMedium,
        color: Colors.textSecondary,
    },
    totalValue: {
        fontSize: Typography.size.xxl,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textPrimary,
    },
});

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { TopRaffle } from '../../lib/definitions/nonprofit/Analytics';
import { formatMoneyFull, soldPercent } from '../../utils/analyticsHelpers';
import { Colors, Spacing, Radius, Typography } from '../../theme/colors';

interface TopRafflesListProps {
    raffles: TopRaffle[];
    onPress: (id: string) => void;
}

export const TopRafflesList: React.FC<TopRafflesListProps> = ({ raffles, onPress }) => {
    if (!raffles.length) {
        return (
            <View style={styles.card}>
                <Text style={styles.empty}>No completed raffles in this period</Text>
            </View>
        );
    }

    return (
        <View style={styles.card}>
            {raffles.map((r, i) => {
                const pct = soldPercent(r.tickets_sold, r.max_tickets);
                return (
                    <TouchableOpacity
                        key={r.id}
                        style={[styles.row, i < raffles.length - 1 && styles.rowBorder]}
                        onPress={() => onPress(r.id)}
                        activeOpacity={0.7}
                    >
                        <Text style={styles.rank}>{i + 1}</Text>
                        <View style={styles.info}>
                            <Text style={styles.title} numberOfLines={1}>{r.title}</Text>
                            <Text style={styles.meta}>
                                {r.tickets_sold.toLocaleString()} tickets
                                {r.max_tickets ? ` · ${pct}% sold` : ''}
                            </Text>
                        </View>
                        <Text style={styles.amount}>{formatMoneyFull(r.raised)}</Text>
                    </TouchableOpacity>
                );
            })}
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: Colors.surface,
        borderWidth: 0.5,
        borderColor: Colors.border,
        borderRadius: Radius.lg,
        paddingHorizontal: Spacing.md,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.md,
        paddingVertical: Spacing.md,
    },
    rowBorder: {
        borderBottomWidth: 0.5,
        borderBottomColor: Colors.borderMuted,
    },
    rank: {
        width: 18,
        fontSize: Typography.size.base,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textTertiary,
    },
    info: { flex: 1, gap: 1 },
    title: {
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textPrimary,
    },
    meta: {
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textTertiary,
    },
    amount: {
        fontSize: Typography.size.base,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.primaryDark,
    },
    empty: {
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textTertiary,
        textAlign: 'center',
        paddingVertical: Spacing.xl,
    },
});

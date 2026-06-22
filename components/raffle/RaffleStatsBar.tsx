import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { GetRaffleByID } from '../../lib/definitions/raffles/GetRaffleByID';
import { soldPercent, formatPrice } from '../../utils/raffleHelpers';
import { Colors, Spacing, Radius, Typography } from '../../theme/colors';

interface RaffleStatsBarProps {
    raffle: GetRaffleByID;
}

export const RaffleStatsBar: React.FC<RaffleStatsBarProps> = ({ raffle }) => {
    const percent = soldPercent(raffle);
    const hasMax = raffle.max_tickets?.Valid && raffle.max_tickets.Int64 > 0;
    const remaining = hasMax
        ? (raffle.max_tickets!.Int64 - raffle.tickets_sold).toLocaleString()
        : null;

    const stats = [
        { value: raffle.tickets_sold.toLocaleString(), label: 'Tickets sold' },
        hasMax
            ? { value: raffle.max_tickets!.Int64.toLocaleString(), label: 'Max tickets' }
            : { value: '∞', label: 'No limit' },
        { value: formatPrice(raffle), label: 'Per ticket' },
    ];

    return (
        <View style={styles.card}>
            <View style={styles.statsRow}>
                {stats.map((s, i) => (
                    <View
                        key={s.label}
                        style={[styles.statCell, i < stats.length - 1 && styles.cellBorder]}
                    >
                        <Text style={styles.statValue}>{s.value}</Text>
                        <Text style={styles.statLabel}>{s.label}</Text>
                    </View>
                ))}
            </View>

            {hasMax && (
                <View style={styles.progressSection}>
                    <View style={styles.progressMeta}>
                        <Text style={styles.metaText}>
                            <Text style={styles.metaBold}>{Math.round(percent)}%</Text> sold
                        </Text>
                        <Text style={styles.metaText}>{remaining} remaining</Text>
                    </View>
                    <View style={styles.track}>
                        <View style={[styles.fill, { width: `${percent}%` as any }]} />
                    </View>
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        borderWidth: 0.5,
        borderColor: Colors.border,
        borderRadius: Radius.lg,
        overflow: 'hidden',
        backgroundColor: Colors.surface,
    },
    statsRow: { flexDirection: 'row' },
    statCell: {
        flex: 1,
        alignItems: 'center',
        paddingVertical: Spacing.md,
        paddingHorizontal: Spacing.sm,
    },
    cellBorder: {
        borderRightWidth: 0.5,
        borderRightColor: Colors.border,
    },
    statValue: {
        fontSize: Typography.size.xl,
        fontFamily: Typography.fontFamily.serif,
        color: Colors.textPrimary,
        marginBottom: 2,
    },
    statLabel: {
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textTertiary,
        textAlign: 'center',
    },
    progressSection: {
        paddingHorizontal: Spacing.lg,
        paddingBottom: Spacing.md,
        borderTopWidth: 0.5,
        borderTopColor: Colors.borderMuted,
    },
    progressMeta: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: Spacing.sm,
        marginBottom: Spacing.xs,
    },
    metaText: {
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textSecondary,
    },
    metaBold: {
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textPrimary,
    },
    track: {
        height: 8,
        backgroundColor: Colors.borderMuted,
        borderRadius: Radius.full,
        overflow: 'hidden',
    },
    fill: {
        height: '100%',
        backgroundColor: Colors.primary,
        borderRadius: Radius.full,
    },
});

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { DashboardRaffle } from '../../lib/definitions/nonprofit/Dashboard';
import {
    raffleStatusLabel, raffleStatusColors,
    soldPercent, formatTimeUntil, formatRaised,
} from '../../utils/dashboardHelpers';
import { Colors, Spacing, Radius, Typography } from '../../theme/colors';

interface ActiveRaffleCardProps {
    raffle: DashboardRaffle;
    onPress: (id: string) => void;
}

export const ActiveRaffleCard: React.FC<ActiveRaffleCardProps> = ({ raffle, onPress }) => {
    const sc = raffleStatusColors(raffle.status);
    const percent = soldPercent(raffle.tickets_sold, raffle.max_tickets);
    const timeStr = formatTimeUntil(raffle.draw_at);
    const hasMax = raffle.max_tickets != null;

    return (
        <TouchableOpacity
            style={styles.card}
            onPress={() => onPress(raffle.id)}
            activeOpacity={0.88}
            accessibilityRole="button"
            accessibilityLabel={raffle.title}
        >
            {/* Title + status */}
            <View style={styles.topRow}>
                <Text style={styles.title} numberOfLines={2}>{raffle.title}</Text>
                <View style={[styles.statusPill, { backgroundColor: sc.bg }]}>
                    <Text style={[styles.statusText, { color: sc.text }]}>
                        {raffleStatusLabel(raffle.status)}
                    </Text>
                </View>
            </View>

            {/* Progress bar */}
            {hasMax && (
                <View style={styles.track}>
                    <View style={[styles.fill, { width: `${percent}%` as any, backgroundColor: sc.bar }]} />
                </View>
            )}

            {/* Footer stats */}
            <View style={styles.footer}>
                <View style={styles.footStat}>
                    <Text style={styles.footValue}>{raffle.tickets_sold.toLocaleString()}</Text>
                    {hasMax && (
                        <Text style={styles.footMuted}> / {raffle.max_tickets!.toLocaleString()} tickets</Text>
                    )}
                    {!hasMax && (
                        <Text style={styles.footMuted}> tickets sold</Text>
                    )}
                </View>
                <View style={styles.footStat}>
                    <Text style={styles.footMuted}>Raised </Text>
                    <Text style={styles.footValue}>{formatRaised(raffle.raised)}</Text>
                </View>
                <View style={styles.footStat}>
                    <Text style={styles.footMuted}>Draws in </Text>
                    <Text style={[styles.footValue, raffle.status === 'ending_soon' && styles.urgentText]}>
                        {timeStr}
                    </Text>
                </View>
            </View>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: Colors.surface,
        borderRadius: Radius.lg,
        borderWidth: 0.5,
        borderColor: Colors.border,
        padding: Spacing.md,
        gap: Spacing.sm,
    },
    topRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: Spacing.sm,
    },
    title: {
        flex: 1,
        fontSize: Typography.size.base,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textPrimary,
        lineHeight: 20,
    },
    statusPill: {
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: Radius.full,
        flexShrink: 0,
    },
    statusText: {
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sansSemiBold,
    },
    track: {
        height: 5,
        backgroundColor: Colors.borderMuted,
        borderRadius: Radius.full,
        overflow: 'hidden',
    },
    fill: {
        height: '100%',
        borderRadius: Radius.full,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 2,
    },
    footStat: {
        flexDirection: 'row',
        alignItems: 'baseline',
    },
    footValue: {
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textPrimary,
    },
    footMuted: {
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textTertiary,
    },
    urgentText: {
        color: '#BA7517',
    },
});

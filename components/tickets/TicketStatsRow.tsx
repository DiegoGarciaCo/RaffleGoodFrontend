import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { UserTicketStats } from '../../lib/definitions/tickets/UserTicket';
import { Colors, Spacing, Radius, Typography } from '../../theme/colors';

interface TicketStatsRowProps {
    stats: UserTicketStats;
}

export const TicketStatsRow: React.FC<TicketStatsRowProps> = ({ stats }) => {
    const { total_tickets_purchased, total_spent, total_raffles_entered, total_wins } = stats;

    const tiles = [
        {
            value: total_tickets_purchased.toLocaleString(),
            label: 'Total tickets',
        },
        {
            value: `$${total_spent % 1 === 0 ? total_spent : total_spent.toFixed(2)}`,
            label: 'Total spent',
        },
        {
            value: total_raffles_entered.toLocaleString(),
            label: 'Raffles entered',
        },
        {
            value: total_wins.toLocaleString(),
            label: 'Times won',
        },
    ];

    return (
        <View style={styles.row}>
            {tiles.map((tile, i) => (
                <View
                    key={tile.label}
                    style={[styles.tile, i < tiles.length - 1 && styles.tileBorder]}
                >
                    <Text style={styles.value}>{tile.value}</Text>
                    <Text style={styles.label}>{tile.label}</Text>
                </View>
            ))}
        </View>
    );
};

const styles = StyleSheet.create({
    row: {
        flexDirection: 'row',
        backgroundColor: Colors.surface,
        borderBottomWidth: 0.5,
        borderBottomColor: Colors.border,
        marginBottom: Spacing.xl,
    },
    tile: {
        flex: 1,
        alignItems: 'center',
        paddingVertical: Spacing.md,
        paddingHorizontal: Spacing.xs,
    },
    tileBorder: {
        borderRightWidth: 0.5,
        borderRightColor: Colors.borderMuted,
    },
    value: {
        fontSize: Typography.size.base,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textPrimary,
        marginBottom: 2,
    },
    label: {
        fontSize: 9,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textTertiary,
        textAlign: 'center',
    },
});

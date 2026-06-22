import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { trendIsUp } from '../../utils/analyticsHelpers';
import { Colors, Spacing, Radius, Typography } from '../../theme/colors';

interface KpiCardProps {
    label: string;
    value: string;
    trendPct: number;
}

export const KpiCard: React.FC<KpiCardProps> = ({ label, value, trendPct }) => {
    const up = trendIsUp(trendPct);
    return (
        <View style={styles.card}>
            <Text style={styles.label}>{label}</Text>
            <Text style={styles.value}>{value}</Text>
            <View style={styles.trendRow}>
                <Ionicons
                    name={up ? 'trending-up' : 'trending-down'}
                    size={11}
                    color={up ? Colors.primaryDark : Colors.danger}
                />
                <Text style={[styles.trendText, { color: up ? Colors.primaryDark : Colors.danger }]}>
                    {up ? '+' : ''}{trendPct}% vs prev
                </Text>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        flex: 1,
        backgroundColor: Colors.surface,
        borderWidth: 0.5,
        borderColor: Colors.border,
        borderRadius: Radius.lg,
        padding: Spacing.md,
    },
    label: {
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textTertiary,
        marginBottom: 4,
    },
    value: {
        fontSize: Typography.size.xl,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textPrimary,
    },
    trendRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 2,
        marginTop: 3,
    },
    trendText: {
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sansMedium,
    },
});

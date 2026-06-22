import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { PieChart } from 'react-native-gifted-charts';
import { BuyerBreakdown } from '../../lib/definitions/nonprofit/Analytics';
import { Colors, Spacing, Radius, Typography } from '../../theme/colors';

const PURPLE = '#534AB7';
const TEAL_LIGHT = '#9FE1CB';
const PURPLE_LIGHT = '#CECBF6';

interface BuyerBreakdownChartProps {
    breakdown: BuyerBreakdown;
}

export const BuyerBreakdownChart: React.FC<BuyerBreakdownChartProps> = ({ breakdown }) => {
    const { repeat_pct, first_time_pct, from_followers_pct } = breakdown;

    const data = [
        { value: repeat_pct, color: PURPLE, label: 'Repeat supporters' },
        { value: first_time_pct, color: TEAL_LIGHT, label: 'First-time buyers' },
        { value: from_followers_pct, color: PURPLE_LIGHT, label: 'From followers' },
    ];

    return (
        <View style={styles.card}>
            <View style={styles.row}>
                <PieChart
                    data={data}
                    donut
                    radius={48}
                    innerRadius={30}
                    innerCircleColor={Colors.surface}
                    centerLabelComponent={() => (
                        <View style={styles.center}>
                            <Text style={styles.centerVal}>{repeat_pct}%</Text>
                            <Text style={styles.centerLbl}>repeat</Text>
                        </View>
                    )}
                />
                <View style={styles.legend}>
                    {data.map(item => (
                        <View key={item.label} style={styles.legendRow}>
                            <View style={[styles.dot, { backgroundColor: item.color }]} />
                            <Text style={styles.legendText}>{item.label}</Text>
                            <Text style={styles.legendVal}>{item.value}%</Text>
                        </View>
                    ))}
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: Colors.surface,
        borderWidth: 0.5,
        borderColor: Colors.border,
        borderRadius: Radius.lg,
        padding: Spacing.md,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.lg,
    },
    center: { alignItems: 'center' },
    centerVal: {
        fontSize: Typography.size.base,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textPrimary,
    },
    centerLbl: {
        fontSize: 8,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textTertiary,
    },
    legend: { flex: 1, gap: Spacing.sm },
    legendRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
    },
    dot: {
        width: 9, height: 9,
        borderRadius: 2,
        flexShrink: 0,
    },
    legendText: {
        flex: 1,
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textSecondary,
    },
    legendVal: {
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textPrimary,
    },
});

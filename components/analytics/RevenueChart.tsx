import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { BarChart } from 'react-native-gifted-charts';
import { RevenuePoint } from '../../lib/definitions/nonprofit/Analytics';
import { formatMoney } from '../../utils/analyticsHelpers';
import { Colors, Spacing, Radius, Typography } from '../../theme/colors';

const PURPLE = '#534AB7';
const PURPLE_LIGHT = '#CECBF6';

interface RevenueChartProps {
    series: RevenuePoint[];
}

export const RevenueChart: React.FC<RevenueChartProps> = ({ series }) => {
    if (!series.length) {
        return (
            <View style={styles.card}>
                <Text style={styles.empty}>No revenue data for this period</Text>
            </View>
        );
    }

    const max = Math.max(...series.map(p => p.amount));
    // Highlight the most recent third of the bars in solid purple
    const highlightFrom = Math.floor(series.length * 0.5);

    const barData = series.map((p, i) => ({
        value: p.amount,
        label: p.label,
        frontColor: i >= highlightFrom ? PURPLE : PURPLE_LIGHT,
        labelTextStyle: { color: Colors.textTertiary, fontSize: 9 },
    }));

    const screenW = Dimensions.get('window').width;
    const chartWidth = screenW - Spacing.xl * 2 - Spacing.md * 2 - 40;

    return (
        <View style={styles.card}>
            <BarChart
                data={barData}
                height={120}
                width={chartWidth}
                barWidth={Math.max(14, chartWidth / series.length - 12)}
                spacing={12}
                initialSpacing={8}
                endSpacing={4}
                roundedTop
                hideRules={false}
                rulesType="solid"
                rulesColor={Colors.borderMuted}
                noOfSections={3}
                yAxisThickness={0}
                xAxisThickness={0}
                yAxisTextStyle={{ color: Colors.textTertiary, fontSize: 9 }}
                yAxisLabelTexts={[
                    '0',
                    formatMoney(max / 3),
                    formatMoney((max / 3) * 2),
                    formatMoney(max),
                ]}
                disableScroll
            />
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
        paddingTop: Spacing.lg,
    },
    empty: {
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textTertiary,
        textAlign: 'center',
        paddingVertical: Spacing.xl,
    },
});

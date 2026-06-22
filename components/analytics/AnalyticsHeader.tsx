import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AnalyticsRange } from '../../lib/definitions/nonprofit/Analytics';
import { rangeLabel } from '../../utils/analyticsHelpers';
import { Typography, Spacing, Radius } from '../../theme/colors';

const PURPLE = '#534AB7';

const RANGES: AnalyticsRange[] = ['7d', '30d', '90d', 'year', 'all'];

interface AnalyticsHeaderProps {
    range: AnalyticsRange;
    onRangeChange: (range: AnalyticsRange) => void;
    onExport: () => void;
}

export const AnalyticsHeader: React.FC<AnalyticsHeaderProps> = ({
    range, onRangeChange, onExport,
}) => (
    <View style={styles.hero}>
        <View style={styles.topRow}>
            <Text style={styles.title}>Analytics</Text>
            <TouchableOpacity style={styles.exportBtn} onPress={onExport} activeOpacity={0.8}>
                <Ionicons name="download-outline" size={14} color="#fff" />
                <Text style={styles.exportText}>Report</Text>
            </TouchableOpacity>
        </View>

        <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.rangeRow}
        >
            {RANGES.map(r => {
                const active = r === range;
                return (
                    <TouchableOpacity
                        key={r}
                        style={[styles.rangePill, active && styles.rangePillActive]}
                        onPress={() => onRangeChange(r)}
                        activeOpacity={0.8}
                    >
                        <Text style={[styles.rangeText, active && styles.rangeTextActive]}>
                            {rangeLabel(r)}
                        </Text>
                    </TouchableOpacity>
                );
            })}
        </ScrollView>
    </View>
);

const styles = StyleSheet.create({
    hero: {
        backgroundColor: PURPLE,
        paddingHorizontal: Spacing.xl,
        paddingTop: Spacing.md,
        paddingBottom: Spacing.xxl,
    },
    topRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: Spacing.md,
    },
    title: {
        fontSize: Typography.size.xxl,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: '#fff',
    },
    exportBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: 'rgba(255,255,255,0.18)',
        borderRadius: Radius.full,
        paddingHorizontal: Spacing.md,
        paddingVertical: 7,
    },
    exportText: {
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: '#fff',
    },
    rangeRow: {
        flexDirection: 'row',
        gap: 5,
    },
    rangePill: {
        paddingHorizontal: Spacing.md,
        paddingVertical: 6,
        borderRadius: Radius.full,
        backgroundColor: 'rgba(255,255,255,0.12)',
    },
    rangePillActive: {
        backgroundColor: '#fff',
    },
    rangeText: {
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sansMedium,
        color: 'rgba(255,255,255,0.7)',
    },
    rangeTextActive: {
        color: PURPLE,
        fontFamily: Typography.fontFamily.sansSemiBold,
    },
});

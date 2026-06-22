import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ConversionStats, AnalyticsInsight } from '../../lib/definitions/nonprofit/Analytics';
import { insightIcon } from '../../utils/analyticsHelpers';
import { Colors, Spacing, Radius, Typography } from '../../theme/colors';

const PURPLE = '#534AB7';
const PURPLE_BG = '#EEEDFE';
const PURPLE_DARK = '#3C3489';

// ─── Conversion ───────────────────────────────────────────────────────────────

export const ConversionCard: React.FC<{ conversion: ConversionStats }> = ({ conversion }) => (
    <View style={styles.card}>
        <View style={styles.convRow}>
            <Text style={styles.convLabel}>Raffle views → purchases</Text>
            <Text style={styles.convRate}>{conversion.rate_pct.toFixed(1)}%</Text>
        </View>
        <View style={styles.track}>
            <View style={[styles.fill, { width: `${Math.min(conversion.rate_pct, 100)}%` as any }]} />
        </View>
        <Text style={styles.convMeta}>
            {conversion.views.toLocaleString()} views · {conversion.buyers.toLocaleString()} buyers this period
        </Text>
    </View>
);

// ─── Insight ──────────────────────────────────────────────────────────────────

export const InsightCard: React.FC<{ insight: AnalyticsInsight }> = ({ insight }) => (
    <View style={styles.insight}>
        <Ionicons name={insightIcon(insight.type) as any} size={16} color={PURPLE} style={styles.insightIcon} />
        <Text style={styles.insightText}>{insight.message}</Text>
    </View>
);

const styles = StyleSheet.create({
    card: {
        backgroundColor: Colors.surface,
        borderWidth: 0.5,
        borderColor: Colors.border,
        borderRadius: Radius.lg,
        padding: Spacing.md,
    },
    convRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: Spacing.sm,
    },
    convLabel: {
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textSecondary,
    },
    convRate: {
        fontSize: Typography.size.lg,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textPrimary,
    },
    track: {
        height: 6,
        backgroundColor: Colors.borderMuted,
        borderRadius: Radius.full,
        overflow: 'hidden',
    },
    fill: {
        height: '100%',
        backgroundColor: PURPLE,
        borderRadius: Radius.full,
    },
    convMeta: {
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textTertiary,
        marginTop: 6,
    },

    insight: {
        flexDirection: 'row',
        gap: Spacing.sm,
        backgroundColor: PURPLE_BG,
        borderWidth: 0.5,
        borderColor: '#CECBF6',
        borderRadius: Radius.lg,
        padding: Spacing.md,
    },
    insightIcon: { flexShrink: 0, marginTop: 1 },
    insightText: {
        flex: 1,
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sans,
        color: PURPLE_DARK,
        lineHeight: 19,
    },
});

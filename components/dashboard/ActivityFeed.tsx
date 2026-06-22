import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { ActivityItem } from '../../lib/definitions/nonprofit/Dashboard';
import { activityColor, formatRelative } from '../../utils/dashboardHelpers';
import { Colors, Spacing, Radius, Typography } from '../../theme/colors';

interface ActivityFeedProps {
    items: ActivityItem[];
}

export const ActivityFeed: React.FC<ActivityFeedProps> = ({ items }) => {
    if (!items.length) {
        return (
            <View style={styles.empty}>
                <Text style={styles.emptyText}>No recent activity yet</Text>
            </View>
        );
    }

    return (
        <View style={styles.card}>
            {items.map((item, i) => (
                <View
                    key={item.id}
                    style={[styles.row, i < items.length - 1 && styles.rowBorder]}
                >
                    <View style={[styles.dot, { backgroundColor: activityColor(item.type) }]} />
                    <Text style={styles.message} numberOfLines={2}>{item.message}</Text>
                    <Text style={styles.time}>{formatRelative(item.created_at)}</Text>
                </View>
            ))}
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: Colors.surface,
        borderRadius: Radius.lg,
        borderWidth: 0.5,
        borderColor: Colors.border,
        overflow: 'hidden',
        paddingHorizontal: Spacing.md,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
        paddingVertical: Spacing.md,
    },
    rowBorder: {
        borderBottomWidth: 0.5,
        borderBottomColor: Colors.borderMuted,
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: Radius.full,
        flexShrink: 0,
    },
    message: {
        flex: 1,
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textSecondary,
        lineHeight: 17,
    },
    time: {
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textTertiary,
        flexShrink: 0,
        marginLeft: 4,
    },
    empty: {
        backgroundColor: Colors.surface,
        borderRadius: Radius.lg,
        borderWidth: 0.5,
        borderColor: Colors.border,
        padding: Spacing.xl,
        alignItems: 'center',
    },
    emptyText: {
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textTertiary,
    },
});

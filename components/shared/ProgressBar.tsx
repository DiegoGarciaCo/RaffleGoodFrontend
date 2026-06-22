import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, Spacing, Radius, Typography } from '../../theme/colors';

interface ProgressBarProps {
    raised: number;
    goal: number;
    showLabels?: boolean;
    height?: number;
    color?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
    raised,
    goal,
    showLabels = true,
    height = 6,
    color = Colors.primary,
}) => {
    const percent = Math.min((raised / goal) * 100, 100);
    const formattedRaised = raised >= 1000
        ? `$${(raised / 1000).toFixed(1)}k`
        : `$${raised}`;
    const formattedGoal = goal >= 1000
        ? `$${(goal / 1000).toFixed(0)}k`
        : `$${goal}`;

    return (
        <View>
            {showLabels && (
                <View style={styles.labelRow}>
                    <Text style={styles.raisedText}>
                        <Text style={styles.raisedAmount}>{formattedRaised}</Text> raised
                    </Text>
                    <Text style={styles.goalText}>of {formattedGoal} goal</Text>
                </View>
            )}
            <View style={[styles.track, { height }]}>
                <View
                    style={[
                        styles.fill,
                        { width: `${percent}%`, height, backgroundColor: color },
                    ]}
                />
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    labelRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: Spacing.xs,
    },
    raisedText: {
        fontSize: Typography.size.sm,
        color: Colors.textSecondary,
        fontFamily: Typography.fontFamily.sans,
    },
    raisedAmount: {
        fontSize: Typography.size.sm,
        color: Colors.textPrimary,
        fontFamily: Typography.fontFamily.sansSemiBold,
    },
    goalText: {
        fontSize: Typography.size.sm,
        color: Colors.textSecondary,
        fontFamily: Typography.fontFamily.sans,
    },
    track: {
        backgroundColor: Colors.borderMuted,
        borderRadius: Radius.full,
        overflow: 'hidden',
    },
    fill: {
        borderRadius: Radius.full,
    },
});

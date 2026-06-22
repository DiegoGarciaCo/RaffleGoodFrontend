import React from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import { PrizeTier } from '../../lib/definitions/draw/DrawConfig';
import { Colors, Spacing, Radius, Typography } from '../../theme/colors';

const RANK_COLORS: Record<number, { bg: string; text: string }> = {
    1: { bg: '#FAC775', text: '#633806' },
    2: { bg: '#CECBF6', text: '#3C3489' },
    3: { bg: '#F5C4B3', text: '#712B13' },
};
function rankColor(rank: number) {
    return RANK_COLORS[rank] ?? { bg: Colors.primaryLight, text: Colors.primaryDark };
}

interface PrizeTierEditorProps {
    tiers: PrizeTier[];
    /** when true, every winner shares one prize (single/multiple_equal) */
    sharedPrize: boolean;
    onChangeTier: (rank: number, title: string) => void;
}

export const PrizeTierEditor: React.FC<PrizeTierEditorProps> = ({
    tiers, sharedPrize, onChangeTier,
}) => {
    if (sharedPrize) {
        // One shared prize for all winners
        const tier = tiers[0];
        return (
            <View style={styles.sharedCard}>
                <Text style={styles.sharedLabel}>Prize (same for every winner)</Text>
                <TextInput
                    style={styles.sharedInput}
                    value={tier?.title ?? ''}
                    placeholder="e.g. $50 gift card"
                    placeholderTextColor={Colors.textTertiary}
                    onChangeText={(t) => onChangeTier(1, t)}
                />
            </View>
        );
    }

    return (
        <View style={styles.list}>
            {tiers.map(tier => {
                const rc = rankColor(tier.rank);
                return (
                    <View key={tier.rank} style={styles.row}>
                        <View style={[styles.rankBadge, { backgroundColor: rc.bg }]}>
                            <Text style={[styles.rankText, { color: rc.text }]}>{tier.rank}</Text>
                        </View>
                        <TextInput
                            style={styles.input}
                            value={tier.title}
                            placeholder={placeholderForRank(tier.rank)}
                            placeholderTextColor={Colors.textTertiary}
                            onChangeText={(t) => onChangeTier(tier.rank, t)}
                        />
                    </View>
                );
            })}
        </View>
    );
};

function placeholderForRank(rank: number): string {
    const ord = rank === 1 ? '1st' : rank === 2 ? '2nd' : rank === 3 ? '3rd' : `${rank}th`;
    return `${ord} place prize`;
}

const styles = StyleSheet.create({
    list: { gap: Spacing.sm },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
        backgroundColor: Colors.surface,
        borderWidth: 0.5,
        borderColor: Colors.border,
        borderRadius: Radius.md,
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
    },
    rankBadge: {
        width: 26, height: 26,
        borderRadius: Radius.full,
        alignItems: 'center', justifyContent: 'center',
        flexShrink: 0,
    },
    rankText: {
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sansSemiBold,
    },
    input: {
        flex: 1,
        fontSize: Typography.size.base,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textPrimary,
        paddingVertical: Spacing.sm,
    },
    sharedCard: {
        backgroundColor: Colors.surface,
        borderWidth: 0.5,
        borderColor: Colors.border,
        borderRadius: Radius.lg,
        padding: Spacing.md,
        gap: Spacing.sm,
    },
    sharedLabel: {
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sansMedium,
        color: Colors.textTertiary,
    },
    sharedInput: {
        fontSize: Typography.size.base,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textPrimary,
        paddingVertical: Spacing.xs,
    },
});

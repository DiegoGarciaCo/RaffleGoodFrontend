import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
    useSharedValue, useAnimatedStyle, withTiming, withDelay, Easing,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { DrawWinner } from '../../lib/definitions/draw/DrawResult';
import { nullStr } from '../../lib/definitions/nullValues';
import { Colors, Spacing, Radius, Typography } from '../../theme/colors';

interface WinnerRevealCardProps {
    winner: DrawWinner;
    /** is this the most recently revealed winner (gets emphasis) */
    isLatest?: boolean;
    /** index for stagger on initial mount */
    index?: number;
}

const RANK_COLORS: Record<number, { bg: string; text: string }> = {
    1: { bg: '#FAC775', text: '#633806' },
    2: { bg: '#CECBF6', text: '#3C3489' },
    3: { bg: '#F5C4B3', text: '#712B13' },
};

function rankColor(rank: number) {
    return RANK_COLORS[rank] ?? { bg: Colors.primaryLight, text: Colors.primaryDark };
}

function ordinal(n: number): string {
    const s = ['th', 'st', 'nd', 'rd'];
    const v = n % 100;
    return n + (s[(v - 20) % 10] ?? s[v] ?? s[0]);
}

export const WinnerRevealCard: React.FC<WinnerRevealCardProps> = ({
    winner, isLatest = false, index = 0,
}) => {
    const enter = useSharedValue(0);

    useEffect(() => {
        enter.value = withDelay(
            index * 60,
            withTiming(1, { duration: 360, easing: Easing.out(Easing.cubic) }),
        );
    }, [enter, index]);

    const style = useAnimatedStyle(() => ({
        opacity: enter.value,
        transform: [{ translateY: (1 - enter.value) * 12 }],
    }));

    const rc = rankColor(winner.rank);
    const prizeDesc = nullStr(winner.prize.description);

    return (
        <Animated.View
            style={[
                styles.card,
                isLatest && styles.cardLatest,
                winner.is_current_user && styles.cardMine,
                style,
            ]}
        >
            <View style={[styles.rankBadge, { backgroundColor: rc.bg }]}>
                <Text style={[styles.rankText, { color: rc.text }]}>{winner.rank}</Text>
            </View>

            <View style={styles.info}>
                <View style={styles.ticketRow}>
                    <Text style={styles.ticket}>Ticket #{winner.ticket_number}</Text>
                    <Text style={styles.holder}>{winner.is_current_user ? 'You' : winner.masked_name}</Text>
                </View>
                <Text style={styles.prize} numberOfLines={1}>
                    {ordinal(winner.rank)} place · {winner.prize.title}
                </Text>
                {prizeDesc ? (
                    <Text style={styles.prizeDesc} numberOfLines={1}>{prizeDesc}</Text>
                ) : null}
            </View>

            {winner.is_current_user && (
                <View style={styles.youTag}>
                    <Ionicons name="trophy" size={11} color={Colors.primaryDark} />
                    <Text style={styles.youTagText}>YOU</Text>
                </View>
            )}
        </Animated.View>
    );
};

const styles = StyleSheet.create({
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.md,
        backgroundColor: Colors.surface,
        borderRadius: Radius.lg,
        borderWidth: 0.5,
        borderColor: Colors.border,
        padding: Spacing.md,
    },
    cardLatest: {
        borderWidth: 1.5,
        borderColor: '#FAC775',
        backgroundColor: Colors.warningBg,
    },
    cardMine: {
        borderWidth: 1.5,
        borderColor: Colors.primary,
    },
    rankBadge: {
        width: 30,
        height: 30,
        borderRadius: Radius.full,
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
    },
    rankText: {
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sansSemiBold,
    },
    info: { flex: 1, gap: 2, minWidth: 0 },
    ticketRow: {
        flexDirection: 'row',
        alignItems: 'baseline',
        justifyContent: 'space-between',
    },
    ticket: {
        fontSize: Typography.size.base,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textPrimary,
    },
    holder: {
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textTertiary,
    },
    prize: {
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sansMedium,
        color: Colors.textSecondary,
    },
    prizeDesc: {
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textTertiary,
    },
    youTag: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 3,
        backgroundColor: Colors.primaryBg,
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: Radius.full,
        flexShrink: 0,
    },
    youTagText: {
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.primaryDark,
    },
});

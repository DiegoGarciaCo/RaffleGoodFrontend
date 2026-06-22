import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
    useSharedValue, useAnimatedStyle, withSequence, withTiming, withSpring, Easing,
} from 'react-native-reanimated';
import { DrawWinner } from '../../lib/definitions/draw/DrawResult';
import { Colors, Spacing, Radius, Typography } from '../../theme/colors';

function ordinal(n: number): string {
    const s = ['th', 'st', 'nd', 'rd'];
    const v = n % 100;
    return n + (s[(v - 20) % 10] ?? s[v] ?? s[0]);
}

interface DrawWinnerBannerProps {
    win: DrawWinner;
}

export const DrawWinnerBanner: React.FC<DrawWinnerBannerProps> = ({ win }) => {
    const scale = useSharedValue(0.9);
    const opacity = useSharedValue(0);

    useEffect(() => {
        opacity.value = withTiming(1, { duration: 300 });
        scale.value = withSequence(
            withSpring(1.04, { damping: 8, stiffness: 120 }),
            withTiming(1, { duration: 200, easing: Easing.out(Easing.quad) }),
        );
    }, [win.ticket_number, scale, opacity]);

    const style = useAnimatedStyle(() => ({
        opacity: opacity.value,
        transform: [{ scale: scale.value }],
    }));

    return (
        <Animated.View style={[styles.banner, style]}>
            <Text style={styles.emoji}>🎉</Text>
            <Text style={styles.title}>You won {ordinal(win.rank)} place!</Text>
            <Text style={styles.sub}>
                Ticket #{win.ticket_number} · {win.prize.title}
            </Text>
        </Animated.View>
    );
};

const styles = StyleSheet.create({
    banner: {
        backgroundColor: Colors.warningBg,
        borderWidth: 1.5,
        borderColor: '#FAC775',
        borderRadius: Radius.lg,
        padding: Spacing.lg,
        alignItems: 'center',
        marginHorizontal: Spacing.xl,
    },
    emoji: { fontSize: 32, marginBottom: 4 },
    title: {
        fontSize: Typography.size.lg,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: '#633806',
    },
    sub: {
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sansMedium,
        color: '#854F0B',
        marginTop: 2,
    },
});

import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withRepeat,
    withTiming,
    withSequence,
    Easing,
    cancelAnimation,
    interpolate,
} from 'react-native-reanimated';
import { Colors, Typography, Radius } from '../../theme/colors';

const DRUM_SIZE = 180;
const BALL_SIZE = 30;

interface RaffleDrumProps {
    /** is the drum actively spinning (drawing) */
    spinning: boolean;
    /** ticket numbers to scatter inside the drum (sample of the pool) */
    sampleTickets: number[];
    /** the number that just got drawn — pops out when not spinning */
    drawnNumber?: number | null;
}

/**
 * Visual lottery drum. Tickets tumble while `spinning`. When a number is
 * drawn the drum settles and the drawn ball is emphasized.
 *
 * Animations use only transform/opacity on the UI thread (Reanimated),
 * so it stays smooth. Wrapped in reduced-motion awareness by keeping the
 * idle state static.
 */
export const RaffleDrum: React.FC<RaffleDrumProps> = ({
    spinning,
    sampleTickets,
    drawnNumber,
}) => {
    const rotation = useSharedValue(0);
    const wobble = useSharedValue(0);

    useEffect(() => {
        if (spinning) {
            rotation.value = withRepeat(
                withTiming(360, { duration: 2000, easing: Easing.linear }),
                -1,
                false,
            );
            wobble.value = withRepeat(
                withSequence(
                    withTiming(1, { duration: 400, easing: Easing.inOut(Easing.quad) }),
                    withTiming(-1, { duration: 400, easing: Easing.inOut(Easing.quad) }),
                ),
                -1,
                true,
            );
        } else {
            cancelAnimation(rotation);
            cancelAnimation(wobble);
            // ease the drum to rest
            rotation.value = withTiming(rotation.value % 360 > 180 ? 360 : 0, {
                duration: 600,
                easing: Easing.out(Easing.cubic),
            });
            wobble.value = withTiming(0, { duration: 400 });
        }
    }, [spinning, rotation, wobble]);

    const drumStyle = useAnimatedStyle(() => ({
        transform: [{ rotate: `${rotation.value}deg` }],
    }));

    // Scatter ball positions deterministically around the drum interior
    const balls = sampleTickets.slice(0, 7).map((num, i) => {
        const angle = (i / 7) * Math.PI * 2;
        const radius = DRUM_SIZE * 0.28;
        const cx = DRUM_SIZE / 2 + Math.cos(angle) * radius - BALL_SIZE / 2;
        const cy = DRUM_SIZE / 2 + Math.sin(angle) * radius - BALL_SIZE / 2;
        return { num, cx, cy, i };
    });

    return (
        <View style={styles.wrap}>
            {/* Outer ring */}
            <View style={styles.ring}>
                {/* Rotating interior with tumbling balls */}
                <Animated.View style={[styles.interior, drumStyle]}>
                    {balls.map(({ num, cx, cy, i }) => (
                        <TumblingBall
                            key={`${num}-${i}`}
                            number={num}
                            left={cx}
                            top={cy}
                            index={i}
                            spinning={spinning}
                        />
                    ))}
                </Animated.View>

                {/* Center label / drawn number overlay */}
                <View style={styles.centerOverlay} pointerEvents="none">
                    {!spinning && drawnNumber != null ? (
                        <DrawnBall number={drawnNumber} />
                    ) : (
                        <View style={styles.centerHub}>
                            <Text style={styles.hubText}>
                                {spinning ? 'Drawing…' : 'Ready'}
                            </Text>
                        </View>
                    )}
                </View>
            </View>
        </View>
    );
};

/** A single ticket ball that bobs while the drum spins */
function TumblingBall({
    number, left, top, index, spinning,
}: {
    number: number; left: number; top: number; index: number; spinning: boolean;
}) {
    const bob = useSharedValue(0);

    useEffect(() => {
        if (spinning) {
            bob.value = withRepeat(
                withSequence(
                    withTiming(1, { duration: 300 + index * 40, easing: Easing.inOut(Easing.quad) }),
                    withTiming(0, { duration: 300 + index * 40, easing: Easing.inOut(Easing.quad) }),
                ),
                -1,
                true,
            );
        } else {
            cancelAnimation(bob);
            bob.value = withTiming(0, { duration: 300 });
        }
    }, [spinning, bob, index]);

    const style = useAnimatedStyle(() => {
        const ty = interpolate(bob.value, [0, 1], [0, -6]);
        // counter-rotate the ball so the number stays upright-ish
        return {
            transform: [{ translateY: ty }, { scale: interpolate(bob.value, [0, 1], [1, 1.05]) }],
        };
    });

    return (
        <Animated.View style={[styles.ball, { left, top }, style]}>
            <Text style={styles.ballText}>#{number}</Text>
        </Animated.View>
    );
}

/** The emphasized ball that pops out when a number is drawn */
function DrawnBall({ number }: { number: number }) {
    const scale = useSharedValue(0);
    const opacity = useSharedValue(0);

    useEffect(() => {
        scale.value = withSequence(
            withTiming(1.25, { duration: 350, easing: Easing.out(Easing.back(2)) }),
            withTiming(1, { duration: 200 }),
        );
        opacity.value = withTiming(1, { duration: 250 });
    }, [number, scale, opacity]);

    const style = useAnimatedStyle(() => ({
        opacity: opacity.value,
        transform: [{ scale: scale.value }],
    }));

    return (
        <Animated.View style={[styles.drawnBall, style]}>
            <Text style={styles.drawnBallText}>#{number}</Text>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    wrap: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    ring: {
        width: DRUM_SIZE,
        height: DRUM_SIZE,
        borderRadius: DRUM_SIZE / 2,
        borderWidth: 3,
        borderColor: Colors.primary,
        backgroundColor: Colors.primaryBg,
        overflow: 'hidden',
        alignItems: 'center',
        justifyContent: 'center',
    },
    interior: {
        position: 'absolute',
        width: DRUM_SIZE,
        height: DRUM_SIZE,
    },
    ball: {
        position: 'absolute',
        width: BALL_SIZE,
        height: BALL_SIZE,
        borderRadius: 8,
        backgroundColor: Colors.surface,
        borderWidth: 0.5,
        borderColor: Colors.primaryLight,
        alignItems: 'center',
        justifyContent: 'center',
    },
    ballText: {
        fontSize: 10,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.primaryDark,
    },
    centerOverlay: {
        ...StyleSheet.absoluteFillObject,
        alignItems: 'center',
        justifyContent: 'center',
    },
    centerHub: {
        backgroundColor: 'rgba(255,255,255,0.75)',
        paddingHorizontal: 14,
        paddingVertical: 6,
        borderRadius: Radius.full,
    },
    hubText: {
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.primaryDark,
    },
    drawnBall: {
        width: 64,
        height: 64,
        borderRadius: 16,
        backgroundColor: Colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 3,
        borderColor: Colors.surface,
    },
    drawnBallText: {
        fontSize: Typography.size.lg,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.white,
    },
});

import React from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Image,
    ImageSourcePropType,
} from 'react-native';
import { Colors, Spacing, Radius, Typography } from '../../theme/colors';
import { OrgTag } from '../shared/OrgTag';

export interface MiniRaffleData {
    id: string;
    title: string;
    orgName: string;
    imageSource?: ImageSourcePropType;
    imagePlaceholderColor?: string;
    imageEmoji?: string;
    ticketPrice: number;
    raised: number;
    goal: number;
    daysLeft: number;
}

interface RaffleCardMiniProps {
    raffle: MiniRaffleData;
    onPress?: (id: string) => void;
}

export const RaffleCardMini: React.FC<RaffleCardMiniProps> = ({
    raffle,
    onPress,
}) => {
    const {
        id, title, orgName,
        imageSource, imagePlaceholderColor = Colors.imageBlueBg,
        imageEmoji, ticketPrice, raised, goal, daysLeft,
    } = raffle;

    const percent = Math.min((raised / goal) * 100, 100);

    const urgencyColor =
        daysLeft <= 1 ? Colors.danger :
            daysLeft <= 2 ? Colors.warning :
                Colors.primary;

    const urgencyBg =
        daysLeft <= 1 ? Colors.dangerBg :
            daysLeft <= 2 ? Colors.warningBg :
                Colors.primaryBg;

    return (
        <TouchableOpacity
            style={styles.card}
            onPress={() => onPress?.(id)}
            activeOpacity={0.88}
            accessibilityRole="button"
            accessibilityLabel={`${title} by ${orgName}, $${ticketPrice} per ticket`}
        >
            {/* Image area */}
            <View style={[styles.imageArea, { backgroundColor: imagePlaceholderColor }]}>
                {imageSource ? (
                    <Image source={imageSource} style={StyleSheet.absoluteFillObject} resizeMode="cover" />
                ) : (
                    imageEmoji && <Text style={styles.imageEmoji}>{imageEmoji}</Text>
                )}
            </View>

            {/* Body */}
            <View style={styles.body}>
                <OrgTag name={orgName} verified size="sm" />
                <Text style={styles.title} numberOfLines={2}>{title}</Text>

                {/* Progress bar (no labels) */}
                <View style={styles.progressTrack}>
                    <View style={[styles.progressFill, { width: `${percent}%` }]} />
                </View>

                {/* Footer */}
                <View style={styles.footer}>
                    <Text style={styles.price}>${ticketPrice}</Text>
                    <View style={[styles.urgencyPill, { backgroundColor: urgencyBg }]}>
                        <Text style={[styles.urgencyText, { color: urgencyColor }]}>
                            {daysLeft === 1 ? '1d left' : `${daysLeft}d left`}
                        </Text>
                    </View>
                </View>
            </View>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    card: {
        width: 158,
        backgroundColor: Colors.surface,
        borderRadius: Radius.lg,
        borderWidth: 0.5,
        borderColor: Colors.border,
        overflow: 'hidden',
    },
    imageArea: {
        height: 84,
        alignItems: 'center',
        justifyContent: 'center',
    },
    imageEmoji: {
        fontSize: 32,
    },
    body: {
        padding: Spacing.sm + 2,
        gap: 5,
    },
    title: {
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textPrimary,
        lineHeight: 17,
    },
    progressTrack: {
        height: 4,
        backgroundColor: Colors.borderMuted,
        borderRadius: Radius.full,
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
        backgroundColor: Colors.primary,
        borderRadius: Radius.full,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    price: {
        fontSize: Typography.size.md,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textPrimary,
    },
    urgencyPill: {
        paddingHorizontal: 7,
        paddingVertical: 2,
        borderRadius: Radius.full,
    },
    urgencyText: {
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sansMedium,
    },
});

import React from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    ImageBackground,
    Image,
    ImageSourcePropType,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Radius, Typography } from '../../theme/colors';
import { ProgressBar } from '../shared/ProgressBar';
import { LivePill } from '../shared/LivePill';
import { OrgTag } from '../shared/OrgTag';
import { Badge } from '../shared/Badge';

export interface FeaturedRaffleData {
    id: string;
    title: string;
    orgName: string;
    orgVerified?: boolean;
    imageSource?: ImageSourcePropType;
    imagePlaceholderColor?: string;
    imageEmoji?: string;
    topPrize?: string;
    raised: number;
    goal: number;
    ticketPrice: number;
    ticketsSold: number;
    daysLeft: number;
    isLive?: boolean;
}

interface FeaturedRaffleCardProps {
    raffle: FeaturedRaffleData;
    onPress?: (id: string) => void;
    onEnterPress?: (id: string) => void;
}

export const FeaturedRaffleCard: React.FC<FeaturedRaffleCardProps> = ({
    raffle,
    onPress,
    onEnterPress,
}) => {
    const {
        id, title, orgName, orgVerified = true,
        imageSource, imagePlaceholderColor = Colors.primaryLight,
        imageEmoji, topPrize, raised, goal,
        ticketPrice, ticketsSold, daysLeft, isLive = true,
    } = raffle;

    return (
        <TouchableOpacity
            style={styles.card}
            activeOpacity={0.93}
            onPress={() => onPress?.(id)}
            accessibilityRole="button"
            accessibilityLabel={`${title} by ${orgName}`}
        >
            {/* Image area */}
            <View style={[styles.imageArea, { backgroundColor: imagePlaceholderColor }]}>
                {imageSource ? (
                    <Image source={imageSource} style={StyleSheet.absoluteFillObject} resizeMode="cover" />
                ) : (
                    imageEmoji && (
                        <Text style={styles.imageEmoji}>{imageEmoji}</Text>
                    )
                )}

                {/* Top right: live indicator */}
                {isLive && (
                    <View style={styles.liveWrap}>
                        <LivePill />
                    </View>
                )}

                {/* Bottom left: prize badge */}
                {topPrize && (
                    <View style={styles.prizeWrap}>
                        <Badge
                            label={`Top prize: ${topPrize}`}
                            variant="prize"
                            icon={<Ionicons name="trophy-outline" size={12} color={Colors.primaryDark} />}
                        />
                    </View>
                )}
            </View>

            {/* Card body */}
            <View style={styles.body}>
                <OrgTag name={orgName} verified={orgVerified} />

                <Text style={styles.title} numberOfLines={2}>
                    {title}
                </Text>

                <ProgressBar raised={raised} goal={goal} showLabels />

                <View style={styles.footer}>
                    <View>
                        <Text style={styles.priceRow}>
                            <Text style={styles.price}>${ticketPrice}</Text>
                            <Text style={styles.perTicket}> / ticket</Text>
                        </Text>
                        <Text style={styles.meta}>
                            {daysLeft === 1 ? '1 day' : `${daysLeft} days`} left ·{' '}
                            {ticketsSold.toLocaleString()} tickets sold
                        </Text>
                    </View>

                    <TouchableOpacity
                        style={styles.ctaButton}
                        onPress={() => onEnterPress?.(id)}
                        activeOpacity={0.8}
                        accessibilityRole="button"
                        accessibilityLabel={`Enter raffle for ${title}`}
                    >
                        <Text style={styles.ctaText}>Enter →</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: Colors.surface,
        borderRadius: Radius.xl,
        borderWidth: 0.5,
        borderColor: Colors.border,
        overflow: 'hidden',
        marginHorizontal: Spacing.xl,
    },
    imageArea: {
        height: 148,
        justifyContent: 'flex-end',
        padding: Spacing.md,
    },
    imageEmoji: {
        position: 'absolute',
        top: 12,
        left: 16,
        fontSize: 44,
    },
    liveWrap: {
        position: 'absolute',
        top: Spacing.md,
        right: Spacing.md,
    },
    prizeWrap: {
        alignSelf: 'flex-start',
    },
    body: {
        padding: Spacing.md,
        gap: Spacing.sm,
    },
    title: {
        fontSize: Typography.size.lg,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textPrimary,
        lineHeight: 22,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 2,
    },
    priceRow: {
        fontSize: Typography.size.base,
    },
    price: {
        fontSize: Typography.size.lg,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textPrimary,
    },
    perTicket: {
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textSecondary,
    },
    meta: {
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textTertiary,
        marginTop: 2,
    },
    ctaButton: {
        backgroundColor: Colors.primary,
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.sm,
        borderRadius: Radius.full,
    },
    ctaText: {
        fontSize: Typography.size.md,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.white,
    },
});

import React from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Image,
    ImageSourcePropType,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Radius, Typography } from '../../theme/colors';
import { OrgTag } from '../shared/OrgTag';

export interface SuggestedRaffleData {
    id: string;
    title: string;
    orgName: string;
    orgVerified?: boolean;
    imageSource?: ImageSourcePropType;
    imagePlaceholderColor?: string;
    imageEmoji?: string;
    raised: number;
    goal: number;
    ticketPrice: number;
    ticketsSold: number;
    daysLeft: number;
    isRecommended?: boolean;
    categoryEmoji?: string;
    categoryLabel?: string;
}

interface SuggestedFeedCardProps {
    raffle: SuggestedRaffleData;
    onPress?: (id: string) => void;
    onEnterPress?: (id: string) => void;
    onSavePress?: (id: string) => void;
    saved?: boolean;
}

export const SuggestedFeedCard: React.FC<SuggestedFeedCardProps> = ({
    raffle,
    onPress,
    onEnterPress,
    onSavePress,
    saved = false,
}) => {
    const {
        id, title, orgName, orgVerified = true,
        imageSource, imagePlaceholderColor = Colors.primaryLight,
        imageEmoji, raised, goal, ticketPrice,
        ticketsSold, daysLeft, isRecommended = false,
        categoryEmoji, categoryLabel,
    } = raffle;

    const percent = Math.min((raised / goal) * 100, 100);
    const formattedRaised = raised >= 1000
        ? `$${(raised / 1000).toFixed(1)}k`
        : `$${raised}`;
    const formattedGoal = goal >= 1000
        ? `$${(goal / 1000).toFixed(0)}k`
        : `$${goal}`;

    return (
        <TouchableOpacity
            style={[styles.card, isRecommended && styles.cardRecommended]}
            onPress={() => onPress?.(id)}
            activeOpacity={0.92}
            accessibilityRole="button"
            accessibilityLabel={`${title} by ${orgName}`}
        >
            {isRecommended && (
                <View style={styles.recommendedBanner}>
                    <Ionicons name="sparkles" size={11} color={Colors.primaryDark} />
                    <Text style={styles.recommendedText}>Recommended for you</Text>
                </View>
            )}

            <View style={styles.body}>
                {/* Image */}
                <View style={[styles.imageBox, { backgroundColor: imagePlaceholderColor }]}>
                    {imageSource
                        ? <Image source={imageSource} style={styles.image} resizeMode="cover" />
                        : imageEmoji && <Text style={styles.imageEmoji}>{imageEmoji}</Text>
                    }
                </View>

                {/* Content */}
                <View style={styles.content}>
                    {categoryLabel && (
                        <Text style={styles.category}>
                            {categoryEmoji ? `${categoryEmoji} ` : ''}{categoryLabel}
                        </Text>
                    )}
                    <OrgTag name={orgName} verified={orgVerified} size="sm" />
                    <Text style={styles.title} numberOfLines={2}>{title}</Text>

                    {/* Progress */}
                    <View style={styles.progressWrap}>
                        <View style={styles.track}>
                            <View style={[styles.fill, { width: `${percent}%` as any }]} />
                        </View>
                        <Text style={styles.progressLabel}>
                            {formattedRaised} of {formattedGoal}
                        </Text>
                    </View>

                    {/* Footer */}
                    <View style={styles.footer}>
                        <View>
                            <Text style={styles.price}>${ticketPrice}<Text style={styles.perTicket}> / ticket</Text></Text>
                            <Text style={styles.meta}>
                                {daysLeft === 1 ? '1 day' : `${daysLeft} days`} left · {ticketsSold.toLocaleString()} sold
                            </Text>
                        </View>
                        <View style={styles.actions}>
                            <TouchableOpacity
                                style={styles.saveBtn}
                                onPress={() => onSavePress?.(id)}
                                accessibilityLabel={saved ? 'Unsave' : 'Save raffle'}
                            >
                                <Ionicons
                                    name={saved ? 'heart' : 'heart-outline'}
                                    size={18}
                                    color={saved ? Colors.danger : Colors.textTertiary}
                                />
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={styles.enterBtn}
                                onPress={() => onEnterPress?.(id)}
                                activeOpacity={0.8}
                            >
                                <Text style={styles.enterText}>Enter →</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </View>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: Colors.surface,
        borderRadius: Radius.lg,
        borderWidth: 0.5,
        borderColor: Colors.border,
        marginHorizontal: Spacing.xl,
        marginBottom: Spacing.md,
        overflow: 'hidden',
    },
    cardRecommended: {
        borderColor: Colors.primary,
        borderWidth: 1,
    },
    recommendedBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: Colors.primaryBg,
        paddingHorizontal: Spacing.md,
        paddingVertical: 5,
        borderBottomWidth: 0.5,
        borderBottomColor: Colors.primaryLight,
    },
    recommendedText: {
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.primaryDark,
    },
    body: {
        flexDirection: 'row',
        padding: Spacing.md,
        gap: Spacing.md,
    },
    imageBox: {
        width: 88,
        height: 88,
        borderRadius: Radius.md,
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
    },
    image: {
        width: '100%',
        height: '100%',
        borderRadius: Radius.md,
    },
    imageEmoji: {
        fontSize: 34,
    },
    content: {
        flex: 1,
        gap: 3,
    },
    category: {
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sansMedium,
        color: Colors.textTertiary,
    },
    title: {
        fontSize: Typography.size.md,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textPrimary,
        lineHeight: 18,
    },
    progressWrap: {
        gap: 3,
        marginTop: 2,
    },
    track: {
        height: 4,
        backgroundColor: Colors.borderMuted,
        borderRadius: Radius.full,
        overflow: 'hidden',
    },
    fill: {
        height: '100%',
        backgroundColor: Colors.primary,
        borderRadius: Radius.full,
    },
    progressLabel: {
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textTertiary,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        marginTop: 2,
    },
    price: {
        fontSize: Typography.size.md,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textPrimary,
    },
    perTicket: {
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textSecondary,
    },
    meta: {
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textTertiary,
        marginTop: 1,
    },
    actions: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
    },
    saveBtn: {
        width: 32,
        height: 32,
        borderRadius: Radius.full,
        backgroundColor: Colors.background,
        borderWidth: 0.5,
        borderColor: Colors.border,
        alignItems: 'center',
        justifyContent: 'center',
    },
    enterBtn: {
        backgroundColor: Colors.primary,
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm - 1,
        borderRadius: Radius.full,
    },
    enterText: {
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.white,
    },
});

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NonprofitListItem } from '../../lib/definitions/nonprofits/Nonprofit';
import { nullStr } from '../../lib/definitions/nullValues';
import { formatRaised } from '../../utils/nonprofitHelpers';
import { NonprofitAvatar } from './NonprofitAvatar';
import { CategoryTag } from './CategoryTag';
import { FollowButton } from './FollowButton';
import { Colors, Spacing, Radius, Typography } from '../../theme/colors';

interface NonprofitListCardProps {
    nonprofit: NonprofitListItem;
    onPress?: (id: string) => void;
    onFollowToggle?: (id: string, following: boolean) => void;
}

export const NonprofitListCard: React.FC<NonprofitListCardProps> = ({
    nonprofit,
    onPress,
    onFollowToggle,
}) => {
    const {
        id, name, ein, is_verified, is_following,
        active_raffles, total_raised, follower_count, categories,
    } = nonprofit;

    const einStr = nullStr(ein);

    const meta = [
        active_raffles > 0
            ? `${active_raffles} active raffle${active_raffles !== 1 ? 's' : ''}`
            : 'No active raffles',
        total_raised > 0 ? `${formatRaised(total_raised)} raised` : null,
    ].filter(Boolean).join(' · ');

    return (
        <TouchableOpacity
            style={styles.card}
            onPress={() => onPress?.(id)}
            activeOpacity={0.88}
            accessibilityRole="button"
            accessibilityLabel={`${name}, ${meta}`}
        >
            <NonprofitAvatar name={name} image={nonprofit.image} size={48} radius={10} />

            <View style={styles.body}>
                {/* Name + verified */}
                <View style={styles.nameRow}>
                    {is_verified && (
                        <Ionicons name="checkmark-circle" size={13} color={Colors.primary} />
                    )}
                    <Text style={styles.name} numberOfLines={1}>{name}</Text>
                </View>

                {/* Meta line */}
                <Text style={styles.meta} numberOfLines={1}>{meta}</Text>

                {/* Tags row */}
                <View style={styles.tagsRow}>
                    {categories.slice(0, 2).map((cat) => (
                        <CategoryTag key={cat} category={cat} size="sm" />
                    ))}
                    {is_verified && (
                        <View style={styles.einPill}>
                            <Text style={styles.einText}>
                                {einStr ? `EIN ${einStr}` : '501(c)(3)'}
                            </Text>
                        </View>
                    )}
                </View>
            </View>

            <FollowButton
                initialFollowing={is_following}
                onToggle={(following) => onFollowToggle?.(id, following)}
                size="sm"
            />
        </TouchableOpacity>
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
    body: { flex: 1, gap: 3, minWidth: 0 },
    nameRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    name: {
        fontSize: Typography.size.base,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textPrimary,
        flex: 1,
    },
    meta: {
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textTertiary,
    },
    tagsRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 4,
        marginTop: 2,
    },
    einPill: {
        backgroundColor: Colors.infoBg,
        paddingHorizontal: 7,
        paddingVertical: 3,
        borderRadius: Radius.full,
    },
    einText: {
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sansMedium,
        color: Colors.info,
    },
});

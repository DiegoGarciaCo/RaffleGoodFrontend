import React from 'react';
import {
    View, Text, TouchableOpacity,
    StyleSheet, Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { UserTicket } from '../../lib/definitions/tickets/UserTicket';
import { nullTime } from '../../lib/definitions/nullValues';
import { Colors, Spacing, Radius, Typography } from '../../theme/colors';

interface WonTicketCardProps {
    ticket: UserTicket;
    onPress: (raffleId: string) => void;
    onClaimPrize: (purchaseId: string) => void;
}

export const WonTicketCard: React.FC<WonTicketCardProps> = ({
    ticket, onPress, onClaimPrize,
}) => {
    const {
        purchase_id, raffle_id, raffle_title, org_name,
        quantity, total_paid, drawn_at,
        image_urls, placeholder_color = Colors.imageAmberBg,
        placeholder_emoji = '🏆',
        prize_claimed,
    } = ticket;

    const drawnDate = nullTime(drawn_at)?.toLocaleDateString('en-US', {
        month: 'long', day: 'numeric', year: 'numeric',
    }) ?? 'Recently';

    // Prize from attributes — you can pass this through UserTicket
    // or derive from raffle attributes when the backend is ready
    const prize = (ticket as any).prize_description ?? null;

    return (
        <TouchableOpacity
            style={styles.card}
            onPress={() => onPress(raffle_id)}
            activeOpacity={0.92}
            accessibilityRole="button"
            accessibilityLabel={`Won: ${raffle_title}`}
        >
            {/* Winner banner */}
            <View style={styles.banner}>
                <Ionicons name="trophy" size={15} color={Colors.warning} />
                <Text style={styles.bannerText}>
                    Winner · drawn {drawnDate}
                </Text>
                {prize_claimed && (
                    <View style={styles.claimedBadge}>
                        <Ionicons name="checkmark-circle" size={12} color={Colors.primary} />
                        <Text style={styles.claimedText}>Claimed</Text>
                    </View>
                )}
            </View>

            {/* Image + content */}
            <View style={styles.body}>
                <View style={[styles.imgBox, { backgroundColor: placeholder_color }]}>
                    {image_urls.length > 0
                        ? <Image source={{ uri: image_urls[0] }} style={styles.img} resizeMode="cover" />
                        : <Text style={styles.emoji}>{placeholder_emoji}</Text>
                    }
                </View>

                <View style={styles.content}>
                    <Text style={styles.title} numberOfLines={2}>{raffle_title}</Text>
                    {prize && (
                        <Text style={styles.prize} numberOfLines={1}>Prize: {prize}</Text>
                    )}
                    <Text style={styles.meta}>
                        {org_name} · {quantity} ticket{quantity !== 1 ? 's' : ''} · ${total_paid % 1 === 0 ? total_paid : total_paid.toFixed(2)} spent
                    </Text>
                </View>
            </View>

            {/* Separator */}
            <View style={styles.separator} />

            {/* CTA or claimed state */}
            {!prize_claimed ? (
                <TouchableOpacity
                    style={styles.claimBtn}
                    onPress={() => onClaimPrize(purchase_id)}
                    activeOpacity={0.85}
                >
                    <Ionicons name="gift-outline" size={16} color={Colors.white} />
                    <Text style={styles.claimBtnText}>Claim your prize</Text>
                    <Ionicons name="arrow-forward" size={14} color={Colors.white} />
                </TouchableOpacity>
            ) : (
                <View style={styles.claimedConfirm}>
                    <Ionicons name="checkmark-circle" size={16} color={Colors.primary} />
                    <Text style={styles.claimedConfirmText}>Prize claimed — the org will be in touch</Text>
                </View>
            )}
        </TouchableOpacity>
    );
};

const AMBER_BORDER = '#FAC775';

const styles = StyleSheet.create({
    card: {
        backgroundColor: Colors.surface,
        borderRadius: Radius.lg,
        borderWidth: 1.5,
        borderColor: AMBER_BORDER,
        overflow: 'hidden',
    },
    banner: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
        backgroundColor: Colors.warningBg,
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
        borderBottomWidth: 0.5,
        borderBottomColor: AMBER_BORDER,
    },
    bannerText: {
        flex: 1,
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.warning,
    },
    claimedBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 3,
        backgroundColor: Colors.primaryBg,
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: Radius.full,
    },
    claimedText: {
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.primaryDark,
    },
    body: {
        flexDirection: 'row',
        gap: Spacing.md,
        padding: Spacing.md,
    },
    imgBox: {
        width: 72, height: 72,
        borderRadius: Radius.md,
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
    },
    img: { width: '100%', height: '100%', borderRadius: Radius.md },
    emoji: { fontSize: 28 },
    content: { flex: 1, gap: 3 },
    title: {
        fontSize: Typography.size.base,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textPrimary,
        lineHeight: 20,
    },
    prize: {
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sansMedium,
        color: Colors.warning,
    },
    meta: {
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textTertiary,
    },
    separator: {
        height: 0.5,
        backgroundColor: Colors.borderMuted,
        marginHorizontal: Spacing.md,
    },
    claimBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: Spacing.sm,
        backgroundColor: Colors.warning,
        marginHorizontal: Spacing.md,
        marginTop: Spacing.sm,
        marginBottom: Spacing.md,
        paddingVertical: Spacing.md,
        paddingHorizontal: Spacing.lg,
        borderRadius: Radius.lg,
    },
    claimBtnText: {
        fontSize: Typography.size.base,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.white,
    },
    claimedConfirm: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: Spacing.sm,
        paddingVertical: Spacing.md,
        paddingHorizontal: Spacing.md,
        marginBottom: Spacing.xs,
    },
    claimedConfirmText: {
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sansMedium,
        color: Colors.primary,
    },
});

import React from 'react';
import {
    View, Text, TouchableOpacity,
    StyleSheet, Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { UserTicket } from '../../lib/definitions/tickets/UserTicket';
import { nullTime } from '../../lib/definitions/nullValues';
import { Colors, Spacing, Radius, Typography } from '../../theme/colors';

interface PastTicketCardProps {
    ticket: UserTicket;
    onPress: (raffleId: string) => void;
}

export const PastTicketCard: React.FC<PastTicketCardProps> = ({ ticket, onPress }) => {
    const {
        raffle_id, raffle_title, org_name, quantity,
        total_paid, drawn_at, is_winner,
        image_urls, placeholder_color = Colors.background,
        placeholder_emoji = '🎟️',
    } = ticket;

    const drawnDate = nullTime(drawn_at)?.toLocaleDateString('en-US', {
        month: 'short', day: 'numeric', year: 'numeric',
    }) ?? 'Completed';

    return (
        <TouchableOpacity
            style={[styles.card, is_winner && styles.cardWon]}
            onPress={() => onPress(raffle_id)}
            activeOpacity={0.85}
            accessibilityRole="button"
        >
            {/* Image */}
            <View style={[styles.imgBox, { backgroundColor: placeholder_color }]}>
                {image_urls.length > 0
                    ? <Image source={{ uri: image_urls[0] }} style={styles.img} resizeMode="cover" />
                    : <Text style={styles.emoji}>{placeholder_emoji}</Text>
                }
            </View>

            {/* Info */}
            <View style={styles.info}>
                <Text style={styles.title} numberOfLines={2}>{raffle_title}</Text>
                <Text style={styles.meta}>
                    {org_name} · {quantity} ticket{quantity !== 1 ? 's' : ''} · ${total_paid % 1 === 0 ? total_paid : total_paid.toFixed(2)}
                </Text>
                <Text style={styles.date}>Drawn {drawnDate}</Text>
            </View>

            {/* Result */}
            <View style={styles.result}>
                {is_winner ? (
                    <View style={styles.wonResult}>
                        <Ionicons name="trophy" size={14} color={Colors.warning} />
                        <Text style={styles.wonText}>Won</Text>
                    </View>
                ) : (
                    <Text style={styles.notWonText}>Not won</Text>
                )}
                <Ionicons name="chevron-forward" size={14} color={Colors.textTertiary} style={{ marginTop: 2 }} />
            </View>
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
        opacity: 0.85,
    },
    cardWon: {
        borderColor: '#FAC775',
        opacity: 1,
    },
    imgBox: {
        width: 48, height: 48,
        borderRadius: Radius.md,
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
    },
    img: {
        width: '100%', height: '100%',
        borderRadius: Radius.md,
    },
    emoji: { fontSize: 20 },
    info: {
        flex: 1,
        gap: 2,
        minWidth: 0,
    },
    title: {
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textSecondary,
        lineHeight: 17,
    },
    meta: {
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textTertiary,
    },
    date: {
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textTertiary,
    },
    result: {
        alignItems: 'center',
        gap: 4,
        flexShrink: 0,
    },
    wonResult: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 3,
    },
    wonText: {
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.warning,
    },
    notWonText: {
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textTertiary,
    },
});

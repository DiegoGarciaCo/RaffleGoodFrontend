import React from 'react';
import {
    View, Text, TouchableOpacity,
    StyleSheet, Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { UserTicket } from '../../lib/definitions/tickets/UserTicket';
import { TicketCountdown } from './TicketCountdown';
import { Colors, Spacing, Radius, Typography } from '../../theme/colors';

interface ActiveTicketCardProps {
    ticket: UserTicket;
    onPress: (raffleId: string) => void;
    onAddMore: (raffleId: string) => void;
}

export const ActiveTicketCard: React.FC<ActiveTicketCardProps> = ({
    ticket, onPress, onAddMore,
}) => {
    const {
        raffle_id, raffle_title, raffle_status, org_name,
        quantity, ticket_numbers, total_paid, purchased_at,
        image_urls, placeholder_color = Colors.primaryLight,
        placeholder_emoji = '🎟️', draw_at,
    } = ticket;

    const isDrawing = raffle_status === 'drawing';
    const purchaseDate = new Date(purchased_at).toLocaleDateString('en-US', {
        month: 'short', day: 'numeric',
    });

    return (
        <TouchableOpacity
            style={styles.card}
            onPress={() => onPress(raffle_id)}
            activeOpacity={0.9}
            accessibilityRole="button"
            accessibilityLabel={`${raffle_title} — ${quantity} tickets`}
        >
            {/* Image */}
            <View style={[styles.imgArea, { backgroundColor: placeholder_color }]}>
                {image_urls.length > 0
                    ? <Image source={{ uri: image_urls[0] }} style={StyleSheet.absoluteFillObject} resizeMode="cover" />
                    : <Text style={styles.emoji}>{placeholder_emoji}</Text>
                }
                {/* Status pill */}
                {isDrawing ? (
                    <View style={[styles.statusPill, styles.drawingPill]}>
                        <Ionicons name="shuffle-outline" size={11} color={Colors.warning} />
                        <Text style={[styles.statusText, { color: Colors.warning }]}>Drawing…</Text>
                    </View>
                ) : (
                    <View style={[styles.statusPill, styles.livePill]}>
                        <View style={styles.liveDot} />
                        <Text style={[styles.statusText, { color: Colors.white }]}>Live</Text>
                    </View>
                )}
            </View>

            {/* Body */}
            <View style={styles.body}>
                {/* Title + org */}
                <Text style={styles.title} numberOfLines={2}>{raffle_title}</Text>
                <Text style={styles.org}>{org_name} · purchased {purchaseDate}</Text>

                {/* Ticket numbers */}
                {ticket_numbers.length > 0 && (
                    <View style={styles.ticketNumsRow}>
                        <Ionicons name="ticket-outline" size={12} color={Colors.textTertiary} />
                        <Text style={styles.ticketNums} numberOfLines={1}>
                            #{ticket_numbers.slice(0, 4).join(', #')}
                            {ticket_numbers.length > 4 ? ` +${ticket_numbers.length - 4} more` : ''}
                        </Text>
                    </View>
                )}

                {/* Footer: qty + add more + cost */}
                <View style={styles.footer}>
                    <View style={styles.qtyBadge}>
                        <Text style={styles.qtyText}>
                            {quantity} ticket{quantity !== 1 ? 's' : ''}
                        </Text>
                    </View>
                    <Text style={styles.spent}>${total_paid % 1 === 0 ? total_paid : total_paid.toFixed(2)} spent</Text>
                    {!isDrawing && (
                        <TouchableOpacity
                            style={styles.addMoreBtn}
                            onPress={() => onAddMore(raffle_id)}
                            activeOpacity={0.75}
                            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                        >
                            <Ionicons name="add" size={13} color={Colors.primary} />
                            <Text style={styles.addMoreText}>Add more</Text>
                        </TouchableOpacity>
                    )}
                </View>
            </View>

            {/* Countdown strip */}
            <TicketCountdown drawAt={draw_at} />
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: Colors.surface,
        borderRadius: Radius.lg,
        borderWidth: 0.5,
        borderColor: Colors.border,
        overflow: 'hidden',
    },
    imgArea: {
        height: 80,
        alignItems: 'center',
        justifyContent: 'center',
    },
    emoji: { fontSize: 30 },
    statusPill: {
        position: 'absolute',
        top: 8, right: 8,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: Radius.full,
    },
    livePill: { backgroundColor: Colors.danger },
    drawingPill: { backgroundColor: Colors.warningBg, borderWidth: 0.5, borderColor: '#FAC775' },
    liveDot: {
        width: 5, height: 5,
        borderRadius: Radius.full,
        backgroundColor: Colors.white,
    },
    statusText: {
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sansSemiBold,
    },
    body: {
        padding: Spacing.md,
        gap: 4,
    },
    title: {
        fontSize: Typography.size.base,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textPrimary,
        lineHeight: 20,
    },
    org: {
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textTertiary,
    },
    ticketNumsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        marginTop: 2,
    },
    ticketNums: {
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sansMedium,
        color: Colors.textSecondary,
        flex: 1,
    },
    footer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
        marginTop: 4,
    },
    qtyBadge: {
        backgroundColor: Colors.background,
        borderWidth: 0.5,
        borderColor: Colors.border,
        borderRadius: Radius.full,
        paddingHorizontal: Spacing.sm,
        paddingVertical: 3,
    },
    qtyText: {
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textPrimary,
    },
    spent: {
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textTertiary,
        flex: 1,
    },
    addMoreBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 3,
        borderWidth: 0.5,
        borderColor: Colors.primary,
        borderRadius: Radius.full,
        paddingHorizontal: Spacing.sm,
        paddingVertical: 4,
    },
    addMoreText: {
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.primary,
    },
});

import React from 'react';
import {
    View, Text, TouchableOpacity, StyleSheet, Image,
} from 'react-native';
import { Colors, Spacing, Radius, Typography } from '../../theme/colors';

export interface RaffleSearchResult {
    id: string;
    title: string;
    org_name: string;
    org_verified?: boolean;
    ticket_price: number;
    tickets_sold: number;
    max_tickets?: number;
    raised: number;
    goal: number;
    days_left: number;
    image_url?: string;
    placeholder_color?: string;
    placeholder_emoji?: string;
    category?: string;
}

interface RaffleSearchCardProps {
    raffle: RaffleSearchResult;
    onPress?: (id: string) => void;
}

export const RaffleSearchCard: React.FC<RaffleSearchCardProps> = ({ raffle, onPress }) => {
    const {
        id, title, org_name, ticket_price, raised, goal,
        days_left, image_url, placeholder_color = Colors.primaryLight,
        placeholder_emoji = '🎟️',
    } = raffle;

    const percent = Math.min((raised / goal) * 100, 100);
    const urgencyColor = days_left <= 1 ? Colors.danger : days_left <= 3 ? Colors.warning : Colors.textTertiary;

    return (
        <TouchableOpacity
            style={styles.card}
            onPress={() => onPress?.(id)}
            activeOpacity={0.88}
            accessibilityRole="button"
        >
            {/* Image */}
            <View style={[styles.imgBox, { backgroundColor: placeholder_color }]}>
                {image_url
                    ? <Image source={{ uri: image_url }} style={styles.img} resizeMode="cover" />
                    : <Text style={styles.emoji}>{placeholder_emoji}</Text>
                }
            </View>

            {/* Content */}
            <View style={styles.content}>
                <Text style={styles.org} numberOfLines={1}>{org_name}</Text>
                <Text style={styles.title} numberOfLines={2}>{title}</Text>

                <View style={styles.track}>
                    <View style={[styles.fill, { width: `${percent}%` as any }]} />
                </View>

                <View style={styles.footer}>
                    <Text style={styles.price}>${ticket_price}<Text style={styles.perTicket}> / ticket</Text></Text>
                    <Text style={[styles.days, { color: urgencyColor }]}>
                        {days_left === 1 ? '1 day left' : `${days_left} days left`}
                    </Text>
                </View>
            </View>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    card: {
        flexDirection: 'row',
        backgroundColor: Colors.surface,
        borderRadius: Radius.lg,
        borderWidth: 0.5,
        borderColor: Colors.border,
        overflow: 'hidden',
    },
    imgBox: {
        width: 84,
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
    },
    img: { width: 84, height: '100%' as any },
    emoji: { fontSize: 28 },
    content: { flex: 1, padding: Spacing.md, gap: 3 },
    org: {
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sansMedium,
        color: Colors.primary,
    },
    title: {
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textPrimary,
        lineHeight: 17,
    },
    track: {
        height: 3,
        backgroundColor: Colors.borderMuted,
        borderRadius: Radius.full,
        overflow: 'hidden',
        marginTop: 2,
    },
    fill: {
        height: '100%',
        backgroundColor: Colors.primary,
        borderRadius: Radius.full,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 2,
    },
    price: {
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textPrimary,
    },
    perTicket: {
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textTertiary,
    },
    days: {
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sansMedium,
    },
}); 

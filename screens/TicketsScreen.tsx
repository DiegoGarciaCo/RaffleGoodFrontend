import React, { useState, useCallback, useEffect } from 'react';
import {
    View, Text, FlatList, StyleSheet,
    TouchableOpacity, ActivityIndicator,
    RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import {
    UserTicket, UserTicketsResponse, UserTicketStats,
} from '../lib/definitions/tickets/UserTicket';
import { ActiveTicketCard } from '../components/tickets/ActiveTicketCard';
import { WonTicketCard } from '../components/tickets/WonTicketCard';
import { PastTicketCard } from '../components/tickets/PastTicketCard';
import { TicketStatsRow } from '../components/tickets/TicketStatsRow';
import { Colors, Spacing, Radius, Typography } from '../theme/colors';

// ─── Tab type ─────────────────────────────────────────────────────────────────

type TicketTab = 'active' | 'won' | 'past';

// ─── Mock data ────────────────────────────────────────────────────────────────
// TODO: replace with GET /users/me/tickets

const MOCK_RESPONSE: UserTicketsResponse = {
    stats: {
        total_tickets_purchased: 17,
        total_spent: 86,
        total_raffles_entered: 8,
        total_wins: 2,
        active_count: 3,
    },
    active: [
        {
            purchase_id: 'pur-001',
            raffle_id: 'r-001',
            raffle_title: 'Coastal Cleanup & Reef Restoration Fund',
            raffle_status: 'active',
            org_name: 'Ocean Rescue Alliance',
            org_id: 'o-001',
            quantity: 3,
            total_paid: 15,
            ticket_price: 5,
            purchased_at: '2026-05-28T10:00:00Z',
            image_urls: [],
            placeholder_color: '#9FE1CB',
            placeholder_emoji: '🌊',
            draw_at: { Time: new Date(Date.now() + 2.6 * 86400000).toISOString(), Valid: true },
            drawn_at: { Time: '', Valid: false },
            is_winner: false,
            prize_claimed: false,
            prize_claimed_at: { Time: '', Valid: false },
            ticket_numbers: [142, 143, 144],
        },
        {
            purchase_id: 'pur-002',
            raffle_id: 'r-002',
            raffle_title: 'Studio Art Kit + Mentorship Workshop',
            raffle_status: 'active',
            org_name: 'ArtReach Foundation',
            org_id: 'o-002',
            quantity: 2,
            total_paid: 6,
            ticket_price: 3,
            purchased_at: '2026-05-27T14:30:00Z',
            image_urls: [],
            placeholder_color: '#B5D4F4',
            placeholder_emoji: '🎨',
            draw_at: { Time: new Date(Date.now() + 0.35 * 86400000).toISOString(), Valid: true },
            drawn_at: { Time: '', Valid: false },
            is_winner: false,
            prize_claimed: false,
            prize_claimed_at: { Time: '', Valid: false },
            ticket_numbers: [88, 89],
        },
        {
            purchase_id: 'pur-003',
            raffle_id: 'r-003',
            raffle_title: 'Pet Care Bundle + Free Vet Visit',
            raffle_status: 'drawing',
            org_name: 'Paws & Hope Shelter',
            org_id: 'o-003',
            quantity: 1,
            total_paid: 10,
            ticket_price: 10,
            purchased_at: '2026-05-26T09:15:00Z',
            image_urls: [],
            placeholder_color: '#FAC775',
            placeholder_emoji: '🐕',
            draw_at: { Time: new Date(Date.now() - 1800000).toISOString(), Valid: true },
            drawn_at: { Time: '', Valid: false },
            is_winner: false,
            prize_claimed: false,
            prize_claimed_at: { Time: '', Valid: false },
            ticket_numbers: [317],
        },
    ],
    won: [
        {
            purchase_id: 'pur-004',
            raffle_id: 'r-old-001',
            raffle_title: 'Reef Restoration Raffle 2025',
            raffle_status: 'completed',
            org_name: 'Ocean Rescue Alliance',
            org_id: 'o-001',
            quantity: 3,
            total_paid: 15,
            ticket_price: 5,
            purchased_at: '2026-01-10T10:00:00Z',
            image_urls: [],
            placeholder_color: '#9FE1CB',
            placeholder_emoji: '🪸',
            draw_at: { Time: '2026-06-01T20:00:00Z', Valid: true },
            drawn_at: { Time: '2026-06-01T20:05:33Z', Valid: true },
            is_winner: true,
            prize_claimed: false,
            prize_claimed_at: { Time: '', Valid: false },
            ticket_numbers: [42, 43, 44],
        },
    ],
    past: [
        {
            purchase_id: 'pur-005',
            raffle_id: 'r-old-002',
            raffle_title: 'Coastal Cleanup Fund 2024',
            raffle_status: 'completed',
            org_name: 'Ocean Rescue Alliance',
            org_id: 'o-001',
            quantity: 2,
            total_paid: 10,
            ticket_price: 5,
            purchased_at: '2024-11-01T10:00:00Z',
            image_urls: [],
            placeholder_color: '#9FE1CB',
            placeholder_emoji: '🌊',
            draw_at: { Time: '2024-12-01T20:00:00Z', Valid: true },
            drawn_at: { Time: '2024-12-01T20:03:11Z', Valid: true },
            is_winner: false,
            prize_claimed: false,
            prize_claimed_at: { Time: '', Valid: false },
            ticket_numbers: [205, 206],
        },
        {
            purchase_id: 'pur-006',
            raffle_id: 'r-old-003',
            raffle_title: 'Signed First-Edition Book Collection',
            raffle_status: 'completed',
            org_name: 'Literacy First',
            org_id: 'o-004',
            quantity: 5,
            total_paid: 10,
            ticket_price: 2,
            purchased_at: '2024-10-15T14:00:00Z',
            image_urls: [],
            placeholder_color: '#F4C0D1',
            placeholder_emoji: '📚',
            draw_at: { Time: '2024-11-15T20:00:00Z', Valid: true },
            drawn_at: { Time: '2024-11-15T20:01:44Z', Valid: true },
            is_winner: false,
            prize_claimed: false,
            prize_claimed_at: { Time: '', Valid: false },
            ticket_numbers: [512, 513, 514, 515, 516],
        },
        {
            purchase_id: 'pur-007',
            raffle_id: 'r-old-004',
            raffle_title: 'Reef Restoration Raffle 2023',
            raffle_status: 'completed',
            org_name: 'Ocean Rescue Alliance',
            org_id: 'o-001',
            quantity: 1,
            total_paid: 5,
            ticket_price: 5,
            purchased_at: '2023-09-10T10:00:00Z',
            image_urls: [],
            placeholder_color: '#FAC775',
            placeholder_emoji: '🪸',
            draw_at: { Time: '2023-10-10T20:00:00Z', Valid: true },
            drawn_at: { Time: '2023-10-10T20:02:08Z', Valid: true },
            is_winner: true,
            prize_claimed: true,
            prize_claimed_at: { Time: '2023-10-15T10:00:00Z', Valid: true },
            ticket_numbers: [7],
        },
    ],
};

async function fetchTickets(): Promise<UserTicketsResponse> {
    // TODO: replace with fetch(`${API_BASE}/users/me/tickets`)
    await new Promise(r => setTimeout(r, 600));
    return MOCK_RESPONSE;
}

// ─── Screen ───────────────────────────────────────────────────────────────────

export default function TicketsScreen() {
    const router = useRouter();
    const insets = useSafeAreaInsets();

    const [data, setData] = useState<UserTicketsResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [tab, setTab] = useState<TicketTab>('active');

    const load = useCallback(async (silent = false) => {
        if (!silent) setLoading(true);
        try {
            const res = await fetchTickets();
            setData(res);
            // Auto-switch to won tab if user has unclaimed prizes
            if (res.won.some(t => !t.prize_claimed)) setTab('won');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => { load(); }, [load]);

    const handleClaimPrize = (purchaseId: string) => {
        // TODO: POST /users/me/tickets/:purchaseId/claim
        // Optimistic update
        setData(prev => {
            if (!prev) return prev;
            return {
                ...prev,
                won: prev.won.map(t =>
                    t.purchase_id === purchaseId
                        ? { ...t, prize_claimed: true }
                        : t
                ),
            };
        });
    };

    const handleRafflePress = (raffleId: string) =>
        router.push(`/raffles/${raffleId}` as any);

    const handleAddMore = (raffleId: string) =>
        router.push(`/raffles/${raffleId}` as any);

    if (loading) {
        return (
            <View style={[styles.centered, { paddingTop: insets.top }]}>
                <ActivityIndicator size="large" color={Colors.primary} />
            </View>
        );
    }

    if (!data) return null;

    const wonCount = data.won.length;
    const activeCount = data.active.length;
    const pastCount = data.past.length;

    const hasUnclaimedWin = data.won.some(t => !t.prize_claimed);

    const tabs: { id: TicketTab; label: string; count: number; accent?: string; accentBg?: string }[] = [
        { id: 'active', label: 'Active', count: activeCount },
        { id: 'won', label: 'Won', count: wonCount, accent: Colors.warning, accentBg: Colors.warningBg },
        { id: 'past', label: 'Past', count: pastCount },
    ];

    return (
        <View style={[styles.screen, { paddingTop: insets.top }]}>

            {/* ── Header ── */}
            <View style={styles.header}>
                <Text style={styles.title}>My tickets</Text>

                {/* Won alert banner */}
                {hasUnclaimedWin && tab !== 'won' && (
                    <TouchableOpacity
                        style={styles.wonAlert}
                        onPress={() => setTab('won')}
                        activeOpacity={0.85}
                    >
                        <Ionicons name="trophy" size={16} color={Colors.warning} />
                        <Text style={styles.wonAlertText}>
                            You won a raffle! Tap to claim your prize
                        </Text>
                        <Ionicons name="chevron-forward" size={14} color={Colors.warning} />
                    </TouchableOpacity>
                )}

                {/* Tab bar */}
                <View style={styles.tabBar}>
                    {tabs.map(t => {
                        const isActive = tab === t.id;
                        const accent = t.accent ?? Colors.primary;
                        const accentBg = t.accentBg ?? Colors.primaryBg;
                        return (
                            <TouchableOpacity
                                key={t.id}
                                style={styles.tabItem}
                                onPress={() => setTab(t.id)}
                                activeOpacity={0.75}
                                accessibilityRole="tab"
                                accessibilityState={{ selected: isActive }}
                            >
                                <View style={styles.tabLabelRow}>
                                    <Text style={[
                                        styles.tabLabel,
                                        isActive && { color: accent, fontFamily: Typography.fontFamily.sansSemiBold },
                                    ]}>
                                        {t.label}
                                    </Text>
                                    {t.count > 0 && (
                                        <View style={[
                                            styles.tabBadge,
                                            isActive && { backgroundColor: accentBg },
                                        ]}>
                                            <Text style={[
                                                styles.tabBadgeText,
                                                isActive && { color: accent },
                                            ]}>
                                                {t.count}
                                            </Text>
                                        </View>
                                    )}
                                </View>
                                {isActive && (
                                    <View style={[styles.tabUnderline, { backgroundColor: accent }]} />
                                )}
                            </TouchableOpacity>
                        );
                    })}
                </View>
            </View>

            {/* ── Active tab ── */}
            {tab === 'active' && (
                <FlatList
                    data={data.active}
                    keyExtractor={t => t.purchase_id}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.listContent}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={() => { setRefreshing(true); load(true); }}
                            tintColor={Colors.primary}
                        />
                    }
                    ListHeaderComponent={<TicketStatsRow stats={data.stats} />}
                    ItemSeparatorComponent={() => <View style={{ height: Spacing.sm }} />}
                    renderItem={({ item }) => (
                        <ActiveTicketCard
                            ticket={item}
                            onPress={handleRafflePress}
                            onAddMore={handleAddMore}
                        />
                    )}
                    ListEmptyComponent={
                        <TicketsEmptyState
                            tab="active"
                            onBrowse={() => router.push('/(participant)/home' as any)}
                        />
                    }
                />
            )}

            {/* ── Won tab ── */}
            {tab === 'won' && (
                <FlatList
                    data={data.won}
                    keyExtractor={t => t.purchase_id}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.listContent}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={() => { setRefreshing(true); load(true); }}
                            tintColor={Colors.primary}
                        />
                    }
                    ListHeaderComponent={
                        data.won.length > 0 ? (
                            <View style={styles.wonHeader}>
                                <Text style={styles.wonHeaderEmoji}>🎉</Text>
                                <Text style={styles.wonHeaderTitle}>
                                    {data.won.filter(t => !t.prize_claimed).length > 0
                                        ? 'You have prizes to claim!'
                                        : 'Your wins'}
                                </Text>
                                <Text style={styles.wonHeaderSub}>
                                    {data.stats.total_wins} raffle{data.stats.total_wins !== 1 ? 's' : ''} won all time
                                </Text>
                            </View>
                        ) : null
                    }
                    ItemSeparatorComponent={() => <View style={{ height: Spacing.md }} />}
                    renderItem={({ item }) => (
                        <WonTicketCard
                            ticket={item}
                            onPress={handleRafflePress}
                            onClaimPrize={handleClaimPrize}
                        />
                    )}
                    ListFooterComponent={
                        data.won.length > 0 ? (
                            <View style={styles.wonNote}>
                                <Ionicons name="information-circle-outline" size={14} color={Colors.textTertiary} />
                                <Text style={styles.wonNoteText}>
                                    The organization will contact you within 48 hours at your registered email to arrange prize delivery.
                                </Text>
                            </View>
                        ) : null
                    }
                    ListEmptyComponent={
                        <TicketsEmptyState
                            tab="won"
                            onBrowse={() => router.push('/(participant)/home' as any)}
                        />
                    }
                />
            )}

            {/* ── Past tab ── */}
            {tab === 'past' && (
                <FlatList
                    data={data.past}
                    keyExtractor={t => t.purchase_id}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.listContent}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={() => { setRefreshing(true); load(true); }}
                            tintColor={Colors.primary}
                        />
                    }
                    ItemSeparatorComponent={() => <View style={{ height: Spacing.sm }} />}
                    renderItem={({ item }) => (
                        <PastTicketCard
                            ticket={item}
                            onPress={handleRafflePress}
                        />
                    )}
                    ListEmptyComponent={
                        <TicketsEmptyState
                            tab="past"
                            onBrowse={() => router.push('/(participant)/home' as any)}
                        />
                    }
                />
            )}
        </View>
    );
}

// ─── Empty state ──────────────────────────────────────────────────────────────

function TicketsEmptyState({
    tab,
    onBrowse,
}: {
    tab: TicketTab;
    onBrowse: () => void;
}) {
    const config = {
        active: {
            icon: 'ticket-outline' as const,
            title: 'No active tickets',
            sub: 'Browse raffles and enter to support causes you care about',
            cta: 'Browse raffles',
            showCta: true,
        },
        won: {
            icon: 'trophy-outline' as const,
            title: 'No wins yet',
            sub: 'Keep entering raffles — every ticket is a chance to win',
            cta: 'Browse raffles',
            showCta: true,
        },
        past: {
            icon: 'time-outline' as const,
            title: 'No past raffles',
            sub: 'Completed raffles you\'ve entered will show up here',
            cta: '',
            showCta: false,
        },
    }[tab];

    return (
        <View style={styles.empty}>
            <View style={styles.emptyIconWrap}>
                <Ionicons name={config.icon} size={36} color={Colors.textTertiary} />
            </View>
            <Text style={styles.emptyTitle}>{config.title}</Text>
            <Text style={styles.emptySub}>{config.sub}</Text>
            {config.showCta && (
                <TouchableOpacity style={styles.emptyBtn} onPress={onBrowse} activeOpacity={0.8}>
                    <Ionicons name="search-outline" size={15} color={Colors.white} />
                    <Text style={styles.emptyBtnText}>{config.cta}</Text>
                </TouchableOpacity>
            )}
        </View>
    );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: Colors.background },
    centered: {
        flex: 1, alignItems: 'center', justifyContent: 'center',
        backgroundColor: Colors.background,
    },

    header: {
        backgroundColor: Colors.surface,
        borderBottomWidth: 0.5,
        borderBottomColor: Colors.border,
    },
    title: {
        fontSize: Typography.size.xxl,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textPrimary,
        paddingHorizontal: Spacing.xl,
        paddingTop: Spacing.md,
        paddingBottom: Spacing.sm,
    },

    // Won alert
    wonAlert: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
        backgroundColor: Colors.warningBg,
        marginHorizontal: Spacing.xl,
        marginBottom: Spacing.sm,
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
        borderRadius: Radius.md,
        borderWidth: 0.5,
        borderColor: '#FAC775',
    },
    wonAlertText: {
        flex: 1,
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.warning,
    },

    // Tab bar
    tabBar: {
        flexDirection: 'row',
        paddingHorizontal: Spacing.xl,
    },
    tabItem: {
        flex: 1,
        alignItems: 'center',
        paddingBottom: 0,
    },
    tabLabelRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        paddingVertical: Spacing.md,
    },
    tabLabel: {
        fontSize: Typography.size.base,
        fontFamily: Typography.fontFamily.sansMedium,
        color: Colors.textTertiary,
    },
    tabBadge: {
        backgroundColor: Colors.borderMuted,
        borderRadius: Radius.full,
        paddingHorizontal: 7,
        paddingVertical: 1,
        minWidth: 20,
        alignItems: 'center',
    },
    tabBadgeText: {
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textTertiary,
    },
    tabUnderline: {
        height: 2,
        width: '60%',
        borderRadius: 1,
    },

    // List
    listContent: {
        padding: Spacing.xl,
        paddingBottom: Spacing.xxxl,
    },

    // Won header
    wonHeader: {
        alignItems: 'center',
        paddingVertical: Spacing.xl,
        paddingHorizontal: Spacing.xl,
        gap: Spacing.xs,
    },
    wonHeaderEmoji: { fontSize: 36, marginBottom: Spacing.xs },
    wonHeaderTitle: {
        fontSize: Typography.size.xl,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textPrimary,
    },
    wonHeaderSub: {
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textTertiary,
    },

    wonNote: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: Spacing.sm,
        backgroundColor: Colors.surface,
        marginTop: Spacing.md,
        padding: Spacing.md,
        borderRadius: Radius.md,
        borderWidth: 0.5,
        borderColor: Colors.border,
    },
    wonNoteText: {
        flex: 1,
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textTertiary,
        lineHeight: 17,
    },

    // Empty state
    empty: {
        paddingTop: 64,
        alignItems: 'center',
        paddingHorizontal: Spacing.xxxl,
        gap: Spacing.md,
    },
    emptyIconWrap: {
        width: 72, height: 72,
        borderRadius: Radius.full,
        backgroundColor: Colors.borderMuted,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: Spacing.sm,
    },
    emptyTitle: {
        fontSize: Typography.size.lg,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textPrimary,
        textAlign: 'center',
    },
    emptySub: {
        fontSize: Typography.size.base,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textTertiary,
        textAlign: 'center',
        lineHeight: 21,
    },
    emptyBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
        backgroundColor: Colors.primary,
        paddingHorizontal: Spacing.xl,
        paddingVertical: Spacing.md,
        borderRadius: Radius.full,
        marginTop: Spacing.sm,
    },
    emptyBtnText: {
        fontSize: Typography.size.base,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.white,
    },
});

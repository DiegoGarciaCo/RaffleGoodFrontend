import React, { useState, useCallback, useEffect } from 'react';
import {
    View, Text, FlatList, StyleSheet,
    TouchableOpacity, ActivityIndicator,
    RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import ReanimatedSwipeable from 'react-native-gesture-handler/ReanimatedSwipeable';

import { SavedRaffle, FollowedOrg } from '../lib/definitions/saved/Saved';
import { RaffleSearchCard } from '../components/explore/RaffleSearchCard';
import { NonprofitListCard } from '../components/nonprofit/NonprofitListCard';
import { Colors, Spacing, Radius, Typography } from '../theme/colors';

// ─── Tab type ─────────────────────────────────────────────────────────────────

type SavedTab = 'raffles' | 'following';

// ─── Mock data ────────────────────────────────────────────────────────────────
// TODO: replace with GET /users/me/saved-raffles and GET /users/me/following

const MOCK_SAVED_RAFFLES: SavedRaffle[] = [
    {
        saved_at: '2026-05-28T10:00:00Z',
        raffle: { id: 'r-001', title: 'Coastal Reef Restoration Fund', org_name: 'Ocean Rescue Alliance', ticket_price: 5, raised: 8640, goal: 12000, tickets_sold: 847, days_left: 3, placeholder_color: '#9FE1CB', placeholder_emoji: '🌊', category: 'environment' },
    },
    {
        saved_at: '2026-05-27T14:30:00Z',
        raffle: { id: 'r-002', title: 'Studio Art Kit + Mentorship', org_name: 'ArtReach Foundation', ticket_price: 3, raised: 2640, goal: 3000, tickets_sold: 440, days_left: 1, placeholder_color: '#B5D4F4', placeholder_emoji: '🎨', category: 'arts' },
    },
    {
        saved_at: '2026-05-26T09:15:00Z',
        raffle: { id: 'r-003', title: 'Pet Care Bundle + Free Vet Visit', org_name: 'Paws & Hope Shelter', ticket_price: 10, raised: 1650, goal: 3000, tickets_sold: 165, days_left: 2, placeholder_color: '#FAC775', placeholder_emoji: '🐕', category: 'animals' },
    },
    {
        saved_at: '2026-05-25T18:00:00Z',
        raffle: { id: 'r-004', title: 'Signed First-Edition Collection', org_name: 'Literacy First', ticket_price: 2, raised: 480, goal: 1200, tickets_sold: 240, days_left: 3, placeholder_color: '#F4C0D1', placeholder_emoji: '📚', category: 'education' },
    },
];

const MOCK_FOLLOWED_ORGS: FollowedOrg[] = [
    {
        followed_at: '2026-05-20T10:00:00Z',
        nonprofit: { id: 'o-001', name: 'Ocean Rescue Alliance', description: { String: '', Valid: false }, image: { String: '', Valid: false }, ein: { String: '12-3456789', Valid: true }, categories: ['environment'], is_verified: true, is_following: true, active_raffles: 3, total_raised: 24000, follower_count: 1240 },
    },
    {
        followed_at: '2026-05-18T11:30:00Z',
        nonprofit: { id: 'o-002', name: 'Paws & Hope Shelter', description: { String: '', Valid: false }, image: { String: '', Valid: false }, ein: { String: '55-1234567', Valid: true }, categories: ['animals'], is_verified: true, is_following: true, active_raffles: 2, total_raised: 12000, follower_count: 620 },
    },
    {
        followed_at: '2026-05-10T08:00:00Z',
        nonprofit: { id: 'o-003', name: 'Literacy First', description: { String: '', Valid: false }, image: { String: '', Valid: false }, ein: { String: '44-9876543', Valid: true }, categories: ['education'], is_verified: true, is_following: true, active_raffles: 1, total_raised: 3000, follower_count: 210 },
    },
];

async function fetchSaved(): Promise<{ raffles: SavedRaffle[]; orgs: FollowedOrg[] }> {
    await new Promise(r => setTimeout(r, 500));
    return { raffles: MOCK_SAVED_RAFFLES, orgs: MOCK_FOLLOWED_ORGS };
}

// ─── Screen ───────────────────────────────────────────────────────────────────

export default function SavedScreen() {
    const router = useRouter();
    const insets = useSafeAreaInsets();

    const [tab, setTab] = useState<SavedTab>('raffles');
    const [raffles, setRaffles] = useState<SavedRaffle[]>([]);
    const [orgs, setOrgs] = useState<FollowedOrg[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const load = useCallback(async (silent = false) => {
        if (!silent) setLoading(true);
        try {
            const data = await fetchSaved();
            setRaffles(data.raffles);
            setOrgs(data.orgs);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => { load(); }, [load]);

    const handleUnsaveRaffle = (id: string) => {
        // Optimistic removal
        setRaffles(prev => prev.filter(s => s.raffle.id !== id));
        // TODO: DELETE /users/me/saved-raffles/:id
    };

    const handleUnfollow = (id: string) => {
        setOrgs(prev => prev.filter(f => f.nonprofit.id !== id));
        // TODO: DELETE /users/me/following/:id
    };

    const handleRafflePress = (id: string) =>
        router.push(`/raffles/${id}` as any);

    const handleOrgPress = (id: string) =>
        router.push(`/nonprofits/${id}` as any);

    // ── Render ─────────────────────────────────────────────────────────────

    if (loading) {
        return (
            <View style={[styles.centered, { paddingTop: insets.top }]}>
                <ActivityIndicator color={Colors.primary} size="large" />
            </View>
        );
    }

    return (
        <View style={[styles.screen, { paddingTop: insets.top }]}>

            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.title}>Saved</Text>

                {/* Tab toggle */}
                <View style={styles.toggleRow}>
                    <TouchableOpacity
                        style={[styles.toggleTab, tab === 'raffles' && styles.toggleTabActive]}
                        onPress={() => setTab('raffles')}
                        activeOpacity={0.75}
                        accessibilityRole="tab"
                        accessibilityState={{ selected: tab === 'raffles' }}
                    >
                        <Text style={[styles.toggleLabel, tab === 'raffles' && styles.toggleLabelActive]}>
                            Raffles
                        </Text>
                        {raffles.length > 0 && (
                            <View style={[styles.countBadge, tab === 'raffles' && styles.countBadgeActive]}>
                                <Text style={[styles.countText, tab === 'raffles' && styles.countTextActive]}>
                                    {raffles.length}
                                </Text>
                            </View>
                        )}
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.toggleTab, tab === 'following' && styles.toggleTabActive]}
                        onPress={() => setTab('following')}
                        activeOpacity={0.75}
                        accessibilityRole="tab"
                        accessibilityState={{ selected: tab === 'following' }}
                    >
                        <Text style={[styles.toggleLabel, tab === 'following' && styles.toggleLabelActive]}>
                            Following
                        </Text>
                        {orgs.length > 0 && (
                            <View style={[styles.countBadge, tab === 'following' && styles.countBadgeActive]}>
                                <Text style={[styles.countText, tab === 'following' && styles.countTextActive]}>
                                    {orgs.length}
                                </Text>
                            </View>
                        )}
                    </TouchableOpacity>
                </View>
            </View>

            {/* Raffles tab */}
            {tab === 'raffles' && (
                <FlatList
                    data={raffles}
                    keyExtractor={item => item.raffle.id}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={() => { setRefreshing(true); load(true); }}
                            tintColor={Colors.primary}
                        />
                    }
                    ItemSeparatorComponent={() => <View style={{ height: Spacing.sm }} />}
                    renderItem={({ item }) => (
                        <SwipeableRaffleCard
                            saved={item}
                            onPress={handleRafflePress}
                            onUnsave={handleUnsaveRaffle}
                        />
                    )}
                    ListEmptyComponent={<SavedEmptyState tab="raffles" onExplore={() => router.push('/(participant)/explore' as any)} />}
                    ListFooterComponent={
                        raffles.length > 0
                            ? <Text style={styles.footerHint}>Swipe left to remove</Text>
                            : null
                    }
                />
            )}

            {/* Following tab */}
            {tab === 'following' && (
                <FlatList
                    data={orgs}
                    keyExtractor={item => item.nonprofit.id}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={() => { setRefreshing(true); load(true); }}
                            tintColor={Colors.primary}
                        />
                    }
                    ItemSeparatorComponent={() => <View style={{ height: Spacing.sm }} />}
                    renderItem={({ item }) => (
                        <NonprofitListCard
                            nonprofit={item.nonprofit}
                            onPress={handleOrgPress}
                            onFollowToggle={(id, following) => {
                                if (!following) handleUnfollow(id);
                            }}
                        />
                    )}
                    ListEmptyComponent={<SavedEmptyState tab="following" onExplore={() => router.push('/(participant)/explore?tab=orgs' as any)} />}
                    ListFooterComponent={
                        orgs.length > 0
                            ? <Text style={styles.footerHint}>Tap an org to view their profile</Text>
                            : null
                    }
                />
            )}
        </View>
    );
}

// ─── Swipeable raffle card ─────────────────────────────────────────────────

interface SwipeableRaffleCardProps {
    saved: SavedRaffle;
    onPress: (id: string) => void;
    onUnsave: (id: string) => void;
}

function SwipeableRaffleCard({ saved, onPress, onUnsave }: SwipeableRaffleCardProps) {
    const renderRightAction = () => (
        <TouchableOpacity
            style={styles.swipeAction}
            onPress={() => onUnsave(saved.raffle.id)}
            activeOpacity={0.85}
        >
            <Ionicons name="heart-dislike-outline" size={22} color={Colors.white} />
            <Text style={styles.swipeActionText}>Remove</Text>
        </TouchableOpacity>
    );

    return (
        <ReanimatedSwipeable
            renderRightActions={renderRightAction}
            rightThreshold={80}
            overshootRight={false}
            onSwipeableOpen={() => onUnsave(saved.raffle.id)}
        >
            <View style={styles.cardWrap}>
                <RaffleSearchCard
                    raffle={saved.raffle}
                    onPress={onPress}
                />
                {/* Saved-at label */}
                <Text style={styles.savedAt}>
                    Saved {formatRelativeDate(saved.saved_at)}
                </Text>
            </View>
        </ReanimatedSwipeable>
    );
}

// ─── Empty state ──────────────────────────────────────────────────────────────

function SavedEmptyState({
    tab,
    onExplore,
}: {
    tab: SavedTab;
    onExplore: () => void;
}) {
    const isRaffles = tab === 'raffles';
    return (
        <View style={styles.empty}>
            <View style={styles.emptyIconWrap}>
                <Ionicons
                    name={isRaffles ? 'heart-outline' : 'business-outline'}
                    size={36}
                    color={Colors.textTertiary}
                />
            </View>
            <Text style={styles.emptyTitle}>
                {isRaffles ? 'No saved raffles yet' : 'Not following anyone yet'}
            </Text>
            <Text style={styles.emptySub}>
                {isRaffles
                    ? 'Open a raffle and tap the heart icon to save it here'
                    : 'Follow organizations you love to keep up with their raffles'}
            </Text>
            <TouchableOpacity
                style={styles.emptyBtn}
                onPress={onExplore}
                activeOpacity={0.8}
            >
                <Ionicons name="search-outline" size={15} color={Colors.white} />
                <Text style={styles.emptyBtnText}>
                    {isRaffles ? 'Browse raffles' : 'Find organizations'}
                </Text>
            </TouchableOpacity>
        </View>
    );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatRelativeDate(iso: string): string {
    const diff = Date.now() - new Date(iso).getTime();
    const days = Math.floor(diff / 86400000);
    if (days === 0) return 'today';
    if (days === 1) return 'yesterday';
    if (days < 7) return `${days} days ago`;
    return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    centered: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: Colors.background,
    },

    // Header
    header: {
        backgroundColor: Colors.surface,
        borderBottomWidth: 0.5,
        borderBottomColor: Colors.border,
        paddingHorizontal: Spacing.xl,
        paddingTop: Spacing.md,
        paddingBottom: Spacing.md,
    },
    title: {
        fontSize: Typography.size.xxl,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textPrimary,
        marginBottom: Spacing.md,
    },

    // Toggle
    toggleRow: {
        flexDirection: 'row',
        backgroundColor: Colors.background,
        borderRadius: Radius.md,
        padding: 3,
        gap: 3,
    },
    toggleTab: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        paddingVertical: 8,
        borderRadius: Radius.sm,
    },
    toggleTabActive: {
        backgroundColor: Colors.surface,
        borderWidth: 0.5,
        borderColor: Colors.border,
    },
    toggleLabel: {
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sansMedium,
        color: Colors.textTertiary,
    },
    toggleLabelActive: {
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textPrimary,
    },
    countBadge: {
        backgroundColor: Colors.borderMuted,
        borderRadius: Radius.full,
        paddingHorizontal: 7,
        paddingVertical: 1,
        minWidth: 20,
        alignItems: 'center',
    },
    countBadgeActive: {
        backgroundColor: Colors.primaryBg,
    },
    countText: {
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textTertiary,
    },
    countTextActive: {
        color: Colors.primaryDark,
    },

    // List
    listContent: {
        padding: Spacing.xl,
        paddingBottom: Spacing.xxxl,
    },

    // Swipeable card
    cardWrap: {
        backgroundColor: Colors.background,
    },
    savedAt: {
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textTertiary,
        marginTop: 4,
        marginLeft: 2,
    },
    swipeAction: {
        backgroundColor: Colors.danger,
        justifyContent: 'center',
        alignItems: 'center',
        width: 88,
        borderRadius: Radius.lg,
        gap: 3,
        marginLeft: Spacing.sm,
    },
    swipeActionText: {
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.white,
    },

    // Footer hint
    footerHint: {
        textAlign: 'center',
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textTertiary,
        paddingTop: Spacing.lg,
        paddingBottom: Spacing.sm,
    },

    // Empty state
    empty: {
        paddingTop: 64,
        alignItems: 'center',
        paddingHorizontal: Spacing.xxxl,
        gap: Spacing.md,
    },
    emptyIconWrap: {
        width: 72,
        height: 72,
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

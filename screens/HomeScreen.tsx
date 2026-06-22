import React, { useState, useCallback, useRef } from 'react';
import {
    View,
    Text,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
    ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';

import { AppHeader } from '../components/home/AppHeader';
import { SearchBar } from '../components/home/SearchBar';
import { CategoryFilter } from '../components/home/CategoryFilter';
import { FeaturedRaffleCard, FeaturedRaffleData } from '../components/home/FeaturedRaffleCard';
import { EndingSoonSection } from '../components/home/EndingSoonSection';
import { SuggestedFeedCard, SuggestedRaffleData } from '../components/home/SuggestedFeedCard';
import { MiniRaffleData } from '../components/home/RaffleCardMini';
import { Colors, Spacing, Typography } from '../theme/colors';

// ---------------------------------------------------------------------------
// Mock data — replace with API calls to your Go backend
// ---------------------------------------------------------------------------

const FEATURED_RAFFLE: FeaturedRaffleData = {
    id: 'raffle-001',
    title: 'Coastal Cleanup & Reef Restoration Fund',
    orgName: 'Ocean Rescue Alliance',
    orgVerified: true,
    imagePlaceholderColor: '#9FE1CB',
    imageEmoji: '🌊',
    topPrize: '$2,400 vacation',
    raised: 8640,
    goal: 12000,
    ticketPrice: 5,
    ticketsSold: 847,
    daysLeft: 3,
    isLive: true,
};

const ENDING_SOON: MiniRaffleData[] = [
    { id: 'raffle-002', title: 'Studio Art Kit + Workshop', orgName: 'ArtReach Foundation', imagePlaceholderColor: '#B5D4F4', imageEmoji: '🎨', ticketPrice: 3, raised: 2640, goal: 3000, daysLeft: 1 },
    { id: 'raffle-003', title: 'Pet Care Bundle + Free Vet Visit', orgName: 'Paws & Hope Shelter', imagePlaceholderColor: '#FAC775', imageEmoji: '🐕', ticketPrice: 10, raised: 1650, goal: 3000, daysLeft: 2 },
    { id: 'raffle-004', title: 'Signed Book Collection', orgName: 'Literacy First', imagePlaceholderColor: '#F4C0D1', imageEmoji: '📚', ticketPrice: 2, raised: 480, goal: 1200, daysLeft: 3 },
    { id: 'raffle-005', title: 'Community Garden Starter Kit', orgName: 'Green Roots Initiative', imagePlaceholderColor: '#C0DD97', imageEmoji: '🌱', ticketPrice: 5, raised: 900, goal: 2000, daysLeft: 4 },
];

const IMPACT_STATS = [
    { value: '$1.2M', label: 'raised for\ncauses' },
    { value: '340', label: 'nonprofits\nsupported' },
    { value: '48K', label: 'tickets\npurchased' },
];

// ---------------------------------------------------------------------------
// Feed data & pagination
// Replace fetchSuggestedRaffles with: GET /raffles/suggested?page=N&limit=4
// Your Go handler can use the user's past categories/saves for personalization
// ---------------------------------------------------------------------------

const ALL_SUGGESTED: SuggestedRaffleData[] = [
    { id: 'f-001', title: 'Coastal Reef Restoration Fund', orgName: 'Ocean Rescue Alliance', imagePlaceholderColor: '#9FE1CB', imageEmoji: '🌊', raised: 8640, goal: 12000, ticketPrice: 5, ticketsSold: 847, daysLeft: 3, isRecommended: true, categoryEmoji: '🌿', categoryLabel: 'Environment' },
    { id: 'f-002', title: 'Studio Art Kit + Mentorship', orgName: 'ArtReach Foundation', imagePlaceholderColor: '#B5D4F4', imageEmoji: '🎨', raised: 2640, goal: 3000, ticketPrice: 3, ticketsSold: 440, daysLeft: 1, isRecommended: false, categoryEmoji: '🎨', categoryLabel: 'Arts' },
    { id: 'f-003', title: 'Pet Care Bundle + Free Vet Visit', orgName: 'Paws & Hope Shelter', imagePlaceholderColor: '#FAC775', imageEmoji: '🐕', raised: 1650, goal: 3000, ticketPrice: 10, ticketsSold: 165, daysLeft: 2, isRecommended: false, categoryEmoji: '🐾', categoryLabel: 'Animals' },
    { id: 'f-004', title: 'Signed First-Edition Book Collection', orgName: 'Literacy First', imagePlaceholderColor: '#F4C0D1', imageEmoji: '📚', raised: 480, goal: 1200, ticketPrice: 2, ticketsSold: 240, daysLeft: 3, isRecommended: false, categoryEmoji: '📚', categoryLabel: 'Education' },
    { id: 'f-005', title: 'Community Garden Starter Kit', orgName: 'Green Roots Initiative', imagePlaceholderColor: '#C0DD97', imageEmoji: '🌱', raised: 900, goal: 2000, ticketPrice: 5, ticketsSold: 180, daysLeft: 4, isRecommended: false, categoryEmoji: '🌿', categoryLabel: 'Environment' },
    { id: 'f-006', title: 'Youth Basketball League Fund', orgName: 'Play For All', imagePlaceholderColor: '#B5D4F4', imageEmoji: '🏀', raised: 3200, goal: 5000, ticketPrice: 8, ticketsSold: 400, daysLeft: 6, isRecommended: false, categoryEmoji: '🏘️', categoryLabel: 'Community' },
    { id: 'f-007', title: 'Solar Panel Raffle for Schools', orgName: 'EcoAction', imagePlaceholderColor: '#C0DD97', imageEmoji: '☀️', raised: 1100, goal: 8000, ticketPrice: 10, ticketsSold: 110, daysLeft: 10, isRecommended: false, categoryEmoji: '🌿', categoryLabel: 'Environment' },
    { id: 'f-008', title: 'Music Instruments for Kids', orgName: 'SoundStart', imagePlaceholderColor: '#F4C0D1', imageEmoji: '🎸', raised: 600, goal: 2000, ticketPrice: 5, ticketsSold: 120, daysLeft: 7, isRecommended: false, categoryEmoji: '🎨', categoryLabel: 'Arts' },
    { id: 'f-009', title: 'Clean Water Well Project', orgName: 'AquaAid Global', imagePlaceholderColor: '#9FE1CB', imageEmoji: '💧', raised: 4500, goal: 6000, ticketPrice: 15, ticketsSold: 300, daysLeft: 5, isRecommended: false, categoryEmoji: '🏥', categoryLabel: 'Health' },
    { id: 'f-010', title: 'Bird Sanctuary Expansion', orgName: 'Wildlife Trust', imagePlaceholderColor: '#FAC775', imageEmoji: '🦜', raised: 780, goal: 3000, ticketPrice: 4, ticketsSold: 195, daysLeft: 8, isRecommended: false, categoryEmoji: '🐾', categoryLabel: 'Animals' },
    { id: 'f-011', title: 'Tech Scholarships for Girls', orgName: 'CodeHer Foundation', imagePlaceholderColor: '#B5D4F4', imageEmoji: '💻', raised: 5600, goal: 8000, ticketPrice: 20, ticketsSold: 280, daysLeft: 9, isRecommended: false, categoryEmoji: '📚', categoryLabel: 'Education' },
    { id: 'f-012', title: 'Neighbourhood Park Renovation', orgName: 'Parks for People', imagePlaceholderColor: '#C0DD97', imageEmoji: '🌳', raised: 2100, goal: 4000, ticketPrice: 7, ticketsSold: 300, daysLeft: 12, isRecommended: false, categoryEmoji: '🏘️', categoryLabel: 'Community' },
];

const PAGE_SIZE = 4;

async function fetchSuggestedRaffles(page: number): Promise<SuggestedRaffleData[]> {
    // TODO: replace with real API call
    // const res = await fetch(`${API_BASE}/raffles/suggested?page=${page}&limit=${PAGE_SIZE}`);
    // return res.json();
    await new Promise((r) => setTimeout(r, 600));
    const start = page * PAGE_SIZE;
    return ALL_SUGGESTED.slice(start, start + PAGE_SIZE);
}

// ---------------------------------------------------------------------------
// Screen
// ---------------------------------------------------------------------------

export default function HomeScreen() {
    const router = useRouter();
    const [activeCategory, setActiveCategory] = useState('all');

    const [feedItems, setFeedItems] = useState<SuggestedRaffleData[]>([]);
    const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
    const [page, setPage] = useState(0);
    const [loadingFeed, setLoadingFeed] = useState(false);
    const [hasMore, setHasMore] = useState(true);
    const loadingRef = useRef(false);

    // Load first page on mount
    React.useEffect(() => {
        loadNextPage(0, true);
    }, []);

    const loadNextPage = useCallback(async (pageNum: number, replace = false) => {
        if (loadingRef.current) return;
        loadingRef.current = true;
        setLoadingFeed(true);
        try {
            const items = await fetchSuggestedRaffles(pageNum);
            if (items.length < PAGE_SIZE) setHasMore(false);
            setFeedItems((prev) => replace ? items : [...prev, ...items]);
            setPage(pageNum + 1);
        } finally {
            setLoadingFeed(false);
            loadingRef.current = false;
        }
    }, []);

    // Trigger next page when user scrolls within 300px of the bottom
    const handleScroll = useCallback(({ nativeEvent }: any) => {
        const { layoutMeasurement, contentOffset, contentSize } = nativeEvent;
        const nearBottom = layoutMeasurement.height + contentOffset.y >= contentSize.height - 300;
        if (nearBottom && !loadingRef.current && hasMore) {
            loadNextPage(page);
        }
    }, [page, hasMore, loadNextPage]);

    const toggleSave = (id: string) => {
        setSavedIds((prev) => {
            const next = new Set(prev);
            next.has(id) ? next.delete(id) : next.add(id);
            return next;
        });
    };

    const handleRafflePress = (id: string) => router.push(`/raffles/${id}` as any);

    return (
        <View style={styles.screen}>
            <AppHeader
                userInitials="JD"
                notificationCount={3}
                onNotificationsPress={() => { }}
                onAvatarPress={() => { }}
            />

            <ScrollView
                style={styles.scroll}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
                onScroll={handleScroll}
                scrollEventThrottle={200}
            >
                <SearchBar onPress={() => { }} />

                <CategoryFilter selectedId={activeCategory} onSelect={setActiveCategory} />

                {/* Featured raffle */}
                <View style={styles.sectionWrap}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Featured raffle</Text>
                        <TouchableOpacity activeOpacity={0.7}>
                            <Text style={styles.seeAll}>See all →</Text>
                        </TouchableOpacity>
                    </View>
                    <FeaturedRaffleCard
                        raffle={FEATURED_RAFFLE}
                        onPress={handleRafflePress}
                        onEnterPress={handleRafflePress}
                    />
                </View>

                {/* Ending soon */}
                <View style={styles.sectionWrap}>
                    <EndingSoonSection
                        raffles={ENDING_SOON}
                        onCardPress={handleRafflePress}
                        onSeeAllPress={() => { }}
                    />
                </View>

                {/* Community impact */}
                <View style={styles.impactSection}>
                    <Text style={styles.sectionTitle}>Community impact</Text>
                    <View style={styles.impactGrid}>
                        {IMPACT_STATS.map((stat) => (
                            <View key={stat.label} style={styles.impactTile}>
                                <Text style={styles.impactValue}>{stat.value}</Text>
                                <Text style={styles.impactLabel}>{stat.label}</Text>
                            </View>
                        ))}
                    </View>
                </View>

                {/* Suggested feed */}
                <View style={styles.feedSection}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Suggested for you</Text>
                    </View>

                    {feedItems.map((raffle) => (
                        <SuggestedFeedCard
                            key={raffle.id}
                            raffle={raffle}
                            onPress={handleRafflePress}
                            onEnterPress={handleRafflePress}
                            onSavePress={toggleSave}
                            saved={savedIds.has(raffle.id)}
                        />
                    ))}

                    {loadingFeed && (
                        <View style={styles.loadingRow}>
                            <ActivityIndicator color={Colors.primary} size="small" />
                        </View>
                    )}

                    {!hasMore && feedItems.length > 0 && (
                        <View style={styles.endRow}>
                            <Text style={styles.endText}>You've seen everything</Text>
                            <TouchableOpacity onPress={() => {
                                setHasMore(true);
                                loadNextPage(0, true);
                            }}>
                                <Text style={styles.refreshText}>Refresh feed</Text>
                            </TouchableOpacity>
                        </View>
                    )}
                </View>

                <View style={styles.bottomPad} />
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: Colors.background },
    scroll: { flex: 1 },
    scrollContent: { paddingTop: Spacing.sm },

    sectionWrap: { marginBottom: Spacing.xl },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: Spacing.xl,
        marginBottom: Spacing.md,
    },
    sectionTitle: {
        fontSize: Typography.size.base,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textPrimary,
        letterSpacing: -0.1,
    },
    seeAll: {
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sansMedium,
        color: Colors.primary,
    },

    impactSection: {
        paddingHorizontal: Spacing.xl,
        marginBottom: Spacing.xl,
        gap: Spacing.md,
    },
    impactGrid: { flexDirection: 'row', gap: Spacing.sm },
    impactTile: {
        flex: 1,
        backgroundColor: Colors.surface,
        borderRadius: 10,
        borderWidth: 0.5,
        borderColor: Colors.border,
        paddingVertical: Spacing.md,
        paddingHorizontal: Spacing.sm,
        alignItems: 'center',
    },
    impactValue: {
        fontFamily: Typography.fontFamily.serif,
        fontSize: Typography.size.xl,
        color: Colors.textPrimary,
        marginBottom: 2,
    },
    impactLabel: {
        fontFamily: Typography.fontFamily.sans,
        fontSize: Typography.size.xs,
        color: Colors.textSecondary,
        textAlign: 'center',
        lineHeight: 14,
    },

    feedSection: {
        paddingTop: Spacing.sm,
        borderTopWidth: 0.5,
        borderTopColor: Colors.border,
        marginTop: Spacing.sm,
    },
    loadingRow: {
        paddingVertical: Spacing.xl,
        alignItems: 'center',
    },
    endRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: Spacing.md,
        paddingVertical: Spacing.xl,
    },
    endText: {
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textTertiary,
    },
    refreshText: {
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sansMedium,
        color: Colors.primary,
    },
    bottomPad: { height: Spacing.xl },
});

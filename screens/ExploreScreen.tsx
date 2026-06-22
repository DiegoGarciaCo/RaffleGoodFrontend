import React, { useState, useCallback, useRef, useEffect } from 'react';
import {
    View, Text, ScrollView, FlatList,
    TouchableOpacity, StyleSheet, ActivityIndicator,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { NonprofitListItem } from '../lib/definitions/nonprofits/Nonprofit';
import { ExploreSearchBar } from '../components/explore/ExploreSearchBar';
import { ExploreToggle, ExploreTab } from '../components/explore/ExploreToggle';
import { RaffleSearchCard, RaffleSearchResult } from '../components/explore/RaffleSearchCard';
import { NonprofitListCard } from '../components/nonprofit/NonprofitListCard';
import { Colors, Spacing, Radius, Typography } from '../theme/colors';

// ─── Category filters ────────────────────────────────────────────────────────

const CATEGORIES = [
    { id: 'all', label: 'All', emoji: '' },
    { id: 'environment', label: 'Environment', emoji: '🌿' },
    { id: 'animals', label: 'Animals', emoji: '🐾' },
    { id: 'education', label: 'Education', emoji: '📚' },
    { id: 'health', label: 'Health', emoji: '🏥' },
    { id: 'community', label: 'Community', emoji: '🏘️' },
    { id: 'arts', label: 'Arts', emoji: '🎨' },
];

const SORT_RAFFLE_OPTIONS = ['Ending soon', 'Newest', 'Most funded', 'Price: low', 'Price: high'];
const SORT_ORG_OPTIONS = ['Most active', 'Most raised', 'Most followed', 'Alphabetical'];

// ─── Mock data ────────────────────────────────────────────────────────────────

const MOCK_RAFFLES: RaffleSearchResult[] = [
    { id: 'r-001', title: 'Coastal Reef Restoration Fund', org_name: 'Ocean Rescue Alliance', ticket_price: 5, raised: 8640, goal: 12000, tickets_sold: 847, days_left: 3, placeholder_color: '#9FE1CB', placeholder_emoji: '🌊', category: 'environment' },
    { id: 'r-002', title: 'Studio Art Kit + Mentorship', org_name: 'ArtReach Foundation', ticket_price: 3, raised: 2640, goal: 3000, tickets_sold: 440, days_left: 1, placeholder_color: '#B5D4F4', placeholder_emoji: '🎨', category: 'arts' },
    { id: 'r-003', title: 'Pet Care Bundle + Free Vet Visit', org_name: 'Paws & Hope Shelter', ticket_price: 10, raised: 1650, goal: 3000, tickets_sold: 165, days_left: 2, placeholder_color: '#FAC775', placeholder_emoji: '🐕', category: 'animals' },
    { id: 'r-004', title: 'Signed First-Edition Collection', org_name: 'Literacy First', ticket_price: 2, raised: 480, goal: 1200, tickets_sold: 240, days_left: 3, placeholder_color: '#F4C0D1', placeholder_emoji: '📚', category: 'education' },
    { id: 'r-005', title: 'Community Garden Starter Kit', org_name: 'Green Roots Initiative', ticket_price: 5, raised: 900, goal: 2000, tickets_sold: 180, days_left: 4, placeholder_color: '#C0DD97', placeholder_emoji: '🌱', category: 'environment' },
    { id: 'r-006', title: 'Youth Basketball League Fund', org_name: 'Play For All', ticket_price: 8, raised: 3200, goal: 5000, tickets_sold: 400, days_left: 6, placeholder_color: '#B5D4F4', placeholder_emoji: '🏀', category: 'community' },
    { id: 'r-007', title: 'Solar Panel Raffle for Schools', org_name: 'EcoAction', ticket_price: 10, raised: 1100, goal: 8000, tickets_sold: 110, days_left: 10, placeholder_color: '#C0DD97', placeholder_emoji: '☀️', category: 'environment' },
    { id: 'r-008', title: 'Clean Water Well Project', org_name: 'AquaAid Global', ticket_price: 15, raised: 4500, goal: 6000, tickets_sold: 300, days_left: 5, placeholder_color: '#9FE1CB', placeholder_emoji: '💧', category: 'health' },
];

const MOCK_ORGS: NonprofitListItem[] = [
    { id: 'o-001', name: 'Ocean Rescue Alliance', description: { String: '', Valid: false }, image: { String: '', Valid: false }, ein: { String: '12-3456789', Valid: true }, categories: ['environment', 'ocean'], is_verified: true, is_following: true, active_raffles: 3, total_raised: 24000, follower_count: 1240 },
    { id: 'o-002', name: 'ArtReach Foundation', description: { String: '', Valid: false }, image: { String: '', Valid: false }, ein: { String: '98-7654321', Valid: true }, categories: ['arts'], is_verified: true, is_following: false, active_raffles: 1, total_raised: 8000, follower_count: 380 },
    { id: 'o-003', name: 'Paws & Hope Shelter', description: { String: '', Valid: false }, image: { String: '', Valid: false }, ein: { String: '55-1234567', Valid: true }, categories: ['animals'], is_verified: true, is_following: false, active_raffles: 2, total_raised: 12000, follower_count: 620 },
    { id: 'o-004', name: 'Literacy First', description: { String: '', Valid: false }, image: { String: '', Valid: false }, ein: { String: '44-9876543', Valid: true }, categories: ['education'], is_verified: true, is_following: false, active_raffles: 1, total_raised: 3000, follower_count: 210 },
    { id: 'o-005', name: 'Green Roots Initiative', description: { String: '', Valid: false }, image: { String: '', Valid: false }, ein: { String: '33-1122334', Valid: true }, categories: ['environment'], is_verified: false, is_following: false, active_raffles: 1, total_raised: 1800, follower_count: 95 },
    { id: 'o-006', name: 'AquaAid Global', description: { String: '', Valid: false }, image: { String: '', Valid: false }, ein: { String: '77-5566778', Valid: true }, categories: ['health'], is_verified: true, is_following: false, active_raffles: 1, total_raised: 9000, follower_count: 430 },
    { id: 'o-007', name: 'Play For All', description: { String: '', Valid: false }, image: { String: '', Valid: false }, ein: { String: '22-3344556', Valid: true }, categories: ['community'], is_verified: true, is_following: false, active_raffles: 1, total_raised: 5200, follower_count: 175 },
    { id: 'o-008', name: 'EcoAction', description: { String: '', Valid: false }, image: { String: '', Valid: false }, ein: { String: '66-7788990', Valid: true }, categories: ['environment'], is_verified: false, is_following: false, active_raffles: 1, total_raised: 2100, follower_count: 88 },
];

const PAGE_SIZE = 5;

// TODO: replace with real API calls
async function fetchRaffles(query: string, category: string, sort: string, page: number): Promise<RaffleSearchResult[]> {
    await new Promise(r => setTimeout(r, 400));
    let results = MOCK_RAFFLES;
    if (query) results = results.filter(r => r.title.toLowerCase().includes(query.toLowerCase()) || r.org_name.toLowerCase().includes(query.toLowerCase()));
    if (category !== 'all') results = results.filter(r => r.category === category);
    const start = page * PAGE_SIZE;
    return results.slice(start, start + PAGE_SIZE);
}

async function fetchOrgs(query: string, page: number): Promise<NonprofitListItem[]> {
    await new Promise(r => setTimeout(r, 400));
    let results = MOCK_ORGS;
    if (query) results = results.filter(o => o.name.toLowerCase().includes(query.toLowerCase()));
    const start = page * PAGE_SIZE;
    return results.slice(start, start + PAGE_SIZE);
}

// ─── Screen ───────────────────────────────────────────────────────────────────

export default function ExploreScreen() {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const params = useLocalSearchParams<{ tab?: string }>();

    const [tab, setTab] = useState<ExploreTab>((params.tab as ExploreTab) ?? 'raffles');
    const [query, setQuery] = useState('');
    const [category, setCategory] = useState('all');
    const [sortRaffle, setSortRaffle] = useState(SORT_RAFFLE_OPTIONS[0]);
    const [sortOrg, setSortOrg] = useState(SORT_ORG_OPTIONS[0]);
    const [showSortMenu, setShowSortMenu] = useState(false);

    // Raffle pagination
    const [raffles, setRaffles] = useState<RaffleSearchResult[]>([]);
    const [rfPage, setRfPage] = useState(0);
    const [rfLoading, setRfLoading] = useState(false);
    const [rfHasMore, setRfHasMore] = useState(true);
    const rfLoadingRef = useRef(false);

    // Org pagination
    const [orgs, setOrgs] = useState<NonprofitListItem[]>([]);
    const [orgPage, setOrgPage] = useState(0);
    const [orgLoading, setOrgLoading] = useState(false);
    const [orgHasMore, setOrgHasMore] = useState(true);
    const orgLoadingRef = useRef(false);

    const loadRaffles = useCallback(async (q: string, cat: string, sort: string, page: number, replace = false) => {
        if (rfLoadingRef.current) return;
        rfLoadingRef.current = true;
        setRfLoading(true);
        try {
            const items = await fetchRaffles(q, cat, sort, page);
            if (items.length < PAGE_SIZE) setRfHasMore(false);
            setRaffles(prev => replace ? items : [...prev, ...items]);
            setRfPage(page + 1);
        } finally {
            setRfLoading(false);
            rfLoadingRef.current = false;
        }
    }, []);

    const loadOrgs = useCallback(async (q: string, page: number, replace = false) => {
        if (orgLoadingRef.current) return;
        orgLoadingRef.current = true;
        setOrgLoading(true);
        try {
            const items = await fetchOrgs(q, page);
            if (items.length < PAGE_SIZE) setOrgHasMore(false);
            setOrgs(prev => replace ? items : [...prev, ...items]);
            setOrgPage(page + 1);
        } finally {
            setOrgLoading(false);
            orgLoadingRef.current = false;
        }
    }, []);

    // Initial load
    useEffect(() => { loadRaffles('', 'all', sortRaffle, 0, true); }, []);
    useEffect(() => { loadOrgs('', 0, true); }, []);

    // Re-search when query/category/sort changes (debounced)
    useEffect(() => {
        const t = setTimeout(() => {
            setRfHasMore(true);
            loadRaffles(query, category, sortRaffle, 0, true);
        }, 300);
        return () => clearTimeout(t);
    }, [query, category, sortRaffle]);

    useEffect(() => {
        const t = setTimeout(() => {
            setOrgHasMore(true);
            loadOrgs(query, 0, true);
        }, 300);
        return () => clearTimeout(t);
    }, [query]);

    const handleTabChange = (t: ExploreTab) => {
        setTab(t);
        setShowSortMenu(false);
    };

    const currentSort = tab === 'raffles' ? sortRaffle : sortOrg;
    const currentOptions = tab === 'raffles' ? SORT_RAFFLE_OPTIONS : SORT_ORG_OPTIONS;
    const placeholder = tab === 'raffles' ? 'Search raffles…' : 'Search organizations…';

    return (
        <View style={[styles.screen, { paddingTop: insets.top }]}>

            {/* ── Sticky header ── */}
            <View style={styles.stickyHeader}>
                <Text style={styles.screenTitle}>Explore</Text>
                <ExploreSearchBar
                    placeholder={placeholder}
                    onChangeText={setQuery}
                />
                <ExploreToggle
                    active={tab}
                    onSelect={handleTabChange}
                    raffleCount={raffles.length}
                    orgCount={orgs.length}
                />
            </View>

            {/* ── Category filter (raffles only) ── */}
            {tab === 'raffles' && (
                <View style={styles.catsWrap}>
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.catsScroll}
                    >
                        {CATEGORIES.map(cat => (
                            <TouchableOpacity
                                key={cat.id}
                                style={[styles.catPill, category === cat.id && styles.catPillActive]}
                                onPress={() => setCategory(cat.id)}
                                activeOpacity={0.75}
                            >
                                <Text style={[styles.catLabel, category === cat.id && styles.catLabelActive]}>
                                    {cat.emoji ? `${cat.emoji} ` : ''}{cat.label}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>
            )}

            {/* ── Sort bar ── */}
            <View style={styles.sortBar}>
                <Text style={styles.resultCount}>
                    {tab === 'raffles' ? `${raffles.length} raffles` : `${orgs.length} organizations`}
                </Text>
                <TouchableOpacity
                    style={styles.sortBtn}
                    onPress={() => setShowSortMenu(s => !s)}
                    activeOpacity={0.75}
                >
                    <Text style={styles.sortBtnText}>{currentSort}</Text>
                    <Ionicons name="chevron-down" size={13} color={Colors.primary} />
                </TouchableOpacity>
            </View>

            {/* ── Sort dropdown ── */}
            {showSortMenu && (
                <View style={styles.sortMenu}>
                    {currentOptions.map(opt => (
                        <TouchableOpacity
                            key={opt}
                            style={[styles.sortMenuItem, opt === currentSort && styles.sortMenuItemActive]}
                            onPress={() => {
                                if (tab === 'raffles') setSortRaffle(opt);
                                else setSortOrg(opt);
                                setShowSortMenu(false);
                            }}
                        >
                            <Text style={[styles.sortMenuText, opt === currentSort && styles.sortMenuTextActive]}>
                                {opt}
                            </Text>
                            {opt === currentSort && (
                                <Ionicons name="checkmark" size={14} color={Colors.primary} />
                            )}
                        </TouchableOpacity>
                    ))}
                </View>
            )}

            {/* ── Results ── */}
            {tab === 'raffles' ? (
                <FlatList
                    data={raffles}
                    keyExtractor={r => r.id}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                    renderItem={({ item }) => (
                        <RaffleSearchCard
                            raffle={item}
                            onPress={(id) => router.push(`/raffles/${id}` as any)}
                        />
                    )}
                    ItemSeparatorComponent={() => <View style={{ height: Spacing.sm }} />}
                    onEndReached={() => { if (rfHasMore && !rfLoadingRef.current) loadRaffles(query, category, sortRaffle, rfPage); }}
                    onEndReachedThreshold={0.4}
                    ListFooterComponent={rfLoading
                        ? <ActivityIndicator color={Colors.primary} style={styles.loader} />
                        : !rfHasMore && raffles.length > 0
                            ? <Text style={styles.endText}>All results shown</Text>
                            : null
                    }
                    ListEmptyComponent={!rfLoading ? <EmptyState tab="raffles" query={query} /> : null}
                />
            ) : (
                <FlatList
                    data={orgs}
                    keyExtractor={o => o.id}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                    renderItem={({ item }) => (
                        <NonprofitListCard
                            nonprofit={item}
                            onPress={(id) => router.push(`/nonprofits/${id}` as any)}
                            onFollowToggle={(id, following) => {
                                // TODO: call API to follow/unfollow
                                console.log(`${following ? 'Following' : 'Unfollowed'} org ${id}`);
                            }}
                        />
                    )}
                    ItemSeparatorComponent={() => <View style={{ height: Spacing.sm }} />}
                    onEndReached={() => { if (orgHasMore && !orgLoadingRef.current) loadOrgs(query, orgPage); }}
                    onEndReachedThreshold={0.4}
                    ListFooterComponent={orgLoading
                        ? <ActivityIndicator color={Colors.primary} style={styles.loader} />
                        : !orgHasMore && orgs.length > 0
                            ? <Text style={styles.endText}>All organizations shown</Text>
                            : null
                    }
                    ListEmptyComponent={!orgLoading ? <EmptyState tab="orgs" query={query} /> : null}
                />
            )}
        </View>
    );
}

// ─── Empty state ─────────────────────────────────────────────────────────────

function EmptyState({ tab, query }: { tab: ExploreTab; query: string }) {
    return (
        <View style={styles.empty}>
            <Ionicons
                name={tab === 'raffles' ? 'ticket-outline' : 'business-outline'}
                size={40}
                color={Colors.textTertiary}
            />
            <Text style={styles.emptyTitle}>
                {query ? `No ${tab === 'raffles' ? 'raffles' : 'organizations'} found` : 'Nothing here yet'}
            </Text>
            <Text style={styles.emptySub}>
                {query ? `Try a different search or remove filters` : `Check back soon`}
            </Text>
        </View>
    );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: Colors.background },

    stickyHeader: {
        backgroundColor: Colors.surface,
        borderBottomWidth: 0.5,
        borderBottomColor: Colors.border,
        paddingTop: Spacing.md,
    },
    screenTitle: {
        fontSize: Typography.size.xxl,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textPrimary,
        paddingHorizontal: Spacing.xl,
        marginBottom: Spacing.xs,
    },

    catsWrap: {
        backgroundColor: Colors.surface,
        borderBottomWidth: 0.5,
        borderBottomColor: Colors.border,
    },
    catsScroll: {
        paddingHorizontal: Spacing.xl,
        paddingVertical: Spacing.sm,
        gap: Spacing.sm,
    },
    catPill: {
        paddingHorizontal: Spacing.md,
        paddingVertical: 6,
        borderRadius: Radius.full,
        borderWidth: 0.5,
        borderColor: Colors.border,
        backgroundColor: Colors.surface,
    },
    catPillActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
    catLabel: {
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sansMedium,
        color: Colors.textSecondary,
    },
    catLabelActive: { color: Colors.white },

    sortBar: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: Spacing.xl,
        paddingVertical: Spacing.sm,
        backgroundColor: Colors.surface,
        borderBottomWidth: 0.5,
        borderBottomColor: Colors.border,
    },
    resultCount: {
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textTertiary,
    },
    sortBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    sortBtnText: {
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.primary,
    },

    sortMenu: {
        backgroundColor: Colors.surface,
        borderBottomWidth: 0.5,
        borderBottomColor: Colors.border,
        zIndex: 10,
    },
    sortMenuItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: Spacing.xl,
        paddingVertical: Spacing.md,
        borderBottomWidth: 0.5,
        borderBottomColor: Colors.borderMuted,
    },
    sortMenuItemActive: { backgroundColor: Colors.primaryBg },
    sortMenuText: {
        fontSize: Typography.size.base,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textSecondary,
    },
    sortMenuTextActive: {
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.primary,
    },

    listContent: {
        padding: Spacing.xl,
        paddingBottom: Spacing.xxxl,
    },

    loader: { paddingVertical: Spacing.xl },
    endText: {
        textAlign: 'center',
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textTertiary,
        paddingVertical: Spacing.xl,
    },

    empty: {
        paddingTop: 60,
        alignItems: 'center',
        gap: Spacing.sm,
    },
    emptyTitle: {
        fontSize: Typography.size.lg,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textPrimary,
    },
    emptySub: {
        fontSize: Typography.size.base,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textTertiary,
        textAlign: 'center',
    },
});

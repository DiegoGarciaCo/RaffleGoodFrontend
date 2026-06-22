import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
    View, FlatList, StyleSheet,
    ActivityIndicator, RefreshControl,
    Text, TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import {
    RafflesListResponse,
    RaffleFilterTab,
} from '../lib/definitions/nonprofit/ManagedRaffle';
import { matchesFilter, matchesSearch } from '../utils/managedRaffleHelpers';
import { RafflesHeader } from '../components/raffles/RafflesHeader';
import { ManagedRaffleCard } from '../components/raffles/ManagedRaffleCard';
import { ExploreSearchBar } from '../components/explore/ExploreSearchBar';
import { Colors, Spacing, Radius, Typography } from '../theme/colors';
import { RaffleFilterTabs } from '@/components/raffles/RaffleFilterTabs';

const NP_PURPLE = '#534AB7';

// ─── Mock data ────────────────────────────────────────────────────────────────
// TODO: replace with GET /nonprofits/me/raffles

async function fetchRaffles(): Promise<RafflesListResponse> {
    await new Promise(r => setTimeout(r, 500));
    return {
        counts: { active: 3, drafts: 2, drawing: 0, completed: 22, total: 27 },
        has_more: false,
        page: 1,
        raffles: [
            {
                id: 'r-001',
                title: 'Community Food Pantry Fundraiser',
                status: 'active',
                ticket_price: 5,
                tickets_sold: 1240,
                max_tickets: 2000,
                draw_at: new Date(Date.now() + 4 * 86400000).toISOString(),
                raised: 6200,
                winner_count: 0,
                prize_claimed: false,
                is_complete_draft: true,
                missing_fields: [],
                created_at: new Date(Date.now() - 10 * 86400000).toISOString(),
            },
            {
                id: 'r-002',
                title: 'Back-to-School Supply Drive',
                status: 'ending_soon',
                ticket_price: 5,
                tickets_sold: 380,
                max_tickets: 500,
                draw_at: new Date(Date.now() + 5 * 3600000).toISOString(),
                raised: 1900,
                winner_count: 0,
                prize_claimed: false,
                is_complete_draft: true,
                missing_fields: [],
                created_at: new Date(Date.now() - 20 * 86400000).toISOString(),
            },
            {
                id: 'r-003',
                title: 'Single Mothers Support Fund',
                status: 'active',
                ticket_price: 10,
                tickets_sold: 310,
                max_tickets: 1000,
                draw_at: new Date(Date.now() + 12 * 86400000).toISOString(),
                raised: 3100,
                winner_count: 0,
                prize_claimed: false,
                is_complete_draft: true,
                missing_fields: [],
                created_at: new Date(Date.now() - 5 * 86400000).toISOString(),
            },
            {
                id: 'r-004',
                title: 'Holiday Giving Campaign 2026',
                status: 'draft',
                ticket_price: 10,
                tickets_sold: 0,
                max_tickets: 1500,
                draw_at: null,
                raised: 0,
                winner_count: 0,
                prize_claimed: false,
                is_complete_draft: false,
                missing_fields: ['draw date', 'prize description'],
                created_at: new Date(Date.now() - 2 * 86400000).toISOString(),
            },
            {
                id: 'r-005',
                title: 'Hunger Relief Emergency Appeal',
                status: 'draft',
                ticket_price: 5,
                tickets_sold: 0,
                max_tickets: null,
                draw_at: null,
                raised: 0,
                winner_count: 0,
                prize_claimed: false,
                is_complete_draft: false,
                missing_fields: ['draw date'],
                created_at: new Date(Date.now() - 1 * 86400000).toISOString(),
            },
            {
                id: 'r-006',
                title: 'Easter Food Basket Drive',
                status: 'completed',
                ticket_price: 5,
                tickets_sold: 500,
                max_tickets: 500,
                draw_at: new Date(Date.now() - 45 * 86400000).toISOString(),
                raised: 2500,
                winner_count: 1,
                prize_claimed: true,
                is_complete_draft: true,
                missing_fields: [],
                created_at: new Date(Date.now() - 75 * 86400000).toISOString(),
            },
            {
                id: 'r-007',
                title: 'Winter Coat & Blanket Fund',
                status: 'completed',
                ticket_price: 5,
                tickets_sold: 1200,
                max_tickets: 1200,
                draw_at: new Date(Date.now() - 120 * 86400000).toISOString(),
                raised: 6000,
                winner_count: 3,
                prize_claimed: true,
                is_complete_draft: true,
                missing_fields: [],
                created_at: new Date(Date.now() - 150 * 86400000).toISOString(),
            },
            {
                id: 'r-008',
                title: 'Back-to-School Drive 2025',
                status: 'completed',
                ticket_price: 5,
                tickets_sold: 800,
                max_tickets: 1000,
                draw_at: new Date(Date.now() - 200 * 86400000).toISOString(),
                raised: 4000,
                winner_count: 2,
                prize_claimed: true,
                is_complete_draft: true,
                missing_fields: [],
                created_at: new Date(Date.now() - 230 * 86400000).toISOString(),
            },
        ],
    };
}

// ─── Screen ───────────────────────────────────────────────────────────────────

export default function NonprofitRafflesScreen() {
    const router = useRouter();
    const insets = useSafeAreaInsets();

    const [data, setData] = useState<RafflesListResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [filter, setFilter] = useState<RaffleFilterTab>('all');
    const [query, setQuery] = useState('');

    const load = useCallback(async (silent = false) => {
        if (!silent) setLoading(true);
        try {
            const res = await fetchRaffles();
            setData(res);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => { load(); }, [load]);

    // Client-side filter + search
    const filtered = useMemo(() => {
        if (!data) return [];
        return data.raffles
            .filter(r => matchesFilter(r, filter))
            .filter(r => matchesSearch(r, query));
    }, [data, filter, query]);

    // ── Handlers ────────────────────────────────────────────────────────────
    const goToRaffle = (id: string) => router.push(`/(nonprofit)/raffles/${id}` as any);
    const goToDraw = (id: string) => router.push(`/draw/${id}` as any);
    const goToStats = (id: string) => router.push(`/(nonprofit)/analytics?raffleId=${id}` as any);
    const goToCreate = () => router.push('/(nonprofit)/create' as any);

    const handlePublish = (id: string) => {
        // TODO: POST /raffles/:id/publish
        console.log('Publishing', id);
    };

    const handleDelete = (id: string) => {
        // TODO: DELETE /raffles/:id
        setData(prev => prev ? {
            ...prev,
            raffles: prev.raffles.filter(r => r.id !== id),
            counts: { ...prev.counts, drafts: prev.counts.drafts - 1, total: prev.counts.total - 1 },
        } : prev);
    };

    const handleDuplicate = (id: string) => {
        // TODO: POST /raffles/:id/duplicate
        console.log('Duplicating', id);
    };

    const handleExport = (id: string) => {
        // TODO: GET /raffles/:id/export-csv
        console.log('Exporting', id);
    };

    const handleShare = (id: string) => {
        // TODO: Share.share({ message: `https://rafflegood.com/raffles/${id}` });
        console.log('Sharing', id);
    };

    if (loading) {
        return (
            <View style={[styles.centered, { paddingTop: insets.top }]}>
                <ActivityIndicator size="large" color={NP_PURPLE} />
            </View>
        );
    }

    return (
        <View style={styles.screen}>
            <FlatList
                data={filtered}
                keyExtractor={r => r.id}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={[
                    styles.list,
                    { paddingBottom: insets.bottom + 80 },
                ]}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={() => { setRefreshing(true); load(true); }}
                        tintColor={NP_PURPLE}
                    />
                }
                ItemSeparatorComponent={() => (
                    <View style={{ height: Spacing.sm, marginHorizontal: Spacing.xl }} />
                )}

                ListHeaderComponent={
                    <View>
                        {/* Purple hero header */}
                        <View style={{ paddingTop: insets.top }}>
                            <RafflesHeader
                                counts={{
                                    active: data!.counts.active,
                                    drafts: data!.counts.drafts,
                                    completed: data!.counts.completed,
                                }}
                                onNewRaffle={goToCreate}
                            />
                        </View>

                        {/* Card body pulled over hero */}
                        <View style={styles.cardLift}>
                            {/* Filter tabs */}
                            <RaffleFilterTabs
                                active={filter}
                                onSelect={setFilter}
                                drawingCount={data!.counts.drawing}
                            />

                            {/* Search bar */}
                            <View style={styles.searchWrap}>
                                <ExploreSearchBar
                                    placeholder="Search raffles…"
                                    onChangeText={setQuery}
                                />
                            </View>
                        </View>
                    </View>
                }

                renderItem={({ item }) => (
                    <View style={{ paddingHorizontal: Spacing.xl }}>
                        <ManagedRaffleCard
                            raffle={item}
                            onEdit={goToRaffle}
                            onStats={goToStats}
                            onViewDraw={goToDraw}
                            onPublish={handlePublish}
                            onDelete={handleDelete}
                            onDuplicate={handleDuplicate}
                            onExport={handleExport}
                            onShare={handleShare}
                        />
                    </View>
                )}

                ListEmptyComponent={
                    <View style={{ paddingHorizontal: Spacing.xl }}>
                        <View style={styles.empty}>
                            <View style={styles.emptyIconWrap}>
                                <Ionicons name="ticket-outline" size={36} color={Colors.textTertiary} />
                            </View>
                            <Text style={styles.emptyTitle}>
                                {query ? 'No raffles match your search' : `No ${filter === 'all' ? '' : filter} raffles yet`}
                            </Text>
                            {!query && filter === 'all' && (
                                <TouchableOpacity style={styles.emptyBtn} onPress={goToCreate}>
                                    <Ionicons name="add" size={16} color="#fff" />
                                    <Text style={styles.emptyBtnText}>Create your first raffle</Text>
                                </TouchableOpacity>
                            )}
                        </View>
                    </View>
                }
            />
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

    // Card body pulled up over the purple hero
    cardLift: {
        backgroundColor: Colors.background,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        marginTop: -20,
        overflow: 'hidden',
    },

    searchWrap: {
        backgroundColor: Colors.surface,
        borderBottomWidth: 0.5,
        borderBottomColor: Colors.border,
        paddingHorizontal: 0,
    },

    list: {
        paddingTop: Spacing.md,
    },

    // Empty state
    empty: {
        paddingTop: 60,
        alignItems: 'center',
        gap: Spacing.md,
        paddingHorizontal: Spacing.xxxl,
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
    emptyBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.sm,
        backgroundColor: NP_PURPLE,
        paddingHorizontal: Spacing.xl,
        paddingVertical: Spacing.md,
        borderRadius: Radius.full,
        marginTop: Spacing.sm,
    },
    emptyBtnText: {
        fontSize: Typography.size.base,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: '#fff',
    },
});

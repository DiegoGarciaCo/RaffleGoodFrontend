import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View, FlatList, StyleSheet,
  ActivityIndicator, RefreshControl,
  Text, TouchableOpacity, Share, Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import {
  RafflesListResponse,
  RaffleFilterTab,
  ManagedRaffle,
  ManagedRaffleStatus,
} from '../lib/definitions/nonprofit/ManagedRaffle';
import { matchesFilter, matchesSearch } from '../utils/managedRaffleHelpers';
import { RafflesHeader } from '../components/raffles/RafflesHeader';
import { ManagedRaffleCard } from '../components/raffles/ManagedRaffleCard';
import { ExploreSearchBar } from '../components/explore/ExploreSearchBar';
import { Colors, Spacing, Radius, Typography } from '../theme/colors';
import { RaffleFilterTabs } from '@/components/raffles/RaffleFilterTabs';
import {
  listMyRaffles, publishRaffle, deleteRaffle, getRaffle, createRaffle,
  nullStr, nullInt, nullTime,
  type RaffleDetail,
} from '../lib/data';

const NP_PURPLE = '#534AB7';
const ENDING_SOON_MS = 24 * 60 * 60 * 1000;

// ─── Adapter: backend listMyRaffles() (RaffleDetail[]) → RafflesListResponse ───

function mapManagedStatus(s: string, endingSoon: boolean): ManagedRaffleStatus {
  switch (s) {
    case 'active': return endingSoon ? 'ending_soon' : 'active';
    case 'draft': return 'draft';
    case 'drawing': return 'drawing';
    case 'completed': return 'completed';
    case 'cancelled': return 'cancelled';
    case 'closed': return 'active';   // sold out, awaiting draw — still managed as active
    default: return 'active';
  }
}

function toManaged(r: RaffleDetail): ManagedRaffle {
  const price = Number(nullStr(r.ticket_price) ?? '0') || 0;
  const sold = r.tickets_sold ?? 0;
  const max = nullInt(r.max_tickets);            // number | null
  const drawIso = nullTime(r.draw_at);           // ISO string | null
  const drawMs = drawIso ? new Date(drawIso).getTime() : 0;
  const endingSoon =
    r.status === 'active' && !!drawIso && drawMs > Date.now() && drawMs - Date.now() <= ENDING_SOON_MS;

  // Draft readiness: we can only reliably check the draw date from this payload
  // (prize completeness needs prize_tiers, which the list endpoint doesn't return).
  const missing = !drawIso ? ['draw date'] : [];
  const isDraft = r.status === 'draft';

  return {
    id: r.id,
    title: r.title,
    status: mapManagedStatus(r.status, endingSoon),
    ticket_price: price,
    tickets_sold: sold,
    max_tickets: max,
    draw_at: drawIso,
    raised: Math.round(sold * price),
    winner_count: (r as any).winner_count ?? 0,
    prize_claimed: !!(r as any).prize_claimed,
    is_complete_draft: isDraft ? missing.length === 0 : true,
    missing_fields: isDraft ? missing : [],
    created_at: r.created_at,
  };
}

function computeCounts(rs: ManagedRaffle[]): RafflesListResponse['counts'] {
  let active = 0, drafts = 0, drawing = 0, completed = 0;
  for (const r of rs) {
    if (r.status === 'active' || r.status === 'ending_soon') active++;
    else if (r.status === 'draft') drafts++;
    else if (r.status === 'drawing') drawing++;
    else if (r.status === 'completed' || r.status === 'cancelled') completed++;
  }
  return { active, drafts, drawing, completed, total: rs.length };
}

async function loadRafflesResponse(): Promise<RafflesListResponse> {
  // Management screen filters/searches client-side, so pull the whole set once.
  const rows = await listMyRaffles({ status: 'all', limit: 200 });
  const raffles = rows.map(toManaged);
  return { raffles, counts: computeCounts(raffles), has_more: false, page: 1 };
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
      const res = await loadRafflesResponse();
      setData(res);
    } catch {
      setData({ raffles: [], counts: { active: 0, drafts: 0, drawing: 0, completed: 0, total: 0 }, has_more: false, page: 1 });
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

  // ── Navigation ─────────────────────────────────────────────────────────────
  const goToRaffle = (id: string) => router.push(`/(nonprofit)/raffles/${id}` as any);
  const goToDraw = (id: string) => router.push(`/draw/${id}` as any);
  const goToStats = (id: string) => router.push(`/(nonprofit)/analytics?raffleId=${id}` as any);
  const goToCreate = () => router.push('/(nonprofit)/create' as any);

  // ── Actions (wired to the API) ───────────────────────────────────────────────
  const handlePublish = async (id: string) => {
    try {
      await publishRaffle(id);
      load(true);
    } catch {
      Alert.alert('Could not publish', 'Make sure the raffle has all required fields filled, then try again.');
    }
  };

  const handleDelete = (id: string) => {
    // optimistic removal; resync on failure
    setData(prev => prev ? {
      ...prev,
      raffles: prev.raffles.filter(r => r.id !== id),
      counts: {
        ...prev.counts,
        drafts: Math.max(0, prev.counts.drafts - 1),
        total: Math.max(0, prev.counts.total - 1),
      },
    } : prev);
    deleteRaffle(id).catch(() => load(true));
  };

  const handleDuplicate = async (id: string) => {
    // No duplicate endpoint — compose from getRaffle + createRaffle as a draft.
    try {
      const { raffle: r, prize_tiers } = await getRaffle(id);
      await createRaffle({
        category_id: r.category_id,
        title: `${r.title} (copy)`,
        description: nullStr(r.description) ?? '',
        status: 'draft',
        ticket_strategy: r.ticket_strategy,
        ticket_assignment_strategy: r.ticket_assignment_strategy,
        draw_strategy: r.draw_strategy,
        ticket_price: nullStr(r.ticket_price) ?? '0',
        free_tickets: r.free_tickets ?? 0,
        free_ticket_start_range: nullInt(r.free_ticket_start_range) ?? 0,
        free_ticket_end_range: nullInt(r.free_ticket_end_range) ?? 0,
        max_tickets: nullInt(r.max_tickets) ?? 0,
        attributes: r.attributes ?? {},
        image_urls: r.image_urls ?? [],
        prize_tiers: (prize_tiers ?? []).map(p => ({
          rank: p.rank,
          title: p.title,
          description: nullStr(p.description) ?? '',
          value_cents: nullInt(p.value_cents) ?? 0,
        })),
        winner_count: Math.max(1, (prize_tiers ?? []).length),
      });
      load(true);
    } catch {
      Alert.alert('Could not duplicate', 'Something went wrong duplicating this raffle. Please try again.');
    }
  };

  const handleExport = (_id: string) => {
    // Needs a backend CSV endpoint (see note) — honest placeholder for now.
    Alert.alert('Export coming soon', 'Ticket-data CSV export isn’t available yet.');
  };

  const handleShare = async (id: string) => {
    await Share.share({ message: `Check out this raffle on RaffleGood! https://rafflegood.com/raffles/${id}` });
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

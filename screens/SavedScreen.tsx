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
import { RaffleSearchResult } from '../components/explore/RaffleSearchCard';
import { NonprofitListItem } from '../lib/definitions/nonprofits/Nonprofit';
import { RaffleSearchCard } from '../components/explore/RaffleSearchCard';
import { NonprofitListCard } from '../components/nonprofit/NonprofitListCard';
import { Colors, Spacing, Radius, Typography } from '../theme/colors';
import {
  listSavedRaffles, listFollowing, unsaveRaffle, unfollowNonprofit,
  nullStr, nullInt, nullTime,
} from '../lib/data';

// ─── Tab type ─────────────────────────────────────────────────────────────────

type SavedTab = 'raffles' | 'following';

// ─── Mapping: backend flat rows → nested definition shapes ─────────────────────

const CARD_COLORS = ['#9FE1CB', '#B5D4F4', '#FAC775', '#F4C0D1', '#C0DD97', '#D4C4F4'];
const CARD_EMOJI = ['🎁', '🎟️', '🌟', '🎀', '🎉', '✨'];
function hashIndex(id: string, mod: number): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return h % mod;
}
function daysLeft(iso: string | null): number {
  if (!iso) return 0;
  const ms = new Date(iso).getTime() - Date.now();
  return Math.max(0, Math.ceil(ms / 86_400_000));
}

function rowToSearchResult(r: any): RaffleSearchResult {
  const price = Number(nullStr(r.ticket_price) ?? '0') || 0;
  const sold = r.tickets_sold ?? 0;
  const max = nullInt(r.max_tickets) ?? 0;
  return {
    id: r.id,
    title: r.title,
    org_name: nullStr(r.nonprofit_name) ?? '',
    ticket_price: price,
    tickets_sold: sold,
    raised: Math.round(sold * price),
    goal: Math.round(max * price),
    days_left: daysLeft(nullTime(r.draw_at)),
    placeholder_color: CARD_COLORS[hashIndex(r.id, CARD_COLORS.length)],
    placeholder_emoji: CARD_EMOJI[hashIndex(r.id, CARD_EMOJI.length)],
    category: r.category_slug,
  };
}

function rowToSavedRaffle(r: any): SavedRaffle {
  return { saved_at: r.saved_at, raffle: rowToSearchResult(r) };
}

function rowToFollowedOrg(r: any): FollowedOrg {
  const nonprofit: NonprofitListItem = {
    id: r.id,
    name: r.name,
    description: r.description,
    image: r.image,
    ein: r.ein,
    categories: r.categories ?? [],
    is_verified: !!r.is_verified,   // see note: pending nonprofit_verifications wiring
    is_following: true,             // it's the following list
    active_raffles: r.active_raffles ?? 0,
    total_raised: Math.round((r.total_raised_cents ?? 0) / 100),
    follower_count: r.follower_count ?? 0,
  };
  return { followed_at: r.followed_at, nonprofit };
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
      const [savedRows, followRows] = await Promise.all([
        listSavedRaffles(),
        listFollowing(),
      ]);
      setRaffles((savedRows as any[]).map(rowToSavedRaffle));
      setOrgs((followRows as any[]).map(rowToFollowedOrg));
    } catch {
      setRaffles([]);
      setOrgs([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleUnsaveRaffle = (id: string) => {
    setRaffles(prev => prev.filter(s => s.raffle.id !== id)); // optimistic
    unsaveRaffle(id).catch(() => load(true)); // on failure, reload to resync
  };

  const handleUnfollow = (id: string) => {
    setOrgs(prev => prev.filter(f => f.nonprofit.id !== id)); // optimistic
    unfollowNonprofit(id).catch(() => load(true));
  };

  const handleRafflePress = (id: string) => router.push(`/raffles/${id}` as any);
  const handleOrgPress = (id: string) => router.push(`/nonprofits/${id}` as any);

  if (loading) {
    return (
      <View style={[styles.centered, { paddingTop: insets.top }]}>
        <ActivityIndicator color={Colors.primary} size="large" />
      </View>
    );
  }

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>

      <View style={styles.header}>
        <Text style={styles.title}>Saved</Text>

        <View style={styles.toggleRow}>
          <TouchableOpacity
            style={[styles.toggleTab, tab === 'raffles' && styles.toggleTabActive]}
            onPress={() => setTab('raffles')}
            activeOpacity={0.75}
            accessibilityRole="tab"
            accessibilityState={{ selected: tab === 'raffles' }}
          >
            <Text style={[styles.toggleLabel, tab === 'raffles' && styles.toggleLabelActive]}>Raffles</Text>
            {raffles.length > 0 && (
              <View style={[styles.countBadge, tab === 'raffles' && styles.countBadgeActive]}>
                <Text style={[styles.countText, tab === 'raffles' && styles.countTextActive]}>{raffles.length}</Text>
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
            <Text style={[styles.toggleLabel, tab === 'following' && styles.toggleLabelActive]}>Following</Text>
            {orgs.length > 0 && (
              <View style={[styles.countBadge, tab === 'following' && styles.countBadgeActive]}>
                <Text style={[styles.countText, tab === 'following' && styles.countTextActive]}>{orgs.length}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {tab === 'raffles' && (
        <FlatList
          data={raffles}
          keyExtractor={item => item.raffle.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(true); }} tintColor={Colors.primary} />}
          ItemSeparatorComponent={() => <View style={{ height: Spacing.sm }} />}
          renderItem={({ item }) => (
            <SwipeableRaffleCard saved={item} onPress={handleRafflePress} onUnsave={handleUnsaveRaffle} />
          )}
          ListEmptyComponent={<SavedEmptyState tab="raffles" onExplore={() => router.push('/(participant)/explore' as any)} />}
          ListFooterComponent={raffles.length > 0 ? <Text style={styles.footerHint}>Swipe left to remove</Text> : null}
        />
      )}

      {tab === 'following' && (
        <FlatList
          data={orgs}
          keyExtractor={item => item.nonprofit.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(true); }} tintColor={Colors.primary} />}
          ItemSeparatorComponent={() => <View style={{ height: Spacing.sm }} />}
          renderItem={({ item }) => (
            <NonprofitListCard
              nonprofit={item.nonprofit}
              onPress={handleOrgPress}
              onFollowToggle={(id, following) => { if (!following) handleUnfollow(id); }}
            />
          )}
          ListEmptyComponent={<SavedEmptyState tab="following" onExplore={() => router.push('/(participant)/explore?tab=orgs' as any)} />}
          ListFooterComponent={orgs.length > 0 ? <Text style={styles.footerHint}>Tap an org to view their profile</Text> : null}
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
    <TouchableOpacity style={styles.swipeAction} onPress={() => onUnsave(saved.raffle.id)} activeOpacity={0.85}>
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
        <RaffleSearchCard raffle={saved.raffle} onPress={onPress} />
        <Text style={styles.savedAt}>Saved {formatRelativeDate(saved.saved_at)}</Text>
      </View>
    </ReanimatedSwipeable>
  );
}

// ─── Empty state ──────────────────────────────────────────────────────────────

function SavedEmptyState({ tab, onExplore }: { tab: SavedTab; onExplore: () => void }) {
  const isRaffles = tab === 'raffles';
  return (
    <View style={styles.empty}>
      <View style={styles.emptyIconWrap}>
        <Ionicons name={isRaffles ? 'heart-outline' : 'business-outline'} size={36} color={Colors.textTertiary} />
      </View>
      <Text style={styles.emptyTitle}>{isRaffles ? 'No saved raffles yet' : 'Not following anyone yet'}</Text>
      <Text style={styles.emptySub}>
        {isRaffles
          ? 'Open a raffle and tap the heart icon to save it here'
          : 'Follow organizations you love to keep up with their raffles'}
      </Text>
      <TouchableOpacity style={styles.emptyBtn} onPress={onExplore} activeOpacity={0.8}>
        <Ionicons name="search-outline" size={15} color={Colors.white} />
        <Text style={styles.emptyBtnText}>{isRaffles ? 'Browse raffles' : 'Find organizations'}</Text>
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
  screen: { flex: 1, backgroundColor: Colors.background },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.background },
  header: {
    backgroundColor: Colors.surface, borderBottomWidth: 0.5, borderBottomColor: Colors.border,
    paddingHorizontal: Spacing.xl, paddingTop: Spacing.md, paddingBottom: Spacing.md,
  },
  title: { fontSize: Typography.size.xxl, fontFamily: Typography.fontFamily.sansSemiBold, color: Colors.textPrimary, marginBottom: Spacing.md },
  toggleRow: { flexDirection: 'row', backgroundColor: Colors.background, borderRadius: Radius.md, padding: 3, gap: 3 },
  toggleTab: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 8, borderRadius: Radius.sm },
  toggleTabActive: { backgroundColor: Colors.surface, borderWidth: 0.5, borderColor: Colors.border },
  toggleLabel: { fontSize: Typography.size.sm, fontFamily: Typography.fontFamily.sansMedium, color: Colors.textTertiary },
  toggleLabelActive: { fontFamily: Typography.fontFamily.sansSemiBold, color: Colors.textPrimary },
  countBadge: { backgroundColor: Colors.borderMuted, borderRadius: Radius.full, paddingHorizontal: 7, paddingVertical: 1, minWidth: 20, alignItems: 'center' },
  countBadgeActive: { backgroundColor: Colors.primaryBg },
  countText: { fontSize: Typography.size.xs, fontFamily: Typography.fontFamily.sansSemiBold, color: Colors.textTertiary },
  countTextActive: { color: Colors.primaryDark },
  listContent: { padding: Spacing.xl, paddingBottom: Spacing.xxxl },
  cardWrap: { backgroundColor: Colors.background },
  savedAt: { fontSize: Typography.size.xs, fontFamily: Typography.fontFamily.sans, color: Colors.textTertiary, marginTop: 4, marginLeft: 2 },
  swipeAction: { backgroundColor: Colors.danger, justifyContent: 'center', alignItems: 'center', width: 88, borderRadius: Radius.lg, gap: 3, marginLeft: Spacing.sm },
  swipeActionText: { fontSize: Typography.size.xs, fontFamily: Typography.fontFamily.sansSemiBold, color: Colors.white },
  footerHint: { textAlign: 'center', fontSize: Typography.size.xs, fontFamily: Typography.fontFamily.sans, color: Colors.textTertiary, paddingTop: Spacing.lg, paddingBottom: Spacing.sm },
  empty: { paddingTop: 64, alignItems: 'center', paddingHorizontal: Spacing.xxxl, gap: Spacing.md },
  emptyIconWrap: { width: 72, height: 72, borderRadius: Radius.full, backgroundColor: Colors.borderMuted, alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.sm },
  emptyTitle: { fontSize: Typography.size.lg, fontFamily: Typography.fontFamily.sansSemiBold, color: Colors.textPrimary, textAlign: 'center' },
  emptySub: { fontSize: Typography.size.base, fontFamily: Typography.fontFamily.sans, color: Colors.textTertiary, textAlign: 'center', lineHeight: 21 },
  emptyBtn: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, backgroundColor: Colors.primary, paddingHorizontal: Spacing.xl, paddingVertical: Spacing.md, borderRadius: Radius.full, marginTop: Spacing.sm },
  emptyBtnText: { fontSize: Typography.size.base, fontFamily: Typography.fontFamily.sansSemiBold, color: Colors.white },
});

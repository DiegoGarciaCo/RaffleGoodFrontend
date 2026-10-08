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
import {
  listRaffles, searchRaffles, listNonprofits,
  nullStr, nullInt, nullTime, followNonprofit, unfollowNonprofit,
  type RaffleListItem,
} from '../lib/data';

// ─── Category filters ──────────────────────────────────────────────────────────
// Prize categories from the `categories` table (depth 0, so path == slug). `id`
// is the category path that listRaffles({ category }) filters on server-side.
const CATEGORIES = [
  { id: 'all', label: 'All', emoji: '' },
  { id: 'electronics', label: 'Electronics', emoji: '📱' },
  { id: 'vehicles', label: 'Vehicles', emoji: '🚗' },
  { id: 'clothing', label: 'Clothing', emoji: '👕' },
  { id: 'cash', label: 'Cash', emoji: '💵' },
  { id: 'home-garden', label: 'Home & Garden', emoji: '🏡' },
  { id: 'experiences', label: 'Experiences', emoji: '🎟️' },
];

const SORT_RAFFLE_OPTIONS = ['Ending soon', 'Newest', 'Most funded', 'Price: low', 'Price: high'];
const SORT_ORG_OPTIONS = ['Most active', 'Most raised', 'Most followed', 'Alphabetical'];

// Display label → backend sort param.
const RAFFLE_SORT_PARAM: Record<string, string> = {
  'Ending soon': 'ending_soon',
  'Newest': 'newest',
  'Most funded': 'most_funded',
  'Price: low': 'price_asc',
  'Price: high': 'price_desc',
};
const ORG_SORT_PARAM: Record<string, string> = {
  'Most active': 'most_active',
  'Most raised': 'most_raised',
  'Most followed': 'most_followed',
  'Alphabetical': 'alphabetical',
};

const PAGE_SIZE = 5;

// ─── Mapping: backend rows → card props ────────────────────────────────────────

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
function toSearchResult(r: RaffleListItem): RaffleSearchResult {
  const price = Number(nullStr(r.ticket_price) ?? '0') || 0;
  const sold = r.tickets_sold ?? 0;
  const max = nullInt(r.max_tickets) ?? 0;
  return {
    id: r.id,
    title: r.title,
    org_name: nullStr((r as any).nonprofit_name) ?? '',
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

// ─── Real fetchers ──────────────────────────────────────────────────────────────

async function fetchRaffles(query: string, category: string, sort: string, page: number): Promise<RaffleSearchResult[]> {
  const offset = page * PAGE_SIZE;
  const sortParam = RAFFLE_SORT_PARAM[sort];
  // Search ignores category + sort (the search endpoint takes neither);
  // otherwise pass the selected category path and sort to the browse endpoint.
  const rows = query
    ? await searchRaffles(query, { limit: PAGE_SIZE, offset })
    : await listRaffles({
      limit: PAGE_SIZE,
      offset,
      ...(category && category !== 'all' ? { category } : {}),
      ...(sortParam ? { sort: sortParam } : {}),
    });
  return rows.map(toSearchResult);
}

async function fetchOrgs(query: string, sort: string, page: number): Promise<NonprofitListItem[]> {
  const offset = page * PAGE_SIZE;
  const sortParam = ORG_SORT_PARAM[sort];
  const rows = await listNonprofits({
    q: query || undefined,
    limit: PAGE_SIZE,
    offset,
    ...(sortParam ? { sort: sortParam } : {}),
  });
  return rows as unknown as NonprofitListItem[];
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

  const [raffles, setRaffles] = useState<RaffleSearchResult[]>([]);
  const [rfPage, setRfPage] = useState(0);
  const [rfLoading, setRfLoading] = useState(false);
  const [rfHasMore, setRfHasMore] = useState(true);
  const rfLoadingRef = useRef(false);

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
    } catch {
      if (replace) setRaffles([]);
      setRfHasMore(false);
    } finally {
      setRfLoading(false);
      rfLoadingRef.current = false;
    }
  }, []);

  const loadOrgs = useCallback(async (q: string, sort: string, page: number, replace = false) => {
    if (orgLoadingRef.current) return;
    orgLoadingRef.current = true;
    setOrgLoading(true);
    try {
      const items = await fetchOrgs(q, sort, page);
      if (items.length < PAGE_SIZE) setOrgHasMore(false);
      setOrgs(prev => replace ? items : [...prev, ...items]);
      setOrgPage(page + 1);
    } catch {
      if (replace) setOrgs([]);
      setOrgHasMore(false);
    } finally {
      setOrgLoading(false);
      orgLoadingRef.current = false;
    }
  }, []);

  useEffect(() => { loadRaffles('', 'all', sortRaffle, 0, true); }, []);
  useEffect(() => { loadOrgs('', sortOrg, 0, true); }, []);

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
      loadOrgs(query, sortOrg, 0, true);
    }, 300);
    return () => clearTimeout(t);
  }, [query, sortOrg]);

  const handleTabChange = (t: ExploreTab) => {
    setTab(t);
    setShowSortMenu(false);
  };

  async function handleFollowToggle(id: string, following: boolean) {
    // optimistic update
    setOrgs(prev => prev.map(o => (o.id === id ? { ...o, is_following: following } : o)));
    try {
      if (following) await followNonprofit(id);
      else await unfollowNonprofit(id);
    } catch {
      // revert on failure
      setOrgs(prev => prev.map(o => (o.id === id ? { ...o, is_following: !following } : o)));
    }
  }

  const currentSort = tab === 'raffles' ? sortRaffle : sortOrg;
  const currentOptions = tab === 'raffles' ? SORT_RAFFLE_OPTIONS : SORT_ORG_OPTIONS;
  const placeholder = tab === 'raffles' ? 'Search raffles…' : 'Search organizations…';

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>

      <View style={styles.stickyHeader}>
        <Text style={styles.screenTitle}>Explore</Text>
        <ExploreSearchBar placeholder={placeholder} onChangeText={setQuery} />
        <ExploreToggle
          active={tab}
          onSelect={handleTabChange}
          raffleCount={raffles.length}
          orgCount={orgs.length}
        />
      </View>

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

      <View style={styles.sortBar}>
        <Text style={styles.resultCount}>
          {tab === 'raffles' ? `${raffles.length} raffles` : `${orgs.length} organizations`}
        </Text>
        <TouchableOpacity style={styles.sortBtn} onPress={() => setShowSortMenu(s => !s)} activeOpacity={0.75}>
          <Text style={styles.sortBtnText}>{currentSort}</Text>
          <Ionicons name="chevron-down" size={13} color={Colors.primary} />
        </TouchableOpacity>
      </View>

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
              {opt === currentSort && <Ionicons name="checkmark" size={14} color={Colors.primary} />}
            </TouchableOpacity>
          ))}
        </View>
      )}

      {tab === 'raffles' ? (
        <FlatList
          data={raffles}
          keyExtractor={r => r.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <RaffleSearchCard raffle={item} onPress={(id) => router.push(`/raffles/${id}` as any)} />
          )}
          ItemSeparatorComponent={() => <View style={{ height: Spacing.sm }} />}
          onEndReached={() => { if (rfHasMore && !rfLoadingRef.current) loadRaffles(query, category, sortRaffle, rfPage); }}
          onEndReachedThreshold={0.4}
          ListFooterComponent={rfLoading
            ? <ActivityIndicator color={Colors.primary} style={styles.loader} />
            : !rfHasMore && raffles.length > 0
              ? <Text style={styles.endText}>All results shown</Text>
              : null}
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
              onFollowToggle={handleFollowToggle}
            />
          )}
          ItemSeparatorComponent={() => <View style={{ height: Spacing.sm }} />}
          onEndReached={() => { if (orgHasMore && !orgLoadingRef.current) loadOrgs(query, sortOrg, orgPage); }}
          onEndReachedThreshold={0.4}
          ListFooterComponent={orgLoading
            ? <ActivityIndicator color={Colors.primary} style={styles.loader} />
            : !orgHasMore && orgs.length > 0
              ? <Text style={styles.endText}>All organizations shown</Text>
              : null}
          ListEmptyComponent={!orgLoading ? <EmptyState tab="orgs" query={query} /> : null}
        />
      )}
    </View>
  );
}

function EmptyState({ tab, query }: { tab: ExploreTab; query: string }) {
  return (
    <View style={styles.empty}>
      <Ionicons name={tab === 'raffles' ? 'ticket-outline' : 'business-outline'} size={40} color={Colors.textTertiary} />
      <Text style={styles.emptyTitle}>
        {query ? `No ${tab === 'raffles' ? 'raffles' : 'organizations'} found` : 'Nothing here yet'}
      </Text>
      <Text style={styles.emptySub}>
        {query ? `Try a different search or remove filters` : `Check back soon`}
      </Text>
    </View>
  );
}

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
  catsWrap: { backgroundColor: Colors.surface, borderBottomWidth: 0.5, borderBottomColor: Colors.border },
  catsScroll: { paddingHorizontal: Spacing.xl, paddingVertical: Spacing.sm, gap: Spacing.sm },
  catPill: {
    paddingHorizontal: Spacing.md, paddingVertical: 6,
    borderRadius: Radius.full, borderWidth: 0.5, borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  catPillActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  catLabel: { fontSize: Typography.size.sm, fontFamily: Typography.fontFamily.sansMedium, color: Colors.textSecondary },
  catLabelActive: { color: Colors.white },
  sortBar: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: Spacing.xl, paddingVertical: Spacing.sm,
    backgroundColor: Colors.surface, borderBottomWidth: 0.5, borderBottomColor: Colors.border,
  },
  resultCount: { fontSize: Typography.size.sm, fontFamily: Typography.fontFamily.sans, color: Colors.textTertiary },
  sortBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  sortBtnText: { fontSize: Typography.size.sm, fontFamily: Typography.fontFamily.sansSemiBold, color: Colors.primary },
  sortMenu: { backgroundColor: Colors.surface, borderBottomWidth: 0.5, borderBottomColor: Colors.border, zIndex: 10 },
  sortMenuItem: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: Spacing.xl, paddingVertical: Spacing.md,
    borderBottomWidth: 0.5, borderBottomColor: Colors.borderMuted,
  },
  sortMenuItemActive: { backgroundColor: Colors.primaryBg },
  sortMenuText: { fontSize: Typography.size.base, fontFamily: Typography.fontFamily.sans, color: Colors.textSecondary },
  sortMenuTextActive: { fontFamily: Typography.fontFamily.sansSemiBold, color: Colors.primary },
  listContent: { padding: Spacing.xl, paddingBottom: Spacing.xxxl },
  loader: { paddingVertical: Spacing.xl },
  endText: {
    textAlign: 'center', fontSize: Typography.size.sm, fontFamily: Typography.fontFamily.sans,
    color: Colors.textTertiary, paddingVertical: Spacing.xl,
  },
  empty: { paddingTop: 60, alignItems: 'center', gap: Spacing.sm },
  emptyTitle: { fontSize: Typography.size.lg, fontFamily: Typography.fontFamily.sansSemiBold, color: Colors.textPrimary },
  emptySub: { fontSize: Typography.size.base, fontFamily: Typography.fontFamily.sans, color: Colors.textTertiary, textAlign: 'center' },
});

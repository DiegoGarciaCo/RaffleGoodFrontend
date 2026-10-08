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
  UserTicket, UserTicketsResponse,
} from '../lib/definitions/tickets/UserTicket';
import { ActiveTicketCard } from '../components/tickets/ActiveTicketCard';
import { WonTicketCard } from '../components/tickets/WonTicketCard';
import { PastTicketCard } from '../components/tickets/PastTicketCard';
import { TicketStatsRow } from '../components/tickets/TicketStatsRow';
import { Colors, Spacing, Radius, Typography } from '../theme/colors';
import {
  listMyTickets, getMyTicketStats, listMyWins, claimPrize,
  nullStr, nullTime,
  type MyTicketGroup, type MyWin,
} from '../lib/data';

// ─── Tab type ─────────────────────────────────────────────────────────────────

type TicketTab = 'active' | 'won' | 'past';

// ─── Mapping: backend → UserTicket ─────────────────────────────────────────────

const CARD_COLORS = ['#9FE1CB', '#B5D4F4', '#FAC775', '#F4C0D1', '#C0DD97', '#D4C4F4'];
const CARD_EMOJI = ['🎁', '🎟️', '🌟', '🎀', '🎉', '✨'];
function hashIndex(id: string, mod: number): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return h % mod;
}

type RStatus = UserTicket['raffle_status'];
function coerceStatus(s: string): RStatus {
  if (s === 'closed') return 'completed';
  return (['active', 'drawing', 'completed', 'cancelled', 'draft'].includes(s) ? s : 'completed') as RStatus;
}

const INVALID_TIME = { Time: '', Valid: false };

// Normalize ticket_numbers into number[] no matter how the backend serializes the
// aggregated column: a real JSON array, a Postgres array literal "{5,6,7}", or a
// comma string "5,6,7". Guards the cards' ticket_numbers.slice(0,4).join(...) calls.
function toTicketNumbers(v: unknown): number[] {
  if (Array.isArray(v)) {
    return v.map((n) => Number(n)).filter((n) => Number.isFinite(n));
  }
  if (typeof v === 'string') {
    return v
      .replace(/^\{|\}$/g, '')      // strip Postgres array braces if present
      .split(',')
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isFinite(n));
  }
  return [];
}

// A grouped ticket row (active/past) → UserTicket.
function groupToTicket(g: MyTicketGroup, wonSet: Set<string>): UserTicket {
  const qty = g.ticket_count ?? 0;
  const totalPaid = Number(g.total_spent ?? '0') || 0;
  return {
    purchase_id: g.raffle_item_id,
    quantity: qty,
    total_paid: totalPaid,
    purchased_at: nullTime((g as any).purchased_at) ?? new Date().toISOString(), // MAX(purchased_at) from the grouped query
    raffle_id: g.raffle_item_id,
    raffle_title: g.title,
    raffle_status: coerceStatus(String(g.status)),
    org_name: nullStr(g.nonprofit_name) ?? '',
    org_id: '',
    image_urls: g.image_urls ?? [],
    ticket_price: qty > 0 ? totalPaid / qty : 0,
    draw_at: g.draw_at as any,
    drawn_at: INVALID_TIME as any,
    is_winner: wonSet.has(g.raffle_item_id),
    prize_claimed: false,
    prize_claimed_at: INVALID_TIME as any,
    ticket_numbers: toTicketNumbers(g.ticket_numbers),
    placeholder_color: CARD_COLORS[hashIndex(g.raffle_item_id, CARD_COLORS.length)],
    placeholder_emoji: CARD_EMOJI[hashIndex(g.raffle_item_id, CARD_EMOJI.length)],
  };
}

// A win → UserTicket for the Won tab. purchase_id carries the WINNER id so the
// claim button calls claimPrize(winnerId). Quantity/total are enriched from the
// matching grouped ticket when available.
function winToTicket(w: MyWin, byRaffle: Map<string, MyTicketGroup>): UserTicket {
  const g = byRaffle.get(w.raffle_item_id);
  const qty = g?.ticket_count ?? 1;
  const totalPaid = g ? Number(g.total_spent ?? '0') || 0 : 0;
  const t: UserTicket = {
    purchase_id: w.id, // winner id → used by claimPrize
    quantity: qty,
    total_paid: totalPaid,
    purchased_at: new Date().toISOString(),
    raffle_id: w.raffle_item_id,
    raffle_title: w.raffle_title,
    raffle_status: 'completed',
    org_name: nullStr(w.nonprofit_name) ?? '',
    org_id: '',
    image_urls: w.image_urls ?? [],
    ticket_price: qty > 0 ? totalPaid / qty : 0,
    draw_at: INVALID_TIME as any,
    drawn_at: (w.claimed_at as any) ?? INVALID_TIME,
    is_winner: true,
    prize_claimed: w.prize_claimed,
    prize_claimed_at: (w.claimed_at as any) ?? INVALID_TIME,
    ticket_numbers: [w.ticket_number],
    placeholder_color: CARD_COLORS[hashIndex(w.raffle_item_id, CARD_COLORS.length)],
    placeholder_emoji: '🏆',
  };
  // WonTicketCard reads (ticket as any).prize_description for the "Prize:" line.
  (t as any).prize_description = nullStr(w.prize_description) ?? w.prize_title;
  return t;
}

async function fetchTicketsResponse(): Promise<UserTicketsResponse> {
  const [groups, stats, wins] = await Promise.all([
    listMyTickets(),
    getMyTicketStats(),
    listMyWins(),
  ]);

  const byRaffle = new Map(groups.map((g) => [g.raffle_item_id, g]));
  const wonSet = new Set(wins.map((w) => w.raffle_item_id));

  const active: UserTicket[] = [];
  const past: UserTicket[] = [];
  for (const g of groups) {
    const s = coerceStatus(String(g.status));
    if (s === 'active' || s === 'drawing') active.push(groupToTicket(g, wonSet));
    else past.push(groupToTicket(g, wonSet));
  }

  const won = wins.map((w) => winToTicket(w, byRaffle));

  return {
    active,
    won,
    past,
    stats: {
      total_tickets_purchased: stats.total_tickets_purchased ?? 0,
      total_spent: Number(stats.total_spent ?? '0') || 0,
      total_raffles_entered: stats.total_raffles_entered ?? 0,
      total_wins: stats.total_wins ?? 0,
      active_count: active.length,
    },
  };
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
      const res = await fetchTicketsResponse();
      setData(res);
      if (res.won.some(t => !t.prize_claimed)) setTab('won');
    } catch {
      setData({ active: [], won: [], past: [], stats: { total_tickets_purchased: 0, total_spent: 0, total_raffles_entered: 0, total_wins: 0, active_count: 0 } });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleClaimPrize = async (purchaseId: string) => {
    // purchaseId is the winner id. Optimistic update, revert on failure.
    setData(prev => prev && {
      ...prev,
      won: prev.won.map(t => t.purchase_id === purchaseId ? { ...t, prize_claimed: true } : t),
    });
    try {
      await claimPrize(purchaseId);
    } catch {
      setData(prev => prev && {
        ...prev,
        won: prev.won.map(t => t.purchase_id === purchaseId ? { ...t, prize_claimed: false } : t),
      });
    }
  };

  const handleRafflePress = (raffleId: string) => router.push(`/raffles/${raffleId}` as any);
  const handleAddMore = (raffleId: string) => router.push(`/raffles/${raffleId}` as any);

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

      <View style={styles.header}>
        <Text style={styles.title}>My tickets</Text>

        {hasUnclaimedWin && tab !== 'won' && (
          <TouchableOpacity style={styles.wonAlert} onPress={() => setTab('won')} activeOpacity={0.85}>
            <Ionicons name="trophy" size={16} color={Colors.warning} />
            <Text style={styles.wonAlertText}>You won a raffle! Tap to claim your prize</Text>
            <Ionicons name="chevron-forward" size={14} color={Colors.warning} />
          </TouchableOpacity>
        )}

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
                  <Text style={[styles.tabLabel, isActive && { color: accent, fontFamily: Typography.fontFamily.sansSemiBold }]}>
                    {t.label}
                  </Text>
                  {t.count > 0 && (
                    <View style={[styles.tabBadge, isActive && { backgroundColor: accentBg }]}>
                      <Text style={[styles.tabBadgeText, isActive && { color: accent }]}>{t.count}</Text>
                    </View>
                  )}
                </View>
                {isActive && <View style={[styles.tabUnderline, { backgroundColor: accent }]} />}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {tab === 'active' && (
        <FlatList
          data={data.active}
          keyExtractor={t => t.purchase_id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(true); }} tintColor={Colors.primary} />}
          ListHeaderComponent={<TicketStatsRow stats={data.stats} />}
          ItemSeparatorComponent={() => <View style={{ height: Spacing.sm }} />}
          renderItem={({ item }) => (
            <ActiveTicketCard ticket={item} onPress={handleRafflePress} onAddMore={handleAddMore} />
          )}
          ListEmptyComponent={<TicketsEmptyState tab="active" onBrowse={() => router.push('/(participant)/home' as any)} />}
        />
      )}

      {tab === 'won' && (
        <FlatList
          data={data.won}
          keyExtractor={t => t.purchase_id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(true); }} tintColor={Colors.primary} />}
          ListHeaderComponent={
            data.won.length > 0 ? (
              <View style={styles.wonHeader}>
                <Text style={styles.wonHeaderEmoji}>🎉</Text>
                <Text style={styles.wonHeaderTitle}>
                  {data.won.filter(t => !t.prize_claimed).length > 0 ? 'You have prizes to claim!' : 'Your wins'}
                </Text>
                <Text style={styles.wonHeaderSub}>
                  {data.stats.total_wins} raffle{data.stats.total_wins !== 1 ? 's' : ''} won all time
                </Text>
              </View>
            ) : null
          }
          ItemSeparatorComponent={() => <View style={{ height: Spacing.md }} />}
          renderItem={({ item }) => (
            <WonTicketCard ticket={item} onPress={handleRafflePress} onClaimPrize={handleClaimPrize} />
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
          ListEmptyComponent={<TicketsEmptyState tab="won" onBrowse={() => router.push('/(participant)/home' as any)} />}
        />
      )}

      {tab === 'past' && (
        <FlatList
          data={data.past}
          keyExtractor={t => t.purchase_id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(true); }} tintColor={Colors.primary} />}
          ItemSeparatorComponent={() => <View style={{ height: Spacing.sm }} />}
          renderItem={({ item }) => (
            <PastTicketCard ticket={item} onPress={handleRafflePress} />
          )}
          ListEmptyComponent={<TicketsEmptyState tab="past" onBrowse={() => router.push('/(participant)/home' as any)} />}
        />
      )}
    </View>
  );
}

// ─── Empty state ──────────────────────────────────────────────────────────────

function TicketsEmptyState({ tab, onBrowse }: { tab: TicketTab; onBrowse: () => void }) {
  const config = {
    active: { icon: 'ticket-outline' as const, title: 'No active tickets', sub: 'Browse raffles and enter to support causes you care about', cta: 'Browse raffles', showCta: true },
    won: { icon: 'trophy-outline' as const, title: 'No wins yet', sub: 'Keep entering raffles — every ticket is a chance to win', cta: 'Browse raffles', showCta: true },
    past: { icon: 'time-outline' as const, title: 'No past raffles', sub: 'Completed raffles you\'ve entered will show up here', cta: '', showCta: false },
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
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.background },
  header: { backgroundColor: Colors.surface, borderBottomWidth: 0.5, borderBottomColor: Colors.border },
  title: {
    fontSize: Typography.size.xxl, fontFamily: Typography.fontFamily.sansSemiBold, color: Colors.textPrimary,
    paddingHorizontal: Spacing.xl, paddingTop: Spacing.md, paddingBottom: Spacing.sm,
  },
  wonAlert: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    backgroundColor: Colors.warningBg, marginHorizontal: Spacing.xl, marginBottom: Spacing.sm,
    paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderRadius: Radius.md,
    borderWidth: 0.5, borderColor: '#FAC775',
  },
  wonAlertText: { flex: 1, fontSize: Typography.size.sm, fontFamily: Typography.fontFamily.sansSemiBold, color: Colors.warning },
  tabBar: { flexDirection: 'row', paddingHorizontal: Spacing.xl },
  tabItem: { flex: 1, alignItems: 'center', paddingBottom: 0 },
  tabLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingVertical: Spacing.md },
  tabLabel: { fontSize: Typography.size.base, fontFamily: Typography.fontFamily.sansMedium, color: Colors.textTertiary },
  tabBadge: { backgroundColor: Colors.borderMuted, borderRadius: Radius.full, paddingHorizontal: 7, paddingVertical: 1, minWidth: 20, alignItems: 'center' },
  tabBadgeText: { fontSize: Typography.size.xs, fontFamily: Typography.fontFamily.sansSemiBold, color: Colors.textTertiary },
  tabUnderline: { height: 2, width: '60%', borderRadius: 1 },
  listContent: { padding: Spacing.xl, paddingBottom: Spacing.xxxl },
  wonHeader: { alignItems: 'center', paddingVertical: Spacing.xl, paddingHorizontal: Spacing.xl, gap: Spacing.xs },
  wonHeaderEmoji: { fontSize: 36, marginBottom: Spacing.xs },
  wonHeaderTitle: { fontSize: Typography.size.xl, fontFamily: Typography.fontFamily.sansSemiBold, color: Colors.textPrimary },
  wonHeaderSub: { fontSize: Typography.size.sm, fontFamily: Typography.fontFamily.sans, color: Colors.textTertiary },
  wonNote: {
    flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.sm, backgroundColor: Colors.surface,
    marginTop: Spacing.md, padding: Spacing.md, borderRadius: Radius.md, borderWidth: 0.5, borderColor: Colors.border,
  },
  wonNoteText: { flex: 1, fontSize: Typography.size.xs, fontFamily: Typography.fontFamily.sans, color: Colors.textTertiary, lineHeight: 17 },
  empty: { paddingTop: 64, alignItems: 'center', paddingHorizontal: Spacing.xxxl, gap: Spacing.md },
  emptyIconWrap: { width: 72, height: 72, borderRadius: Radius.full, backgroundColor: Colors.borderMuted, alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.sm },
  emptyTitle: { fontSize: Typography.size.lg, fontFamily: Typography.fontFamily.sansSemiBold, color: Colors.textPrimary, textAlign: 'center' },
  emptySub: { fontSize: Typography.size.base, fontFamily: Typography.fontFamily.sans, color: Colors.textTertiary, textAlign: 'center', lineHeight: 21 },
  emptyBtn: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, backgroundColor: Colors.primary, paddingHorizontal: Spacing.xl, paddingVertical: Spacing.md, borderRadius: Radius.full, marginTop: Spacing.sm },
  emptyBtnText: { fontSize: Typography.size.base, fontFamily: Typography.fontFamily.sansSemiBold, color: Colors.white },
});

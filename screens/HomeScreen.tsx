import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';

import { AppHeader } from '@/components/home/AppHeader';
import { SearchBar } from '@/components/home/SearchBar';
import { CategoryFilter } from '@/components/home/CategoryFilter';
import { FeaturedRaffleCard, FeaturedRaffleData } from '@/components/home/FeaturedRaffleCard';
import { EndingSoonSection } from '@/components/home/EndingSoonSection';
import { MiniRaffleData } from '@/components/home/RaffleCardMini';
import { Colors, Spacing, Typography } from '@/theme/colors';
import { useSession } from '@/components/SessionProvider';
import {
  listFeaturedRaffles,
  listEndingSoonRaffles,
  nullStr,
  nullInt,
  nullTime,
  type RaffleListItem,
} from '@/lib/data';

// ── Mapping helpers: RaffleListItem (backend) → card props (frontend) ──────────

const CARD_COLORS = ['#9FE1CB', '#B5D4F4', '#FAC775', '#F4C0D1', '#C0DD97', '#D4C4F4'];
const CARD_EMOJI = ['🎁', '🎟️', '🌟', '🎀', '🎉', '✨'];

function hashIndex(id: string, mod: number): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return h % mod;
}

function priceOf(r: RaffleListItem): number {
  const s = nullStr(r.ticket_price);
  return s ? Number(s) : 0;
}

function daysLeftOf(r: RaffleListItem): number {
  const iso = nullTime(r.draw_at);
  if (!iso) return 0;
  const ms = new Date(iso).getTime() - Date.now();
  return Math.max(0, Math.ceil(ms / 86_400_000));
}

// The browse view has no explicit "top prize" — derive a friendly label from
// the prize attributes when present, else fall back to the title.
function topPrizeOf(r: RaffleListItem): string {
  const prize = (r.attributes as any)?.prize;
  if (prize && typeof prize === 'object') {
    if (typeof prize.amount === 'number') return `$${prize.amount.toLocaleString()}`;
    if (prize.make || prize.model) {
      return [prize.year, prize.make, prize.model].filter(Boolean).join(' ');
    }
    if (prize.brand || prize.item_type) {
      return [prize.brand, prize.item_type || prize.model].filter(Boolean).join(' ');
    }
  }
  return r.title;
}

function orgNameOf(r: RaffleListItem): string {
  // nonprofit_name is added to v_active_raffles by the pending migration;
  // tolerate its absence so this screen works before/after that.
  const anyR = r as any;
  return nullStr(anyR.nonprofit_name) ?? '';
}

function toFeatured(r: RaffleListItem): FeaturedRaffleData {
  const price = priceOf(r);
  const sold = r.tickets_sold ?? 0;
  const max = nullInt(r.max_tickets) ?? 0;
  return {
    id: r.id,
    title: r.title,
    orgName: orgNameOf(r),
    orgVerified: false,
    imagePlaceholderColor: CARD_COLORS[hashIndex(r.id, CARD_COLORS.length)],
    imageEmoji: CARD_EMOJI[hashIndex(r.id, CARD_EMOJI.length)],
    topPrize: topPrizeOf(r),
    raised: Math.round(sold * price),
    goal: Math.round(max * price),
    ticketPrice: price,
    ticketsSold: sold,
    daysLeft: daysLeftOf(r),
    isLive: r.status === 'active',
  };
}

function toMini(r: RaffleListItem): MiniRaffleData {
  const price = priceOf(r);
  const sold = r.tickets_sold ?? 0;
  const max = nullInt(r.max_tickets) ?? 0;
  return {
    id: r.id,
    title: r.title,
    orgName: orgNameOf(r),
    imagePlaceholderColor: CARD_COLORS[hashIndex(r.id, CARD_COLORS.length)],
    imageEmoji: CARD_EMOJI[hashIndex(r.id, CARD_EMOJI.length)],
    ticketPrice: price,
    raised: Math.round(sold * price),
    goal: Math.round(max * price),
    daysLeft: daysLeftOf(r),
  };
}

const IMPACT_STATS = [
  { value: '$1.2M', label: 'raised for\ncauses' },
  { value: '340', label: 'nonprofits\nsupported' },
  { value: '48K', label: 'tickets\npurchased' },
];

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useSession();
  const [activeCategory, setActiveCategory] = useState('all');

  const [featured, setFeatured] = useState<FeaturedRaffleData | null>(null);
  const [endingSoon, setEndingSoon] = useState<MiniRaffleData[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const [feat, ending] = await Promise.all([
        listFeaturedRaffles(5),
        listEndingSoonRaffles(10),
      ]);
      setFeatured(feat.length ? toFeatured(feat[0]) : null);
      setEndingSoon(ending.map(toMini));
    } catch (e: any) {
      setError(e?.message ?? 'Could not load raffles.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    load();
  }, [load]);

  const initials = user?.name
    ? user.name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase()
    : 'G';

  return (
    <View style={styles.screen}>
      <AppHeader
        userInitials={initials}
        notificationCount={0}
        onNotificationsPress={() => { }}
        onAvatarPress={() => router.push('/(participant)/profile' as any)}
      />

      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <SearchBar onPress={() => router.push('/(participant)/explore' as any)} />

        <CategoryFilter selectedId={activeCategory} onSelect={setActiveCategory} />

        {loading ? (
          <View style={styles.stateBox}>
            <ActivityIndicator color={Colors.primary} />
          </View>
        ) : error ? (
          <View style={styles.stateBox}>
            <Text style={styles.stateText}>{error}</Text>
            <TouchableOpacity onPress={load}>
              <Text style={styles.retry}>Tap to retry</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            {featured && (
              <View style={styles.sectionWrap}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>Featured raffle</Text>
                  <TouchableOpacity
                    onPress={() => router.push('/(participant)/explore' as any)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.seeAll}>See all →</Text>
                  </TouchableOpacity>
                </View>
                <FeaturedRaffleCard
                  raffle={featured}
                  onPress={(id) => router.push(`/(participant)/raffles/${id}` as any)}
                  onEnterPress={(id) => router.push(`/(participant)/raffles/${id}` as any)}
                />
              </View>
            )}

            {endingSoon.length > 0 && (
              <View style={styles.sectionWrap}>
                <EndingSoonSection
                  raffles={endingSoon}
                  onCardPress={(id) => router.push(`/(participant)/raffles/${id}` as any)}
                  onSeeAllPress={() => router.push('/(participant)/explore' as any)}
                />
              </View>
            )}

            {!featured && endingSoon.length === 0 && (
              <View style={styles.stateBox}>
                <Text style={styles.stateText}>No active raffles yet.</Text>
              </View>
            )}
          </>
        )}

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
  seeAll: { fontSize: Typography.size.sm, fontFamily: Typography.fontFamily.sansMedium, color: Colors.primary },
  stateBox: { padding: Spacing.xl, alignItems: 'center', gap: Spacing.sm },
  stateText: { fontSize: Typography.size.sm, fontFamily: Typography.fontFamily.sans, color: Colors.textSecondary },
  retry: { fontSize: Typography.size.sm, fontFamily: Typography.fontFamily.sansMedium, color: Colors.primary },
  impactSection: { paddingHorizontal: Spacing.xl, marginBottom: Spacing.xl, gap: Spacing.md },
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
  impactValue: { fontFamily: Typography.fontFamily.serif, fontSize: Typography.size.xl, color: Colors.textPrimary, marginBottom: 2 },
  impactLabel: { fontFamily: Typography.fontFamily.sans, fontSize: Typography.size.xs, color: Colors.textSecondary, textAlign: 'center', lineHeight: 14 },
  bottomPad: { height: Spacing.xl },
});

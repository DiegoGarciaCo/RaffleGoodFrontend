import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, ActivityIndicator, Linking,
  RefreshControl, Share,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import {
  NonprofitDetail, NonprofitReview, RaffleListItem as DefRaffleListItem, SocialLink as DefSocialLink,
} from '../lib/definitions/nonprofits/Nonprofit';
import { nullStr } from '../lib/definitions/nullValues';
import { formatRaised, formatRating } from '../utils/nonprofitHelpers';
import { NonprofitAvatar } from '../components/nonprofit/NonprofitAvatar';
import { CategoryTag } from '../components/nonprofit/CategoryTag';
import { FollowButton } from '../components/nonprofit/FollowButton';
import { RaffleSearchCard, RaffleSearchResult } from '../components/explore/RaffleSearchCard';
import { Colors, Spacing, Radius, Typography } from '../theme/colors';
import {
  getNonprofit, listNonprofitReviews, listNonprofitRaffles,
  followNonprofit, unfollowNonprofit,
  nullStr as dNullStr, nullInt, nullTime,
  type RaffleListItem as DataRaffleListItem,
  type Review as DataReview,
} from '../lib/data';

// ─── Adapter: backend calls → the screen's NonprofitDetail shape ───────────────

const CARD_COLORS = ['#9FE1CB', '#B5D4F4', '#FAC775', '#F4C0D1', '#C0DD97', '#D4C4F4'];
const CARD_EMOJI = ['🎁', '🎟️', '🌟', '🎀', '🎉', '✨'];
function hashIndex(id: string, mod: number): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return h % mod;
}

function mapStatus(s: string): DefRaffleListItem['status'] {
  switch (s) {
    case 'active': return 'active';
    case 'completed':
    case 'closed':
    case 'drawn': return 'completed';
    case 'draft': return 'draft';
    case 'cancelled': return 'cancelled';
    default: return 'active';
  }
}

function nullStringOf(v: string | number | null): { String: string; Valid: boolean } {
  return v === null || v === undefined || v === ''
    ? { String: '', Valid: false }
    : { String: String(v), Valid: true };
}

function initialsFrom(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

// data-layer RaffleListItem → the definitions RaffleListItem the screen renders
function toDefRaffle(r: DataRaffleListItem): DefRaffleListItem {
  const price = Number(dNullStr(r.ticket_price) ?? '0') || 0;
  const sold = r.tickets_sold ?? 0;
  const max = nullInt(r.max_tickets);          // number | null
  const drawIso = nullTime(r.draw_at);          // ISO string | null
  const prizeEmoji = (r.attributes as any)?.emoji as string | undefined;
  return {
    id: r.id,
    title: r.title,
    status: mapStatus(r.status),
    ticket_price: r.ticket_price,             // NullString shape is identical across layers
    tickets_sold: sold,
    max_tickets: nullStringOf(max),
    raised: Math.round(sold * price),
    draw_at: nullStringOf(drawIso),
    image_urls: r.image_urls ?? [],
    placeholder_color: CARD_COLORS[hashIndex(r.id, CARD_COLORS.length)],
    placeholder_emoji: prizeEmoji ?? CARD_EMOJI[hashIndex(r.id, CARD_EMOJI.length)],
  };
}

function toDefReview(r: DataReview): NonprofitReview {
  return {
    id: r.id,
    user_id: r.user_id,
    raffle_id: '',                            // backend reviews aren't per-raffle
    rating: r.rating,
    comment: r.body,                          // NullString passthrough
    created_at: r.created_at,
    user_initials: initialsFrom(r.user_name ?? ''),
    raffle_title: '',                         // no per-raffle linkage from this endpoint
  };
}

async function loadNonprofit(idOrSlug: string): Promise<NonprofitDetail> {
  const [p, reviews, activeRows, pastRows] = await Promise.all([
    getNonprofit(idOrSlug),
    listNonprofitReviews(idOrSlug, { limit: 10 }),
    listNonprofitRaffles(idOrSlug, { status: 'active', limit: 50 }),
    listNonprofitRaffles(idOrSlug, { status: 'past', limit: 50 }),
  ]);

  const pr: any = (p as any).profile ?? {};
  const summary: any = (p as any).review_summary ?? {};
  const links: any[] = (p as any).social_links ?? [];

  const activeList = activeRows.map(toDefRaffle);
  const pastList = pastRows.map(toDefRaffle);

  const totalRaised = Math.round((pr.total_raised_cents ?? 0) / 100);
  const rafflesRun = pr.raffles_run ?? (activeList.length + pastList.length);
  const totalTickets =
    [...activeRows, ...pastRows].reduce((sum, r) => sum + (r.tickets_sold ?? 0), 0);

  return {
    id: pr.id,
    name: pr.name,
    description: pr.description,
    image: pr.image,
    address: pr.address,
    phone: pr.phone,
    ein: pr.ein,
    // ⚠️ not returned by GET /nonprofits/{id} yet — defaults to false so the
    // "Verified 501(c)(3)" badge stays hidden until the endpoint supplies it.
    has_to_pay: !!pr.has_to_pay,
    website: pr.website,
    created_at: pr.created_at,
    updated_at: pr.updated_at ?? pr.created_at,

    is_verified: !!((p as any).is_verified ?? pr.is_verified ?? false),
    categories: pr.categories ?? [],
    is_following: !!(p as any).is_following,
    social_links: links.map((l): DefSocialLink => ({ platform: l.platform, url: l.url })),

    active_raffles: activeList.length,
    past_raffles: pastList.length,
    total_raised: totalRaised,
    total_tickets: totalTickets,
    avg_raise_per_raffle: rafflesRun > 0 ? Math.round(totalRaised / rafflesRun) : 0,
    follower_count: pr.follower_count ?? 0,

    review_count: summary.review_count ?? 0,
    average_rating: Number(summary.average_rating ?? '0') || 0,
    reviews: reviews.map(toDefReview),

    active_raffles_list: activeList,
    past_raffles_list: pastList,
  };
}

function daysLeft(iso: string | null): number {
  if (!iso) return 0;
  const ms = new Date(iso).getTime() - Date.now();
  return Math.max(0, Math.ceil(ms / 86_400_000));
}

// ─── Screen ───────────────────────────────────────────────────────────────────

export default function NonprofitProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [np, setNp] = useState<NonprofitDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showAllReviews, setShowAllReviews] = useState(false);
  const [showPastRaffles, setShowPastRaffles] = useState(false);

  const load = useCallback(async () => {
    try {
      setError(null);
      const data = await loadNonprofit(id!);
      setNp(data);
    } catch {
      setError('Failed to load organization. Pull down to retry.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  const handleShare = async () => {
    if (!np) return;
    await Share.share({ message: `Check out ${np.name} on RaffleGood!` });
  };

  const handleFollowToggle = async (following: boolean) => {
    if (!np) return;
    try {
      if (following) await followNonprofit(np.id);
      else await unfollowNonprofit(np.id);
    } catch {
      // FollowButton owns its own optimistic state; nothing to revert here.
    }
  };

  if (loading) {
    return (
      <View style={[styles.centered, { paddingTop: insets.top }]}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (error || !np) {
    return (
      <View style={[styles.centered, { paddingTop: insets.top }]}>
        <Ionicons name="alert-circle-outline" size={40} color={Colors.danger} />
        <Text style={styles.errorText}>{error ?? 'Organization not found.'}</Text>
        <TouchableOpacity style={styles.retryBtn} onPress={load}>
          <Text style={styles.retryText}>Try again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const website = nullStr(np.website);
  const phone = nullStr(np.phone);
  const address = nullStr(np.address);
  const ein = nullStr(np.ein);
  const desc = nullStr(np.description);

  const visibleReviews = showAllReviews ? np.reviews : np.reviews.slice(0, 2);

  // Map a definitions RaffleListItem → RaffleSearchResult (card shape)
  const toSearchResult = (r: typeof np.active_raffles_list[0]): RaffleSearchResult => ({
    id: r.id,
    title: r.title,
    org_name: np.name,
    ticket_price: parseFloat(nullStr(r.ticket_price as any, '0')),
    tickets_sold: r.tickets_sold,
    raised: r.raised,
    goal: r.max_tickets
      ? parseInt(nullStr(r.max_tickets as any, '0')) * parseFloat(nullStr(r.ticket_price as any, '1'))
      : r.raised * 2,
    days_left: daysLeft(nullStr(r.draw_at as any, '') || null),
    placeholder_color: r.placeholder_color,
    placeholder_emoji: r.placeholder_emoji,
  });

  const SOCIAL_ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
    instagram: 'logo-instagram',
    twitter: 'logo-twitter',
    facebook: 'logo-facebook',
    linkedin: 'logo-linkedin',
    youtube: 'logo-youtube',
  };

  return (
    <View style={[styles.screen]}>

      {/* Floating header */}
      <View style={[styles.floatingHeader, { paddingTop: insets.top + 4 }]}>
        <TouchableOpacity style={styles.headerBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={20} color={Colors.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.headerBtn} onPress={handleShare}>
            <Ionicons name="share-outline" size={20} color={Colors.textPrimary} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={Colors.primary} />
        }
      >
        {/* ── Hero header ── */}
        <View style={styles.hero}>
          <View style={[styles.heroBg, { paddingTop: insets.top + 56 }]} />
          <View style={styles.heroContent}>
            <NonprofitAvatar name={np.name} image={np.image} size={72} radius={16} />
            <View style={styles.heroText}>
              <View style={styles.heroNameRow}>
                {np.is_verified && (
                  <Ionicons name="checkmark-circle" size={16} color={Colors.primary} />
                )}
                <Text style={styles.heroName}>{np.name}</Text>
              </View>
              {ein && <Text style={styles.heroEin}>EIN {ein}{np.is_verified ? ' · Verified 501(c)(3)' : ''}</Text>}
              <View style={styles.heroCats}>
                {np.categories.map(cat => (
                  <CategoryTag key={cat} category={cat} size="sm" />
                ))}
              </View>
            </View>
          </View>

          {/* Follow + social */}
          <View style={styles.heroActions}>
            <FollowButton
              initialFollowing={np.is_following}
              onToggle={handleFollowToggle}
              size="md"
            />
            <View style={styles.socialRow}>
              {np.social_links.map(link => (
                <TouchableOpacity
                  key={link.platform}
                  style={styles.socialBtn}
                  onPress={() => Linking.openURL(link.url)}
                >
                  <Ionicons
                    name={SOCIAL_ICONS[link.platform] ?? 'link-outline'}
                    size={18}
                    color={Colors.textSecondary}
                  />
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        <View style={styles.content}>

          {/* ── Impact stats ── */}
          <View style={styles.statsGrid}>
            {[
              { value: formatRaised(np.total_raised), label: 'Total raised' },
              { value: String(np.active_raffles), label: 'Active raffles' },
              { value: String(np.past_raffles), label: 'Past raffles' },
              { value: np.total_tickets.toLocaleString(), label: 'Tickets sold' },
              { value: np.follower_count.toLocaleString(), label: 'Followers' },
              { value: `${formatRating(np.average_rating)}★`, label: `${np.review_count} reviews` },
            ].map(stat => (
              <View key={stat.label} style={styles.statTile}>
                <Text style={styles.statValue}>{stat.value}</Text>
                <Text style={styles.statLabel}>{stat.label}</Text>
              </View>
            ))}
          </View>

          {/* ── About ── */}
          {desc ? (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>About</Text>
              <Text style={styles.bodyText}>{desc}</Text>
            </View>
          ) : null}

          {/* ── Contact ── */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Contact</Text>
            <View style={styles.infoCard}>
              {[
                website ? { icon: 'globe-outline' as const, label: website, onPress: () => Linking.openURL(website.startsWith('http') ? website : `https://${website}`) } : null,
                phone ? { icon: 'call-outline' as const, label: phone, onPress: () => Linking.openURL(`tel:${phone}`) } : null,
                address ? { icon: 'location-outline' as const, label: address, onPress: () => Linking.openURL(`https://maps.google.com/?q=${encodeURIComponent(address)}`) } : null,
              ].filter(Boolean).map((row, i, arr) => (
                <TouchableOpacity
                  key={row!.icon}
                  style={[styles.infoRow, i < arr.length - 1 && styles.infoRowBorder]}
                  onPress={row!.onPress}
                  activeOpacity={0.7}
                >
                  <View style={styles.infoLeft}>
                    <Ionicons name={row!.icon} size={15} color={Colors.textTertiary} />
                    <Text style={styles.infoLabel} numberOfLines={1}>{row!.label}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={13} color={Colors.textTertiary} />
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* ── Active raffles ── */}
          {np.active_raffles_list.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeaderRow}>
                <Text style={styles.sectionTitle}>Active raffles</Text>
                <View style={styles.activeBadge}>
                  <Text style={styles.activeBadgeText}>{np.active_raffles}</Text>
                </View>
              </View>
              <View style={styles.raffleList}>
                {np.active_raffles_list.map(r => (
                  <RaffleSearchCard
                    key={r.id}
                    raffle={toSearchResult(r)}
                    onPress={(rid) => router.push(`/raffles/${rid}` as any)}
                  />
                ))}
              </View>
            </View>
          )}

          {/* ── Past raffles (collapsible) ── */}
          {np.past_raffles_list.length > 0 && (
            <View style={styles.section}>
              <TouchableOpacity
                style={styles.sectionHeaderRow}
                onPress={() => setShowPastRaffles(s => !s)}
                activeOpacity={0.75}
              >
                <Text style={styles.sectionTitle}>Past raffles</Text>
                <View style={styles.collapseRow}>
                  <Text style={styles.collapseCount}>{np.past_raffles} total</Text>
                  <Ionicons
                    name={showPastRaffles ? 'chevron-up' : 'chevron-down'}
                    size={15}
                    color={Colors.textTertiary}
                  />
                </View>
              </TouchableOpacity>
              {showPastRaffles && (
                <View style={styles.raffleList}>
                  {np.past_raffles_list.map(r => (
                    <RaffleSearchCard
                      key={r.id}
                      raffle={toSearchResult(r)}
                      onPress={(rid) => router.push(`/raffles/${rid}` as any)}
                    />
                  ))}
                </View>
              )}
            </View>
          )}

          {/* ── Reviews ── */}
          {np.reviews.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeaderRow}>
                <Text style={styles.sectionTitle}>Reviews</Text>
                <View style={styles.ratingRow}>
                  <Text style={styles.ratingValue}>{formatRating(np.average_rating)}</Text>
                  <Text style={styles.ratingStar}>★</Text>
                  <Text style={styles.ratingCount}>({np.review_count})</Text>
                </View>
              </View>
              <View style={styles.reviewsList}>
                {visibleReviews.map(rev => (
                  <View key={rev.id} style={styles.reviewCard}>
                    <View style={styles.reviewHeader}>
                      <View style={styles.reviewAvatar}>
                        <Text style={styles.reviewInitials}>{rev.user_initials}</Text>
                      </View>
                      <View style={styles.reviewMeta}>
                        <Text style={styles.reviewStars}>{'★'.repeat(rev.rating)}{'☆'.repeat(5 - rev.rating)}</Text>
                        {!!rev.raffle_title && (
                          <Text style={styles.reviewRaffle} numberOfLines={1}>{rev.raffle_title}</Text>
                        )}
                      </View>
                    </View>
                    {nullStr(rev.comment) && (
                      <Text style={styles.reviewText}>{nullStr(rev.comment)}</Text>
                    )}
                  </View>
                ))}
              </View>
              {np.reviews.length > 2 && (
                <TouchableOpacity
                  style={styles.showMoreBtn}
                  onPress={() => setShowAllReviews(s => !s)}
                  activeOpacity={0.75}
                >
                  <Text style={styles.showMoreText}>
                    {showAllReviews ? 'Show fewer reviews' : `Show all ${np.review_count} reviews`}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          )}

        </View>
      </ScrollView>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },
  centered: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
    gap: Spacing.md, padding: Spacing.xl, backgroundColor: Colors.background,
  },
  errorText: { fontSize: Typography.size.base, fontFamily: Typography.fontFamily.sans, color: Colors.textSecondary, textAlign: 'center' },
  retryBtn: { paddingHorizontal: Spacing.xl, paddingVertical: Spacing.sm, backgroundColor: Colors.primary, borderRadius: Radius.full, marginTop: Spacing.sm },
  retryText: { fontSize: Typography.size.base, fontFamily: Typography.fontFamily.sansSemiBold, color: Colors.white },

  floatingHeader: {
    position: 'absolute', top: 0, left: 0, right: 0, zIndex: 10,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: Spacing.md, paddingBottom: Spacing.sm,
  },
  headerBtn: {
    width: 38, height: 38, borderRadius: Radius.full,
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderWidth: 0.5, borderColor: Colors.border,
    alignItems: 'center', justifyContent: 'center',
  },
  headerRight: { flexDirection: 'row', gap: Spacing.sm },

  scroll: { flex: 1 },

  hero: {
    backgroundColor: Colors.surface,
    borderBottomWidth: 0.5,
    borderBottomColor: Colors.border,
    paddingBottom: Spacing.lg,
  },
  heroBg: {
    height: 100,
    backgroundColor: Colors.primaryBg,
  },
  heroContent: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: Spacing.md,
    paddingHorizontal: Spacing.xl,
    marginTop: -36,
    marginBottom: Spacing.md,
  },
  heroText: { flex: 1, gap: 3, paddingTop: 8 },
  heroNameRow: { flexDirection: 'row', alignItems: 'center', gap: 5, flexWrap: 'wrap' },
  heroName: { fontSize: Typography.size.xl, fontFamily: Typography.fontFamily.sansSemiBold, color: Colors.textPrimary, flex: 1 },
  heroEin: { fontSize: Typography.size.xs, fontFamily: Typography.fontFamily.sans, color: Colors.textTertiary },
  heroCats: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 2 },

  heroActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl,
    marginTop: Spacing.sm,
  },
  socialRow: { flexDirection: 'row', gap: Spacing.sm },
  socialBtn: {
    width: 34, height: 34, borderRadius: Radius.full,
    backgroundColor: Colors.background,
    borderWidth: 0.5, borderColor: Colors.border,
    alignItems: 'center', justifyContent: 'center',
  },

  content: { padding: Spacing.xl, gap: Spacing.xl },

  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  statTile: {
    width: '30.5%',
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 0.5,
    borderColor: Colors.border,
    padding: Spacing.md,
    alignItems: 'center',
  },
  statValue: { fontSize: Typography.size.lg, fontFamily: Typography.fontFamily.sansSemiBold, color: Colors.textPrimary, marginBottom: 2 },
  statLabel: { fontSize: Typography.size.xs, fontFamily: Typography.fontFamily.sans, color: Colors.textTertiary, textAlign: 'center' },

  section: { gap: Spacing.md },
  sectionTitle: { fontSize: Typography.size.base, fontFamily: Typography.fontFamily.sansSemiBold, color: Colors.textPrimary },
  sectionHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  bodyText: { fontSize: Typography.size.base, fontFamily: Typography.fontFamily.sans, color: Colors.textSecondary, lineHeight: 22 },

  infoCard: { backgroundColor: Colors.surface, borderRadius: Radius.lg, borderWidth: 0.5, borderColor: Colors.border, overflow: 'hidden' },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md },
  infoRowBorder: { borderBottomWidth: 0.5, borderBottomColor: Colors.borderMuted },
  infoLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, flex: 1, marginRight: Spacing.sm },
  infoLabel: { fontSize: Typography.size.sm, fontFamily: Typography.fontFamily.sans, color: Colors.primary, flex: 1 },

  activeBadge: { backgroundColor: Colors.primaryBg, paddingHorizontal: 8, paddingVertical: 3, borderRadius: Radius.full },
  activeBadgeText: { fontSize: Typography.size.xs, fontFamily: Typography.fontFamily.sansSemiBold, color: Colors.primaryDark },

  raffleList: { gap: Spacing.sm },

  collapseRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  collapseCount: { fontSize: Typography.size.sm, fontFamily: Typography.fontFamily.sans, color: Colors.textTertiary },

  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  ratingValue: { fontSize: Typography.size.base, fontFamily: Typography.fontFamily.sansSemiBold, color: Colors.textPrimary },
  ratingStar: { fontSize: Typography.size.base, color: Colors.warning },
  ratingCount: { fontSize: Typography.size.sm, fontFamily: Typography.fontFamily.sans, color: Colors.textTertiary },

  reviewsList: { gap: Spacing.sm },
  reviewCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 0.5,
    borderColor: Colors.border,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  reviewHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  reviewAvatar: {
    width: 32, height: 32, borderRadius: Radius.full,
    backgroundColor: Colors.primaryBg,
    alignItems: 'center', justifyContent: 'center',
  },
  reviewInitials: { fontSize: Typography.size.xs, fontFamily: Typography.fontFamily.sansSemiBold, color: Colors.primaryDark },
  reviewMeta: { flex: 1 },
  reviewStars: { fontSize: Typography.size.sm, color: Colors.warning, letterSpacing: 1 },
  reviewRaffle: { fontSize: Typography.size.xs, fontFamily: Typography.fontFamily.sans, color: Colors.textTertiary },
  reviewText: { fontSize: Typography.size.sm, fontFamily: Typography.fontFamily.sans, color: Colors.textSecondary, lineHeight: 19 },

  showMoreBtn: {
    alignItems: 'center',
    paddingVertical: Spacing.md,
    borderWidth: 0.5,
    borderColor: Colors.border,
    borderRadius: Radius.lg,
    backgroundColor: Colors.surface,
  },
  showMoreText: { fontSize: Typography.size.sm, fontFamily: Typography.fontFamily.sansMedium, color: Colors.primary },
});

import React, { useEffect, useState, useCallback } from 'react';
import {
    View, Text, ScrollView, TouchableOpacity,
    StyleSheet, ActivityIndicator, Linking,
    RefreshControl, Share,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { NonprofitDetail } from '../lib/definitions/nonprofits/Nonprofit';
import { nullStr } from '../lib/definitions/nullValues';
import { formatRaised, formatRating } from '../utils/nonprofitHelpers';
import { NonprofitAvatar } from '../components/nonprofit/NonprofitAvatar';
import { CategoryTag } from '../components/nonprofit/CategoryTag';
import { FollowButton } from '../components/nonprofit/FollowButton';
import { RaffleSearchCard, RaffleSearchResult } from '../components/explore/RaffleSearchCard';
import { Colors, Spacing, Radius, Typography } from '../theme/colors';

// ─── Mock fetch ───────────────────────────────────────────────────────────────

async function fetchNonprofit(id: string): Promise<NonprofitDetail> {
    await new Promise(r => setTimeout(r, 600));
    return {
        id,
        name: 'Ocean Rescue Alliance',
        description: { String: 'A nonprofit dedicated to ocean conservation through community-driven cleanup events and coral reef restoration programs since 2008. We\'ve removed over 2 million pounds of ocean plastic and restored 14 acres of coral reef across the Pacific.', Valid: true },
        image: { String: '', Valid: false },
        address: { String: 'San Francisco, CA', Valid: true },
        phone: { String: '(415) 555-0198', Valid: true },
        ein: { String: '12-3456789', Valid: true },
        has_to_pay: false,
        website: { String: 'oceanrescuealliance.org', Valid: true },
        created_at: '2020-03-15T00:00:00Z',
        updated_at: '2024-01-01T00:00:00Z',
        is_verified: true,
        categories: ['environment', 'ocean'],
        is_following: false,
        social_links: [
            { platform: 'instagram', url: 'https://instagram.com/oceanrescue' },
            { platform: 'twitter', url: 'https://twitter.com/oceanrescue' },
        ],
        active_raffles: 3,
        past_raffles: 12,
        total_raised: 142000,
        total_tickets: 8400,
        avg_raise_per_raffle: 9467,
        follower_count: 1240,
        review_count: 87,
        average_rating: 4.8,
        reviews: [
            { id: 'rev-1', user_id: 'u1', raffle_id: 'r1', rating: 5, comment: { String: 'Amazing cause. The raffle was well organized and the prize was delivered quickly.', Valid: true }, created_at: '2024-11-01T00:00:00Z', user_initials: 'JD', raffle_title: 'Coastal Cleanup Fund 2024' },
            { id: 'rev-2', user_id: 'u2', raffle_id: 'r2', rating: 5, comment: { String: 'Love supporting this org every year. Transparent about where the money goes.', Valid: true }, created_at: '2024-10-15T00:00:00Z', user_initials: 'MR', raffle_title: 'Reef Restoration Raffle' },
            { id: 'rev-3', user_id: 'u3', raffle_id: 'r3', rating: 4, comment: { String: 'Great cause. Would love more updates on the impact.', Valid: true }, created_at: '2024-09-20T00:00:00Z', user_initials: 'AS', raffle_title: 'Pacific Cleanup Drive' },
        ],
        active_raffles_list: [
            { id: 'r-001', title: 'Coastal Reef Restoration Fund', status: 'active', ticket_price: { String: '5.00', Valid: true }, tickets_sold: 847, max_tickets: { String: '2000', Valid: true }, raised: 8640, draw_at: { String: '', Valid: false }, image_urls: [], placeholder_color: '#9FE1CB', placeholder_emoji: '🌊' },
            { id: 'r-002', title: 'Pacific Plastic Cleanup Raffle', status: 'active', ticket_price: { String: '10.00', Valid: true }, tickets_sold: 320, max_tickets: { String: '1000', Valid: true }, raised: 3200, draw_at: { String: '', Valid: false }, image_urls: [], placeholder_color: '#B5D4F4', placeholder_emoji: '♻️' },
            { id: 'r-003', title: 'Dive Team Equipment Fund', status: 'active', ticket_price: { String: '3.00', Valid: true }, tickets_sold: 190, max_tickets: { String: '500', Valid: true }, raised: 570, draw_at: { String: '', Valid: false }, image_urls: [], placeholder_color: '#C0DD97', placeholder_emoji: '🤿' },
        ],
        past_raffles_list: [
            { id: 'r-004', title: 'Coastal Cleanup Fund 2024', status: 'completed', ticket_price: { String: '5.00', Valid: true }, tickets_sold: 2000, max_tickets: { String: '2000', Valid: true }, raised: 10000, draw_at: { String: '', Valid: false }, image_urls: [], placeholder_color: '#9FE1CB', placeholder_emoji: '🌊' },
            { id: 'r-005', title: 'Reef Restoration Raffle 2023', status: 'completed', ticket_price: { String: '8.00', Valid: true }, tickets_sold: 1500, max_tickets: { String: '1500', Valid: true }, raised: 12000, draw_at: { String: '', Valid: false }, image_urls: [], placeholder_color: '#FAC775', placeholder_emoji: '🪸' },
        ],
    };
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
            const data = await fetchNonprofit(id!);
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

    // Map active_raffles_list to RaffleSearchResult shape
    const toSearchResult = (r: typeof np.active_raffles_list[0]): RaffleSearchResult => ({
        id: r.id,
        title: r.title,
        org_name: np.name,
        ticket_price: parseFloat(nullStr(r.ticket_price as any, '0')),
        tickets_sold: r.tickets_sold,
        raised: r.raised,
        goal: r.max_tickets ? parseInt(nullStr(r.max_tickets as any, '0')) * parseFloat(nullStr(r.ticket_price as any, '1')) : r.raised * 2,
        days_left: 5,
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
                            {ein && <Text style={styles.heroEin}>EIN {ein} · Verified 501(c)(3)</Text>}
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
                            onToggle={() => { }}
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
                                                <Text style={styles.reviewRaffle} numberOfLines={1}>{rev.raffle_title}</Text>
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

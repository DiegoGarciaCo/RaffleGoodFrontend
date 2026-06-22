import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
    View, Text, ScrollView, TouchableOpacity,
    StyleSheet, ActivityIndicator, Share, RefreshControl,
    Animated,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { GetRaffleByID } from '../lib/definitions/raffles/GetRaffleByID';
import { nullStr } from '../lib/definitions/nullValues';
import {
    statusLabel, statusColors, formatCategoryPath, categoryEmoji,
    getPrize, strategyLabel, pullingLabel, formatDate, priceAsNumber,
} from '../utils/raffleHelpers';

import { RaffleImageCarousel, IMAGE_HEIGHT } from '../components/raffle/RaffleImageCarousel';
import { CountdownTimer } from '../components/raffle/CountdownTimer';
import { RaffleStatsBar } from '../components/raffle/RaffleStatsBar';
import { TicketSelector } from '../components/raffle/TicketSelector';
import { NonprofitCard } from '../components/raffle/NonprofitCard';
import { LivePill } from '../components/shared/LivePill';
import { Colors, Spacing, Radius, Typography } from '../theme/colors';

// ─── Mock fetch ───────────────────────────────────────────────────────────────
// Replace with: const res = await fetch(`${API_BASE}/raffles/${id}`);
//               return res.json() as GetRaffleByID;

async function fetchRaffle(id: string): Promise<GetRaffleByID> {
    await new Promise((r) => setTimeout(r, 700));
    return {
        id,
        category_id: 'cat-env-001',
        category_path: 'environment/ocean',
        title: 'Coastal Cleanup & Reef Restoration Fund',
        description: {
            String: `Help us restore 2 acres of coral reef and remove 10,000 lbs of plastic from the Pacific coast this summer.\n\nAll proceeds go directly to dive teams, equipment rental, and coral nursery restoration. Your ticket could win you an incredible 7-day ocean adventure — and it helps protect the ocean for generations to come.\n\nThe top prize includes a full 7-night stay at a beachfront eco-resort, 3 guided reef dives, and a behind-the-scenes tour of our restoration operation.`,
            Valid: true,
        },
        status: 'active',
        ticket_strategy: 'fixed',
        pulling_strategy: 'random',
        ticket_price: { String: '5.00', Valid: true },
        free_tickets: 0,
        free_ticket_start_range: { Int64: 0, Valid: false },
        free_ticket_end_range: { Int64: 0, Valid: false },
        max_tickets: { Int64: 2000, Valid: true },
        tickets_sold: 847,
        attributes: { prize: '$2,400 ocean vacation package' },
        image_urls: [],
        draw_at: { Time: new Date(Date.now() + 2.6 * 86400000).toISOString(), Valid: true },
        drawn_at: { Time: '', Valid: false },
        winner_user_id: { UUID: '', Valid: false },
        created_by: { UUID: 'user-001', Valid: true },
        created_at: new Date(Date.now() - 30 * 86400000).toISOString(),
        updated_at: new Date().toISOString(),
        nonprofit: {
            id: 'np-001',
            name: 'Ocean Rescue Alliance',
            description: { String: 'A nonprofit dedicated to ocean conservation through community-driven cleanup events and coral reef restoration programs since 2008.', Valid: true },
            image: { String: '', Valid: false },
            address: { String: 'San Francisco, CA', Valid: true },
            phone: { String: '(415) 555-0198', Valid: true },
            ein: { String: '12-3456789', Valid: true },
            has_to_pay: false,
            website: { String: 'oceanrescuealliance.org', Valid: true },
            created_at: '2020-01-01T00:00:00Z',
            updated_at: '2024-01-01T00:00:00Z',
        },
    };
}

// ─── Screen ───────────────────────────────────────────────────────────────────

export default function RaffleDetailScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const router = useRouter();
    const insets = useSafeAreaInsets();

    const [raffle, setRaffle] = useState<GetRaffleByID | null>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [ticketQty, setTicketQty] = useState(1);
    const [saved, setSaved] = useState(false);

    // Header opacity — fades in after scrolling past the image
    const scrollY = useRef(new Animated.Value(0)).current;
    const headerOpacity = scrollY.interpolate({
        inputRange: [IMAGE_HEIGHT - 80, IMAGE_HEIGHT - 20],
        outputRange: [0, 1],
        extrapolate: 'clamp',
    });

    const load = useCallback(async () => {
        try {
            setError(null);
            const data = await fetchRaffle(id!);
            setRaffle(data);
        } catch {
            setError('Failed to load raffle. Pull down to retry.');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [id]);

    useEffect(() => { load(); }, [load]);

    const handleShare = async () => {
        if (!raffle) return;
        await Share.share({ message: `Check out this raffle: ${raffle.title}` });
    };

    const handleEnter = () => {
        if (!raffle) return;
        router.push({ pathname: '/checkout', params: { raffleId: raffle.id, qty: ticketQty } } as any);
    };

    // ── Loading ──────────────────────────────────────────────────────────────
    if (loading) {
        return (
            <View style={[styles.centered, { paddingTop: insets.top }]}>
                <ActivityIndicator size="large" color={Colors.primary} />
            </View>
        );
    }

    // ── Error ────────────────────────────────────────────────────────────────
    if (error || !raffle) {
        return (
            <View style={[styles.centered, { paddingTop: insets.top }]}>
                <Ionicons name="alert-circle-outline" size={40} color={Colors.danger} />
                <Text style={styles.errorText}>{error ?? 'Raffle not found.'}</Text>
                <TouchableOpacity style={styles.retryBtn} onPress={load}>
                    <Text style={styles.retryText}>Try again</Text>
                </TouchableOpacity>
            </View>
        );
    }

    // ── Derived values ───────────────────────────────────────────────────────
    const description = nullStr(raffle.description);
    const prize = getPrize(raffle);
    const isActive = raffle.status === 'active';
    const isCompleted = raffle.status === 'completed';
    const statusInfo = statusColors(raffle.status);
    const catEmoji = categoryEmoji(raffle.category_path);
    const catLabel = formatCategoryPath(raffle.category_path);
    const price = priceAsNumber(raffle);
    const totalCost = price * ticketQty;
    const infoRows = [
        { icon: 'ticket-outline' as const, label: 'Ticket strategy', value: strategyLabel(raffle.ticket_strategy) },
        { icon: 'shuffle-outline' as const, label: 'Draw method', value: pullingLabel(raffle.pulling_strategy) },
        { icon: 'calendar-outline' as const, label: 'Created', value: formatDate(raffle.created_at) },
        raffle.free_tickets > 0
            ? { icon: 'gift-outline' as const, label: 'Free tickets', value: String(raffle.free_tickets) }
            : null,
    ].filter(Boolean) as { icon: any; label: string; value: string }[];

    return (
        <View style={styles.screen}>

            {/* ── Floating header (fades in on scroll) ── */}
            <Animated.View style={[
                styles.floatingHeader,
                { paddingTop: insets.top + 4 },
            ]}>
                <TouchableOpacity style={styles.headerBtn} onPress={() => router.back()}>
                    <Ionicons name="arrow-back" size={20} color={Colors.textPrimary} />
                </TouchableOpacity>

                {/* Title fades in as you scroll */}
                <Animated.Text style={[styles.headerTitle, { opacity: headerOpacity }]} numberOfLines={1}>
                    {raffle.title}
                </Animated.Text>

                <View style={styles.headerRight}>
                    <TouchableOpacity
                        style={styles.headerBtn}
                        onPress={() => setSaved((s) => !s)}
                        accessibilityLabel={saved ? 'Unsave' : 'Save'}
                    >
                        <Ionicons
                            name={saved ? 'heart' : 'heart-outline'}
                            size={20}
                            color={saved ? Colors.danger : Colors.textPrimary}
                        />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.headerBtn} onPress={handleShare}>
                        <Ionicons name="share-outline" size={20} color={Colors.textPrimary} />
                    </TouchableOpacity>
                </View>
            </Animated.View>

            {/* ── Scroll content ── */}
            <Animated.ScrollView
                style={styles.scroll}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={() => { setRefreshing(true); load(); }}
                        tintColor={Colors.primary}
                    />
                }
                onScroll={Animated.event(
                    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
                    { useNativeDriver: true }
                )}
                scrollEventThrottle={16}
            >
                {/* Image carousel */}
                <RaffleImageCarousel
                    imageUrls={raffle.image_urls}
                    placeholderEmoji={catEmoji || '🎟️'}
                    placeholderColor={Colors.primaryLight}
                />

                <View style={styles.content}>

                    {/* Category + status row */}
                    <View style={styles.metaRow}>
                        <Text style={styles.category}>{catEmoji} {catLabel}</Text>
                        <View style={[styles.statusPill, { backgroundColor: statusInfo.bg, borderColor: statusInfo.border }]}>
                            {raffle.status === 'active'
                                ? <LivePill />
                                : <Text style={[styles.statusText, { color: statusInfo.text }]}>{statusLabel(raffle.status)}</Text>
                            }
                        </View>
                    </View>

                    {/* Title */}
                    <Text style={styles.title}>{raffle.title}</Text>

                    {/* Org row (quick glance before the full card below) */}
                    {raffle.nonprofit && (
                        <View style={styles.orgQuickRow}>
                            <View style={styles.orgAvatar}>
                                <Text style={styles.orgAvatarText}>
                                    {raffle.nonprofit.name.split(' ').slice(0, 2).map((w) => w[0]).join('').toUpperCase()}
                                </Text>
                            </View>
                            <View>
                                <View style={styles.orgNameRow}>
                                    <Ionicons name="checkmark-circle" size={13} color={Colors.primary} />
                                    <Text style={styles.orgName}>{raffle.nonprofit.name}</Text>
                                </View>
                                {nullStr(raffle.nonprofit.ein) && (
                                    <Text style={styles.orgEin}>EIN {nullStr(raffle.nonprofit.ein)}</Text>
                                )}
                            </View>
                        </View>
                    )}

                    {/* Prize callout */}
                    {prize && (
                        <View style={styles.prizeBox}>
                            <Ionicons name="trophy" size={20} color={Colors.warning} />
                            <View style={styles.prizeText}>
                                <Text style={styles.prizeLabel}>Top prize</Text>
                                <Text style={styles.prizeValue}>{prize}</Text>
                            </View>
                        </View>
                    )}

                    {/* Countdown */}
                    <CountdownTimer drawAt={raffle.draw_at} />

                    {/* Stats + progress */}
                    <RaffleStatsBar raffle={raffle} />

                    {/* Ticket selector — only when active */}
                    {isActive && (
                        <TicketSelector raffle={raffle} onQuantityChange={setTicketQty} />
                    )}

                    {/* Description */}
                    {description ? (
                        <View style={styles.section}>
                            <Text style={styles.sectionTitle}>About this raffle</Text>
                            <Text style={styles.bodyText}>{description}</Text>
                        </View>
                    ) : null}

                    {/* Nonprofit card */}
                    {raffle.nonprofit && (
                        <View style={styles.section}>
                            <Text style={styles.sectionTitle}>About the organization</Text>
                            <NonprofitCard nonprofit={raffle.nonprofit} />
                        </View>
                    )}

                    {/* Raffle details info rows */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Raffle details</Text>
                        <View style={styles.infoCard}>
                            {infoRows.map((row, i) => (
                                <View
                                    key={row.label}
                                    style={[styles.infoRow, i < infoRows.length - 1 && styles.infoRowBorder]}
                                >
                                    <View style={styles.infoLeft}>
                                        <Ionicons name={row.icon} size={15} color={Colors.textTertiary} />
                                        <Text style={styles.infoLabel}>{row.label}</Text>
                                    </View>
                                    <Text style={styles.infoValue}>{row.value}</Text>
                                </View>
                            ))}
                        </View>
                    </View>

                </View>
            </Animated.ScrollView>

            {/* ── Sticky CTA bar ── */}
            {isActive && (
                <View style={[styles.ctaBar, { paddingBottom: insets.bottom + Spacing.md }]}>
                    <View style={styles.ctaSummary}>
                        <Text style={styles.ctaQtyLabel}>
                            {ticketQty} ticket{ticketQty !== 1 ? 's' : ''}
                        </Text>
                        <Text style={styles.ctaTotal}>
                            {totalCost === 0 ? 'Free' : `$${totalCost % 1 === 0 ? totalCost : totalCost.toFixed(2)}`}
                        </Text>
                    </View>
                    <TouchableOpacity style={styles.ctaBtn} onPress={handleEnter} activeOpacity={0.85}>
                        <Ionicons name="ticket-outline" size={16} color={Colors.white} />
                        <Text style={styles.ctaBtnText}>Enter raffle</Text>
                    </TouchableOpacity>
                </View>
            )}

            {isCompleted && (
                <View style={[styles.ctaBar, { paddingBottom: insets.bottom + Spacing.md }]}>
                    <Text style={styles.endedLabel}>This raffle has ended</Text>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: Colors.background },
    centered: {
        flex: 1, alignItems: 'center', justifyContent: 'center',
        gap: Spacing.md, padding: Spacing.xl,
        backgroundColor: Colors.background,
    },
    errorText: {
        fontSize: Typography.size.base, fontFamily: Typography.fontFamily.sans,
        color: Colors.textSecondary, textAlign: 'center',
    },
    retryBtn: {
        paddingHorizontal: Spacing.xl, paddingVertical: Spacing.sm,
        backgroundColor: Colors.primary, borderRadius: Radius.full, marginTop: Spacing.sm,
    },
    retryText: {
        fontSize: Typography.size.base, fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.white,
    },

    // Floating header
    floatingHeader: {
        position: 'absolute', top: 0, left: 0, right: 0,
        zIndex: 10,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: Spacing.md,
        paddingBottom: Spacing.sm,
    },
    headerBtn: {
        width: 38, height: 38, borderRadius: Radius.full,
        backgroundColor: 'rgba(255,255,255,0.92)',
        borderWidth: 0.5, borderColor: Colors.border,
        alignItems: 'center', justifyContent: 'center',
        flexShrink: 0,
    },
    headerTitle: {
        flex: 1,
        marginHorizontal: Spacing.sm,
        fontSize: Typography.size.base,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textPrimary,
    },
    headerRight: { flexDirection: 'row', gap: Spacing.sm },

    scroll: { flex: 1 },
    content: { padding: Spacing.xl, gap: Spacing.lg },

    // Category + status
    metaRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    category: {
        fontSize: Typography.size.sm, fontFamily: Typography.fontFamily.sansMedium,
        color: Colors.textTertiary,
    },
    statusPill: {
        paddingHorizontal: Spacing.md, paddingVertical: 4,
        borderRadius: Radius.full, borderWidth: 0.5,
    },
    statusText: {
        fontSize: Typography.size.sm, fontFamily: Typography.fontFamily.sansSemiBold,
    },

    // Title
    title: {
        fontSize: 22, fontFamily: Typography.fontFamily.serif,
        color: Colors.textPrimary, lineHeight: 30,
    },

    // Org quick row
    orgQuickRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
    orgAvatar: {
        width: 36, height: 36, borderRadius: Radius.md,
        backgroundColor: Colors.primaryBg,
        borderWidth: 0.5, borderColor: Colors.primaryLight,
        alignItems: 'center', justifyContent: 'center',
        flexShrink: 0,
    },
    orgAvatarText: {
        fontSize: Typography.size.sm, fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.primaryDark,
    },
    orgNameRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
    orgName: {
        fontSize: Typography.size.sm, fontFamily: Typography.fontFamily.sansMedium,
        color: Colors.primary,
    },
    orgEin: {
        fontSize: Typography.size.xs, fontFamily: Typography.fontFamily.sans,
        color: Colors.textTertiary, marginTop: 1,
    },

    // Prize
    prizeBox: {
        flexDirection: 'row', alignItems: 'center', gap: Spacing.md,
        backgroundColor: Colors.warningBg,
        borderRadius: Radius.md, borderWidth: 0.5, borderColor: '#FAC775',
        padding: Spacing.md,
    },
    prizeText: { flex: 1 },
    prizeLabel: {
        fontSize: Typography.size.xs, fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.warning, textTransform: 'uppercase', letterSpacing: 0.5,
    },
    prizeValue: {
        fontSize: Typography.size.lg, fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textPrimary, marginTop: 1,
    },

    // Sections
    section: { gap: Spacing.sm },
    sectionTitle: {
        fontSize: Typography.size.base, fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textPrimary,
    },
    bodyText: {
        fontSize: Typography.size.base, fontFamily: Typography.fontFamily.sans,
        color: Colors.textSecondary, lineHeight: 22,
    },

    // Info card
    infoCard: {
        backgroundColor: Colors.surface,
        borderRadius: Radius.lg, borderWidth: 0.5, borderColor: Colors.border,
        overflow: 'hidden',
    },
    infoRow: {
        flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
        paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md,
    },
    infoRowBorder: { borderBottomWidth: 0.5, borderBottomColor: Colors.borderMuted },
    infoLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
    infoLabel: {
        fontSize: Typography.size.sm, fontFamily: Typography.fontFamily.sans,
        color: Colors.textSecondary,
    },
    infoValue: {
        fontSize: Typography.size.sm, fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textPrimary,
    },

    // CTA bar
    ctaBar: {
        flexDirection: 'row', alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: Spacing.xl,
        paddingTop: Spacing.md,
        backgroundColor: Colors.surface,
        borderTopWidth: 0.5, borderTopColor: Colors.border,
        gap: Spacing.md,
    },
    ctaSummary: { gap: 1 },
    ctaQtyLabel: {
        fontSize: Typography.size.sm, fontFamily: Typography.fontFamily.sans,
        color: Colors.textTertiary,
    },
    ctaTotal: {
        fontSize: Typography.size.xl, fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textPrimary,
    },
    ctaBtn: {
        flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
        gap: Spacing.sm,
        backgroundColor: Colors.primary,
        paddingVertical: Spacing.md,
        borderRadius: Radius.full,
    },
    ctaBtnText: {
        fontSize: Typography.size.lg, fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.white,
    },
    endedLabel: {
        flex: 1, textAlign: 'center',
        fontSize: Typography.size.base, fontFamily: Typography.fontFamily.sansMedium,
        color: Colors.textTertiary, paddingVertical: Spacing.sm,
    },
});

import React, { useState, useEffect, useCallback } from 'react';
import {
    View, Text, ScrollView, TouchableOpacity,
    StyleSheet, ActivityIndicator, RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { DashboardResponse, DashboardAlert } from '../lib/definitions/nonprofit/Dashboard';
import { formatRaised } from '../utils/dashboardHelpers';
import { DashboardHero } from '../components/dashboard/DashboardHero';
import { DashboardAlertStrip } from '../components/dashboard/DashboardAlertStrip';
import { ActiveRaffleCard } from '../components/dashboard/ActiveRaffleCard';
import { ActivityFeed } from '../components/dashboard/ActivityFeed';
import { Colors, Spacing, Radius, Typography } from '../theme/colors';

const NP_PURPLE = '#534AB7';
const NP_PURPLE_BG = '#EEEDFE';
const NP_PURPLE_DARK = '#3C3489';

// ─── Mock fetch ───────────────────────────────────────────────────────────────
// TODO: replace with GET /nonprofits/me/dashboard

async function fetchDashboard(): Promise<DashboardResponse> {
    await new Promise(r => setTimeout(r, 600));
    return {
        org_name: 'Ministry of Giving',
        org_id: 'org-001',
        this_month: {
            raised: 11300,
            raised_trend_pct: 23,
            tickets_today: 312,
            tickets_last_hour: 18,
        },
        alerts: [
            {
                id: 'alert-001',
                type: 'raffle_ending_soon',
                message: 'Back-to-School Supply Drive closes in 6 hours — 120 tickets remaining',
                raffle_id: 'r-002',
                created_at: new Date().toISOString(),
            },
        ],
        active_raffles: [
            {
                id: 'r-001',
                title: 'Community Food Pantry Fundraiser',
                status: 'active',
                tickets_sold: 1240,
                max_tickets: 2000,
                draw_at: new Date(Date.now() + 4 * 86400000).toISOString(),
                raised: 6200,
            },
            {
                id: 'r-002',
                title: 'Back-to-School Supply Drive',
                status: 'ending_soon',
                tickets_sold: 380,
                max_tickets: 500,
                draw_at: new Date(Date.now() + 6 * 3600000).toISOString(),
                raised: 1900,
            },
            {
                id: 'r-003',
                title: 'Single Mothers Support Fund',
                status: 'active',
                tickets_sold: 310,
                max_tickets: 1000,
                draw_at: new Date(Date.now() + 12 * 86400000).toISOString(),
                raised: 3100,
            },
        ],
        all_time: {
            total_raised: 98500,
            raffles_run: 22,
            follower_count: 1840,
            total_tickets_sold: 14200,
        },
        recent_activity: [
            { id: 'a-1', type: 'ticket_purchase', message: 'New purchase — 10 tickets for Community Food Pantry Fundraiser', raffle_id: 'r-001', created_at: new Date(Date.now() - 2 * 60000).toISOString() },
            { id: 'a-2', type: 'new_follower', message: 'Marcus T. started following Ministry of Giving', raffle_id: null, created_at: new Date(Date.now() - 11 * 60000).toISOString() },
            { id: 'a-3', type: 'ticket_purchase', message: 'New purchase — 2 tickets for Back-to-School Supply Drive', raffle_id: 'r-002', created_at: new Date(Date.now() - 28 * 60000).toISOString() },
            { id: 'a-4', type: 'milestone', message: 'Back-to-School Supply Drive passed 75% of ticket sales', raffle_id: 'r-002', created_at: new Date(Date.now() - 55 * 60000).toISOString() },
            { id: 'a-5', type: 'ticket_purchase', message: 'New purchase — 5 tickets for Single Mothers Support Fund', raffle_id: 'r-003', created_at: new Date(Date.now() - 90 * 60000).toISOString() },
            { id: 'a-6', type: 'new_follower', message: 'Grace Community Church started following Ministry of Giving', raffle_id: null, created_at: new Date(Date.now() - 140 * 60000).toISOString() },
        ],
    };
}

// ─── Quick actions ────────────────────────────────────────────────────────────

interface QuickAction {
    icon: keyof typeof Ionicons.glyphMap;
    label: string;
    bg: string;
    color: string;
    onPress: () => void;
}

// ─── Screen ───────────────────────────────────────────────────────────────────

export default function NonprofitDashboardScreen() {
    const router = useRouter();
    const insets = useSafeAreaInsets();

    const [data, setData] = useState<DashboardResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const load = useCallback(async (silent = false) => {
        if (!silent) setLoading(true);
        try {
            const res = await fetchDashboard();
            setData(res);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => { load(); }, [load]);

    const handleAlertPress = (alert: DashboardAlert) => {
        if (alert.raffle_id) {
            router.push(`/(nonprofit)/raffles/${alert.raffle_id}` as any);
        }
    };

    const handleRafflePress = (id: string) => {
        router.push(`/(nonprofit)/raffles/${id}` as any);
    };

    if (loading) {
        return (
            <View style={[styles.centered, { paddingTop: insets.top }]}>
                <ActivityIndicator size="large" color={NP_PURPLE} />
            </View>
        );
    }

    if (!data) return null;

    const quickActions: QuickAction[] = [
        {
            icon: 'add-circle-outline',
            label: 'New raffle',
            bg: NP_PURPLE_BG,
            color: NP_PURPLE,
            onPress: () => router.push('/(nonprofit)/create' as any),
        },
        {
            icon: 'bar-chart-outline',
            label: 'Analytics',
            bg: Colors.primaryBg,
            color: Colors.primaryDark,
            onPress: () => router.push('/(nonprofit)/analytics' as any),
        },
        {
            icon: 'download-outline',
            label: 'Export data',
            bg: Colors.warningBg,
            color: Colors.warning,
            onPress: () => { /* TODO: trigger CSV export */ },
        },
        {
            icon: 'share-social-outline',
            label: 'Share org',
            bg: Colors.infoBg,
            color: Colors.info,
            onPress: () => { /* TODO: share org profile link */ },
        },
    ];

    return (
        <View style={styles.screen}>
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: insets.bottom + 48 }}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={() => { setRefreshing(true); load(true); }}
                        tintColor={NP_PURPLE}
                    />
                }
            >
                {/* ── Hero ── */}
                <View style={{ paddingTop: insets.top }}>
                    <DashboardHero
                        orgName={data.org_name}
                        thisMonth={data.this_month}
                        onNotifPress={() => { /* TODO: notifications */ }}
                    />
                </View>

                {/* ── Card body pulled up over hero ── */}
                <View style={styles.body}>

                    {/* Alert */}
                    <DashboardAlertStrip
                        alerts={data.alerts}
                        onPress={handleAlertPress}
                    />

                    {/* Active raffles */}
                    <View style={styles.section}>
                        <View style={styles.sectionRow}>
                            <Text style={styles.sectionTitle}>Active raffles</Text>
                            <TouchableOpacity onPress={() => router.push('/(nonprofit)/raffles' as any)}>
                                <Text style={styles.sectionLink}>See all</Text>
                            </TouchableOpacity>
                        </View>
                        <View style={styles.raffleList}>
                            {data.active_raffles.map(r => (
                                <ActiveRaffleCard
                                    key={r.id}
                                    raffle={r}
                                    onPress={handleRafflePress}
                                />
                            ))}
                            {data.active_raffles.length === 0 && (
                                <View style={styles.emptyRaffles}>
                                    <Text style={styles.emptyRafflesText}>No active raffles</Text>
                                    <TouchableOpacity
                                        style={styles.emptyRafflesBtn}
                                        onPress={() => router.push('/(nonprofit)/create' as any)}
                                    >
                                        <Ionicons name="add" size={14} color="#fff" />
                                        <Text style={styles.emptyRafflesBtnText}>Create your first raffle</Text>
                                    </TouchableOpacity>
                                </View>
                            )}
                        </View>
                    </View>

                    {/* Quick actions */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Quick actions</Text>
                        <View style={styles.quickGrid}>
                            {quickActions.map(action => (
                                <TouchableOpacity
                                    key={action.label}
                                    style={styles.quickBtn}
                                    onPress={action.onPress}
                                    activeOpacity={0.8}
                                >
                                    <View style={[styles.quickIcon, { backgroundColor: action.bg }]}>
                                        <Ionicons name={action.icon} size={20} color={action.color} />
                                    </View>
                                    <Text style={styles.quickLabel}>{action.label}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    {/* All-time stats */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>All-time impact</Text>
                        <View style={styles.allTimeGrid}>
                            {[
                                { value: formatRaised(data.all_time.total_raised), label: 'Total raised' },
                                { value: String(data.all_time.raffles_run), label: 'Raffles run' },
                                { value: data.all_time.follower_count.toLocaleString(), label: 'Followers' },
                                { value: data.all_time.total_tickets_sold.toLocaleString(), label: 'Tickets sold' },
                            ].map(stat => (
                                <View key={stat.label} style={styles.allTimeTile}>
                                    <Text style={styles.allTimeValue}>{stat.value}</Text>
                                    <Text style={styles.allTimeLabel}>{stat.label}</Text>
                                </View>
                            ))}
                        </View>
                    </View>

                    {/* Scripture callout — 2 Corinthians 9:12-13 NLT */}
                    <View style={styles.scriptureCard}>
                        <Ionicons name="heart" size={16} color={NP_PURPLE} style={{ marginBottom: 6 }} />
                        <Text style={styles.scriptureText}>
                            "So two good things will result from this ministry of giving — the needs of the believers in Jerusalem will be met, and they will joyfully express their thanks to God. As a result of your ministry, they will give glory to God."
                        </Text>
                        <Text style={styles.scriptureRef}>2 Corinthians 9:12-13 (NLT)</Text>
                    </View>

                    {/* Recent activity */}
                    <View style={styles.section}>
                        <View style={styles.sectionRow}>
                            <Text style={styles.sectionTitle}>Recent activity</Text>
                            <TouchableOpacity>
                                <Text style={styles.sectionLink}>See all</Text>
                            </TouchableOpacity>
                        </View>
                        <ActivityFeed items={data.recent_activity} />
                    </View>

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
        backgroundColor: Colors.background,
    },

    // Body card pulled up over hero
    body: {
        backgroundColor: Colors.background,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        marginTop: -20,
        padding: Spacing.xl,
        gap: Spacing.xl,
    },

    // Section
    section: { gap: Spacing.md },
    sectionRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    sectionTitle: {
        fontSize: Typography.size.base,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textPrimary,
    },
    sectionLink: {
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: NP_PURPLE,
    },

    // Raffles
    raffleList: { gap: Spacing.sm },
    emptyRaffles: {
        backgroundColor: Colors.surface,
        borderRadius: Radius.lg,
        borderWidth: 0.5,
        borderColor: Colors.border,
        padding: Spacing.xl,
        alignItems: 'center',
        gap: Spacing.md,
    },
    emptyRafflesText: {
        fontSize: Typography.size.base,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textTertiary,
    },
    emptyRafflesBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.xs,
        backgroundColor: NP_PURPLE,
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.sm,
        borderRadius: Radius.full,
    },
    emptyRafflesBtnText: {
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: '#fff',
    },

    // Quick actions
    quickGrid: {
        flexDirection: 'row',
        gap: Spacing.sm,
    },
    quickBtn: {
        flex: 1,
        backgroundColor: Colors.surface,
        borderRadius: Radius.lg,
        borderWidth: 0.5,
        borderColor: Colors.border,
        padding: Spacing.md,
        alignItems: 'center',
        gap: Spacing.sm,
    },
    quickIcon: {
        width: 36, height: 36,
        borderRadius: Radius.md,
        alignItems: 'center',
        justifyContent: 'center',
    },
    quickLabel: {
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sansMedium,
        color: Colors.textSecondary,
        textAlign: 'center',
    },

    // All-time grid
    allTimeGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: Spacing.sm,
    },
    allTimeTile: {
        width: '47.5%',
        backgroundColor: Colors.surface,
        borderRadius: Radius.lg,
        borderWidth: 0.5,
        borderColor: Colors.border,
        padding: Spacing.md,
        gap: 3,
    },
    allTimeValue: {
        fontSize: Typography.size.xl,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textPrimary,
    },
    allTimeLabel: {
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textTertiary,
    },

    // Scripture callout
    scriptureCard: {
        backgroundColor: NP_PURPLE_BG,
        borderRadius: Radius.lg,
        borderWidth: 0.5,
        borderColor: '#CECBF6',
        padding: Spacing.lg,
        alignItems: 'center',
    },
    scriptureText: {
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.serif,
        color: NP_PURPLE_DARK,
        textAlign: 'center',
        lineHeight: 22,
        fontStyle: 'italic',
    },
    scriptureRef: {
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: NP_PURPLE,
        marginTop: Spacing.sm,
    },
});

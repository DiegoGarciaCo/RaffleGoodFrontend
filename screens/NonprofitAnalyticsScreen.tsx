import React, { useState, useEffect, useCallback } from 'react';
import {
    View, Text, ScrollView, StyleSheet,
    ActivityIndicator, RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
    AnalyticsResponse, AnalyticsRange,
} from '../lib/definitions/nonprofit/Analytics';
import { formatMoneyFull } from '../utils/analyticsHelpers';
import { AnalyticsHeader } from '../components/analytics/AnalyticsHeader';
import { KpiCard } from '../components/analytics/KpiCard';
import { RevenueChart } from '../components/analytics/RevenueChart';
import { TopRafflesList } from '../components/analytics/TopRafflesList';
import { BuyerBreakdownChart } from '../components/analytics/BuyerBreakdownChart';
import { ConversionCard, InsightCard } from '../components/analytics/ConversionAndInsight';
import { Colors, Spacing, Typography } from '../theme/colors';

const NP_PURPLE = '#534AB7';

// ─── Mock fetch ───────────────────────────────────────────────────────────────
// TODO: replace with GET /nonprofits/me/analytics?range=...

async function fetchAnalytics(range: AnalyticsRange): Promise<AnalyticsResponse> {
    await new Promise(r => setTimeout(r, 500));

    const seriesByRange: Record<AnalyticsRange, { label: string; amount: number }[]> = {
        '7d': [
            { label: 'Mon', amount: 420 }, { label: 'Tue', amount: 680 },
            { label: 'Wed', amount: 510 }, { label: 'Thu', amount: 890 },
            { label: 'Fri', amount: 1100 }, { label: 'Sat', amount: 1450 },
            { label: 'Sun', amount: 1250 },
        ],
        '30d': [
            { label: 'W1', amount: 2100 }, { label: 'W2', amount: 2850 },
            { label: 'W3', amount: 2400 }, { label: 'W4', amount: 3950 },
        ],
        '90d': [
            { label: 'Apr', amount: 8200 }, { label: 'May', amount: 11300 },
            { label: 'Jun', amount: 9800 },
        ],
        year: [
            { label: 'Q1', amount: 22000 }, { label: 'Q2', amount: 31500 },
            { label: 'Q3', amount: 24800 }, { label: 'Q4', amount: 38200 },
        ],
        all: [
            { label: '2024', amount: 78000 }, { label: '2025', amount: 98500 },
            { label: '2026', amount: 42000 },
        ],
    };

    return {
        range,
        kpis: {
            total_raised: 11300,
            raised_trend_pct: 23,
            tickets_sold: 2260,
            tickets_trend_pct: 18,
            new_followers: 142,
            followers_trend_pct: 31,
            avg_per_buyer: 18.40,
            avg_trend_pct: -4,
        },
        revenue_series: seriesByRange[range],
        top_raffles: [
            { id: 'r-007', title: 'Winter Coat & Blanket Fund', tickets_sold: 1200, max_tickets: 1200, raised: 6000 },
            { id: 'r-001', title: 'Community Food Pantry Fundraiser', tickets_sold: 1240, max_tickets: 2000, raised: 6200 },
            { id: 'r-008', title: 'Back-to-School Drive 2025', tickets_sold: 800, max_tickets: 1000, raised: 4000 },
        ],
        buyer_breakdown: {
            repeat_pct: 64,
            first_time_pct: 25,
            from_followers_pct: 11,
        },
        conversion: {
            views: 3200,
            buyers: 269,
            rate_pct: 8.4,
        },
        insights: [
            { type: 'pricing', message: 'Your $5 raffles convert 2.3x better than $10 ones. Consider lower price points to maximize participation and total raised.' },
        ],
    };
}

// ─── Screen ───────────────────────────────────────────────────────────────────

export default function NonprofitAnalyticsScreen() {
    const router = useRouter();
    const insets = useSafeAreaInsets();

    const [data, setData] = useState<AnalyticsResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [range, setRange] = useState<AnalyticsRange>('30d');

    const load = useCallback(async (r: AnalyticsRange, silent = false) => {
        if (!silent) setLoading(true);
        try {
            const res = await fetchAnalytics(r);
            setData(res);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => { load(range); }, [range, load]);

    const handleExport = () => {
        // TODO: GET /nonprofits/me/analytics/export?range=... → PDF/CSV
        console.log('Exporting report for', range);
    };

    if (loading && !data) {
        return (
            <View style={[styles.centered, { paddingTop: insets.top }]}>
                <ActivityIndicator size="large" color={NP_PURPLE} />
            </View>
        );
    }

    if (!data) return null;
    const { kpis } = data;

    return (
        <View style={styles.screen}>
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: insets.bottom + 80 }}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={() => { setRefreshing(true); load(range, true); }}
                        tintColor={NP_PURPLE}
                    />
                }
            >
                {/* Header */}
                <View style={{ paddingTop: insets.top }}>
                    <AnalyticsHeader
                        range={range}
                        onRangeChange={setRange}
                        onExport={handleExport}
                    />
                </View>

                {/* Body pulled over hero */}
                <View style={styles.body}>

                    {/* KPI grid */}
                    <View style={styles.kpiGrid}>
                        <View style={styles.kpiRow}>
                            <KpiCard label="Total raised" value={formatMoneyFull(kpis.total_raised)} trendPct={kpis.raised_trend_pct} />
                            <KpiCard label="Tickets sold" value={kpis.tickets_sold.toLocaleString()} trendPct={kpis.tickets_trend_pct} />
                        </View>
                        <View style={styles.kpiRow}>
                            <KpiCard label="New followers" value={kpis.new_followers.toLocaleString()} trendPct={kpis.followers_trend_pct} />
                            <KpiCard label="Avg per buyer" value={formatMoneyFull(kpis.avg_per_buyer)} trendPct={kpis.avg_trend_pct} />
                        </View>
                    </View>

                    {/* Revenue chart */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Revenue over time</Text>
                        <RevenueChart series={data.revenue_series} />
                    </View>

                    {/* Top raffles */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Top performing raffles</Text>
                        <TopRafflesList
                            raffles={data.top_raffles}
                            onPress={(id) => router.push(`/(nonprofit)/raffles/${id}` as any)}
                        />
                    </View>

                    {/* Buyer breakdown */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Who's buying</Text>
                        <BuyerBreakdownChart breakdown={data.buyer_breakdown} />
                    </View>

                    {/* Conversion */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Conversion</Text>
                        <ConversionCard conversion={data.conversion} />
                    </View>

                    {/* Insights */}
                    {data.insights.map((insight, i) => (
                        <InsightCard key={i} insight={insight} />
                    ))}

                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: Colors.background },
    centered: {
        flex: 1, alignItems: 'center', justifyContent: 'center',
        backgroundColor: Colors.background,
    },
    body: {
        backgroundColor: Colors.background,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        marginTop: -20,
        padding: Spacing.xl,
        gap: Spacing.xl,
    },
    kpiGrid: { gap: Spacing.sm },
    kpiRow: { flexDirection: 'row', gap: Spacing.sm },
    section: { gap: Spacing.md },
    sectionTitle: {
        fontSize: Typography.size.base,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textPrimary,
    },
});

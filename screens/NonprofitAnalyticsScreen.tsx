import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet,
  ActivityIndicator, RefreshControl, Alert,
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
import { getAnalytics, nullInt } from '../lib/data';

const NP_PURPLE = '#534AB7';

// ─── Adapter: backend getAnalytics() → the screen's AnalyticsResponse shape ────

async function loadAnalytics(range: AnalyticsRange): Promise<AnalyticsResponse> {
  const a: any = await getAnalytics(range as any);

  const k = a.kpis ?? {};
  const totalRaised = Number(k.total_raised ?? '0') || 0;
  const uniqueBuyers = k.unique_buyers ?? 0;

  const bb = a.buyer_breakdown ?? {};
  const totalBuyers = bb.total_buyers ?? 0;
  const pctOf = (n: number) => (totalBuyers > 0 ? Math.round((n / totalBuyers) * 100) : 0);

  const conv = a.conversion ?? {};
  const views = conv.views ?? 0;
  const buyers = conv.buyers ?? 0;

  return {
    range,
    kpis: {
      total_raised: totalRaised,
      raised_trend_pct: k.raised_trend_pct ?? 0,
      tickets_sold: k.tickets_sold ?? 0,
      tickets_trend_pct: k.tickets_trend_pct ?? 0,
      new_followers: k.new_followers ?? 0,
      followers_trend_pct: k.followers_trend_pct ?? 0,
      // Prefer the backend's computed average/trend; fall back to deriving
      // avg_per_buyer from unique_buyers if the field isn't present.
      avg_per_buyer: k.avg_per_buyer != null
        ? Number(k.avg_per_buyer) || 0
        : (uniqueBuyers > 0 ? totalRaised / uniqueBuyers : 0),
      avg_trend_pct: Number(k.avg_trend_pct ?? 0) || 0,
    },
    revenue_series: (a.revenue_series ?? []).map((p: any) => ({
      label: p.label ?? p.day ?? p.month ?? '',
      amount: Number(p.amount ?? '0') || 0,
    })),
    top_raffles: (a.top_raffles ?? []).map((r: any) => ({
      id: r.id,
      title: r.title,
      tickets_sold: r.tickets_sold ?? 0,
      max_tickets: nullInt(r.max_tickets),
      raised: Number(r.raised ?? '0') || 0,
    })),
    buyer_breakdown: {
      repeat_pct: pctOf(bb.repeat_buyers ?? 0),
      first_time_pct: pctOf(bb.first_time_buyers ?? 0),
      from_followers_pct: pctOf(bb.follower_buyers ?? 0),
    },
    conversion: {
      views,
      buyers,
      rate_pct: views > 0 ? (buyers / views) * 100 : 0,
    },
    insights: (a.insights ?? []).map((x: any) => ({ type: x.type, message: x.message })),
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
      const res = await loadAnalytics(r);
      setData(res);
    } catch {
      // keep last data on failure; just stop the spinners
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { load(range); }, [range, load]);

  const handleExport = () => {
    // Needs a backend report endpoint (see note) — honest placeholder for now.
    Alert.alert('Report coming soon', 'Exporting an analytics report isn’t available yet.');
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

import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, ActivityIndicator, RefreshControl, Share,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import {
  DashboardResponse, DashboardAlert, DashboardRaffle, ActivityItem,
} from '../lib/definitions/nonprofit/Dashboard';
import { formatRaised } from '../utils/dashboardHelpers';
import { DashboardHero } from '../components/dashboard/DashboardHero';
import { DashboardAlertStrip } from '../components/dashboard/DashboardAlertStrip';
import { ActiveRaffleCard } from '../components/dashboard/ActiveRaffleCard';
import { ActivityFeed } from '../components/dashboard/ActivityFeed';
import { Colors, Spacing, Radius, Typography } from '../theme/colors';
import {
  getDashboard,
  nullStr, nullInt, nullTime,
  type RaffleListItem as DataRaffleListItem,
  type ActivityEvent, type UnclaimedPrize,
} from '../lib/data';

const NP_PURPLE = '#534AB7';
const NP_PURPLE_BG = '#EEEDFE';
const NP_PURPLE_DARK = '#3C3489';

// ─── Adapter: backend getDashboard() → the screen's DashboardResponse shape ────

const ENDING_SOON_MS = 24 * 60 * 60 * 1000;

function toDashRaffle(r: DataRaffleListItem): DashboardRaffle {
  const price = Number(nullStr(r.ticket_price) ?? '0') || 0;
  const sold = r.tickets_sold ?? 0;
  const max = nullInt(r.max_tickets);           // number | null
  const drawIso = nullTime(r.draw_at);          // ISO string | null
  const endingSoon = drawIso
    ? new Date(drawIso).getTime() - Date.now() <= ENDING_SOON_MS
    : false;
  // ActiveRaffleStatus is only active | drawing | ending_soon — clamp to a valid
  // value so raffleStatusColors()/Label() never get an unknown status.
  const status: DashboardRaffle['status'] =
    endingSoon ? 'ending_soon' : r.status === 'drawing' ? 'drawing' : 'active';
  return {
    id: r.id,
    title: r.title,
    status,
    tickets_sold: sold,
    max_tickets: max,
    draw_at: drawIso ?? '',
    raised: Math.round(sold * price),
  };
}

// Backend activity events are structured (event_type + metadata). We format a
// human-readable line here; unknown shapes degrade to the event type.
function activityMessage(e: ActivityEvent): string {
  const m = (e.metadata ?? {}) as Record<string, any>;
  const title = m.raffle_title ?? m.title ?? '';
  switch (e.event_type) {
    case 'ticket_purchase': {
      const q = Number(m.quantity ?? m.ticket_count ?? 0);
      return q
        ? `New purchase — ${q} ticket${q !== 1 ? 's' : ''}${title ? ` for ${title}` : ''}`
        : 'New ticket purchase';
    }
    case 'new_follower':
      return `${m.follower_name ?? m.user_name ?? 'Someone'} started following you`;
    case 'milestone':
      return String(m.message ?? (title ? `${title} hit a milestone` : 'Milestone reached'));
    case 'new_raffle':
      return `New raffle published${title ? `: ${title}` : ''}`;
    case 'draw_complete':
      return `Draw complete${title ? ` for ${title}` : ''}`;
    case 'unclaimed_prize':
      return `A prize is waiting to be claimed${title ? ` for ${title}` : ''}`;
    default:
      return m.message ? String(m.message) : e.event_type.replace(/_/g, ' ');
  }
}

function toActivityItem(e: ActivityEvent): ActivityItem {
  return {
    id: String(e.id),
    type: e.event_type as ActivityItem['type'],
    message: activityMessage(e),
    raffle_id: e.raffle_item_id?.Valid ? e.raffle_item_id.UUID : null,
    created_at: e.created_at,
  } as ActivityItem;
}

// No alerts endpoint yet — derive the strip from ending-soon raffles and any
// unclaimed prizes, most urgent first (the strip shows alerts[0]).
function deriveAlerts(raffles: DashboardRaffle[], prizes: UnclaimedPrize[]): DashboardAlert[] {
  const alerts: DashboardAlert[] = [];
  for (const r of raffles) {
    if (r.status === 'ending_soon') {
      alerts.push({
        id: `ending-${r.id}`,
        type: 'raffle_ending_soon',
        message: `${r.title} is closing soon`,
        raffle_id: r.id,
        created_at: new Date().toISOString(),
      });
    }
  }
  if (prizes.length > 0) {
    alerts.push({
      id: 'unclaimed-prizes',
      type: 'unclaimed_prize',
      message: `${prizes.length} prize${prizes.length !== 1 ? 's' : ''} awaiting winner follow-up`,
      raffle_id: prizes[0].raffle_item_id,
      created_at: new Date().toISOString(),
    });
  }
  return alerts;
}

async function loadDashboard(): Promise<DashboardResponse> {
  const d = await getDashboard();
  const tm: any = d.this_month ?? {};
  const at: any = d.all_time ?? {};

  const active_raffles = (d.active_raffles ?? []).map(toDashRaffle);

  return {
    // org_name/org_id aren't in the dashboard payload yet (see note) — fall back.
    org_name: (d as any).org_name ?? 'Your organization',
    org_id: (d as any).org_id ?? '',
    this_month: {
      raised: Number(tm.raised ?? '0') || 0,
      raised_trend_pct: Number(tm.raised_trend_pct ?? 0) || 0,
      tickets_today: tm.tickets_today ?? 0,
      tickets_last_hour: tm.tickets_last_hour ?? 0,
    },
    alerts: deriveAlerts(active_raffles, d.unclaimed_prizes ?? []),
    active_raffles,
    all_time: {
      total_raised: Math.round((at.total_raised_cents ?? 0) / 100),
      raffles_run: at.raffles_run ?? 0,
      follower_count: at.follower_count ?? 0,
      total_tickets_sold: at.total_tickets_sold ?? 0,
    },
    recent_activity: (d.recent_activity ?? []).map(toActivityItem),
  } as DashboardResponse;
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
      const res = await loadDashboard();
      setData(res);
    } catch {
      setData(null);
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

  const handleShareOrg = async () => {
    if (!data) return;
    const path = data.org_id ? `https://rafflegood.com/orgs/${data.org_id}` : '';
    await Share.share({ message: `Support ${data.org_name} on RaffleGood!${path ? ` ${path}` : ''}` });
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
      onPress: () => router.push('/(nonprofit)/analytics' as any), // export lives in analytics for now
    },
    {
      icon: 'share-social-outline',
      label: 'Share org',
      bg: Colors.infoBg,
      color: Colors.info,
      onPress: handleShareOrg,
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
            onNotifPress={() => { /* TODO: notifications screen */ }}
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

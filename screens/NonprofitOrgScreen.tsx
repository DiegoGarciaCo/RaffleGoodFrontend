import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, ActivityIndicator, RefreshControl,
  Alert, Linking,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import {
  OrgResponse, OrgNotificationPrefs,
} from '../lib/definitions/nonprofit/OrgProfile';
import { OrgAvatar } from '../components/org/OrgAvatar';
import { OrgMenuRow } from '../components/org/OrgMenuRow';
import { OrgToggleRow } from '../components/org/OrgToggleRow';
import { OrgSection } from '../components/org/OrgSection';
import { Colors, Spacing, Radius, Typography } from '../theme/colors';
import { OrgModeRow } from '../components/org/OrgModeRow';
import { getMyOrg, nullStr } from '../lib/data';
import { authClient } from '../lib/auth-client';

const PURPLE = '#534AB7';
const PURPLE_BG = '#EEEDFE';
const PURPLE_DARK = '#3C3489';

const DEFAULT_NOTIF_PREFS: OrgNotificationPrefs = {
  ticket_purchases: true,
  draw_reminders: true,
  new_followers: false,
  milestone_alerts: true,
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

function formatRaised(amount: number): string {
  if (amount >= 1_000_000) return `$${(amount / 1_000_000).toFixed(1)}M`;
  if (amount >= 1_000) return `$${(amount / 1_000).toFixed(1)}K`;
  return `$${amount}`;
}

// ─── Adapter: backend getMyNonprofit() → the screen's OrgResponse shape ────────
// Handles both a bare Nonprofit and a { profile, social_links, ... } envelope.
// bank_account / team_members / notification_prefs have no backend yet (see note),
// so they default; everything else maps from the org record.

async function loadOrg(): Promise<OrgResponse> {
  const r: any = await getMyOrg();
  const pr: any = r.profile ?? r;
  const social: any[] = r.social_links ?? pr.social_links ?? [];

  return {
    profile: {
      id: pr.id,
      name: pr.name,
      description: nullStr(pr.description),
      logo_url: nullStr(pr.image) ?? nullStr(pr.logo_url) ?? null,
      ein: nullStr(pr.ein),
      is_verified: !!(r.is_verified ?? pr.is_verified ?? false),
      has_to_pay: !!(pr.has_to_pay ?? false),
      categories: pr.categories ?? [],
      website: nullStr(pr.website),
      phone: nullStr(pr.phone),
      address: nullStr(pr.address),
      social_links: social.map((l) => ({ platform: l.platform, url: l.url })),
      created_at: pr.created_at ?? new Date().toISOString(),
    },
    bank_account: r.bank_account ?? null,
    team_members: r.team_members ?? [],
    notification_prefs: r.notification_prefs ?? DEFAULT_NOTIF_PREFS,
    all_time: {
      total_raised: Math.round((pr.total_raised_cents ?? 0) / 100),
      raffles_run: pr.raffles_run ?? 0,
      follower_count: pr.follower_count ?? 0,
    },
  };
}

// ─── Screen ───────────────────────────────────────────────────────────────────

export default function NonprofitOrgScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [data, setData] = useState<OrgResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [notifPrefs, setNotifPrefs] = useState<OrgNotificationPrefs>(DEFAULT_NOTIF_PREFS);

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await loadOrg();
      setData(res);
      setNotifPrefs(res.notification_prefs);
    } catch {
      setData(null);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleNotifToggle = (key: keyof OrgNotificationPrefs, value: boolean) => {
    // No org notification-prefs endpoint yet — local only (see note).
    setNotifPrefs(prev => ({ ...prev, [key]: value }));
  };


  if (loading) {
    return (
      <View style={[styles.centered, { paddingTop: insets.top }]}>
        <ActivityIndicator size="large" color={PURPLE} />
      </View>
    );
  }

  if (!data) return null;

  const { profile, bank_account, team_members, all_time } = data;

  // Defensive: render only string fields so an unexpected bank_account shape
  // never prints "[object Object]".
  const ba: any = bank_account;
  const baLast4 = ba && typeof ba.last4 === 'string' ? ba.last4 : '';
  const bankLabel = ba ? (baLast4 ? `···${baLast4}` : 'Connected') : 'Not connected';
  const bankColor = ba ? Colors.primaryDark : Colors.danger;
  const bankParts = ba ? [ba.bank_name, ba.account_type].filter((v) => typeof v === 'string' && v) : [];
  const bankSubtitle = ba
    ? (bankParts.length ? bankParts.join(' · ') : 'Connected')
    : 'Connect a bank account to receive funds';
  const teamCount = `${team_members.length} member${team_members.length !== 1 ? 's' : ''}`;

  return (
    <View style={styles.screen}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 48 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => { setRefreshing(true); load(true); }}
            tintColor={PURPLE}
          />
        }
      >
        {/* ── Hero ── */}
        <View style={[styles.hero, { paddingTop: insets.top + Spacing.md }]}>
          <View style={styles.heroTop}>
            <Text style={styles.heroTitle}>Organization</Text>
            <TouchableOpacity
              style={styles.editBtn}
              onPress={() => router.push('/(nonprofit)/org/info' as any)}
              activeOpacity={0.8}
            >
              <Ionicons name="create-outline" size={14} color="#fff" />
              <Text style={styles.editBtnText}>Edit profile</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.avatarRow}>
            <OrgAvatar name={profile.name} logoUrl={profile.logo_url} size={64} />
            <View style={styles.heroInfo}>
              <Text style={styles.heroName}>{profile.name}</Text>
              <View style={styles.heroBadges}>
                {profile.ein && (
                  <View style={styles.einBadge}>
                    <Text style={styles.einText}>EIN {profile.ein}</Text>
                  </View>
                )}
                {profile.is_verified && (
                  <View style={styles.verifiedBadge}>
                    <Ionicons name="checkmark-circle" size={11} color="#085041" />
                    <Text style={styles.verifiedText}>Verified 501(c)(3)</Text>
                  </View>
                )}
              </View>
            </View>
          </View>
        </View>

        {/* ── Body pulled over hero ── */}
        <View style={styles.body}>

          {/* Impact stats */}
          <View style={styles.impactRow}>
            {[
              { value: formatRaised(all_time.total_raised), label: 'Total raised' },
              { value: String(all_time.raffles_run), label: 'Raffles run' },
              { value: all_time.follower_count.toLocaleString(), label: 'Followers' },
            ].map((s, i, arr) => (
              <View
                key={s.label}
                style={[styles.impactTile, i < arr.length - 1 && styles.impactTileBorder]}
              >
                <Text style={styles.impactVal}>{s.value}</Text>
                <Text style={styles.impactLbl}>{s.label}</Text>
              </View>
            ))}
          </View>

          {/* Public profile */}
          <OrgSection label="Public profile">
            <OrgMenuRow
              icon="business-outline"
              iconBg={PURPLE_BG}
              iconColor={PURPLE}
              title="Organization info"
              subtitle="Name, bio, categories, logo"
              onPress={() => router.push('/(nonprofit)/org/info' as any)}
            />
            <OrgMenuRow
              icon="globe-outline"
              iconBg={PURPLE_BG}
              iconColor={PURPLE}
              title="Contact & links"
              subtitle="Website, phone, address, social"
              onPress={() => router.push('/(nonprofit)/org/contact' as any)}
            />
            <OrgMenuRow
              icon="eye-outline"
              iconBg={Colors.primaryBg}
              iconColor={Colors.primaryDark}
              title="Preview public page"
              subtitle="See what participants see"
              rightIcon="open-outline"
              isLast
              onPress={() => router.push(`/(participant)/nonprofits/${profile.id}` as any)}
            />
          </OrgSection>

          {/* Payouts */}
          <OrgSection label="Payouts">
            <OrgMenuRow
              icon="business-outline"
              iconBg={Colors.warningBg}
              iconColor={Colors.warning}
              title="Bank account"
              subtitle={bankSubtitle}
              rightLabel={bankLabel}
              rightLabelColor={bankColor}
              onPress={() => router.push('/(nonprofit)/org/bank' as any)}
            />
            <OrgMenuRow
              icon="receipt-outline"
              iconBg={Colors.warningBg}
              iconColor={Colors.warning}
              title="Payout history"
              subtitle="All past disbursements"
              isLast
              onPress={() => router.push('/(nonprofit)/org/payouts' as any)}
            />
          </OrgSection>

          {/* Notifications */}
          <OrgSection label="Notifications">
            <OrgToggleRow
              icon="ticket-outline"
              iconBg={PURPLE_BG}
              iconColor={PURPLE}
              title="Ticket purchases"
              subtitle="Alerts when tickets sell"
              value={notifPrefs.ticket_purchases}
              onToggle={v => handleNotifToggle('ticket_purchases', v)}
            />
            <OrgToggleRow
              icon="trophy-outline"
              iconBg={Colors.primaryBg}
              iconColor={Colors.primaryDark}
              title="Draw reminders"
              subtitle="Before scheduled draws"
              value={notifPrefs.draw_reminders}
              onToggle={v => handleNotifToggle('draw_reminders', v)}
            />
            <OrgToggleRow
              icon="people-outline"
              iconBg={PURPLE_BG}
              iconColor={PURPLE}
              title="New followers"
              subtitle="When someone follows your org"
              value={notifPrefs.new_followers}
              onToggle={v => handleNotifToggle('new_followers', v)}
            />
            <OrgToggleRow
              icon="trending-up-outline"
              iconBg={Colors.primaryBg}
              iconColor={Colors.primaryDark}
              title="Milestone alerts"
              subtitle="Sold out, 50%, 90% milestones"
              value={notifPrefs.milestone_alerts}
              isLast
              onToggle={v => handleNotifToggle('milestone_alerts', v)}
            />
          </OrgSection>

          {/* Team */}
          <OrgSection label="Team">
            <OrgMenuRow
              icon="people-outline"
              iconBg={PURPLE_BG}
              iconColor={PURPLE}
              title="Team members"
              subtitle={teamCount}
              onPress={() => router.push('/(nonprofit)/org/team' as any)}
            />
            <OrgMenuRow
              icon="person-add-outline"
              iconBg={Colors.primaryBg}
              iconColor={Colors.primaryDark}
              title="Invite a team member"
              subtitle="Grant access to manage this org"
              isLast
              onPress={() => router.push('/(nonprofit)/org/invite' as any)}
            />
          </OrgSection>

          {/* Account */}
          <OrgSection label="Account">
            <OrgMenuRow
              icon="lock-closed-outline"
              iconBg={PURPLE_BG}
              iconColor={PURPLE}
              title="Password & security"
              onPress={() => router.push('/(nonprofit)/org/security' as any)}
            />
            <OrgMenuRow
              icon="document-text-outline"
              iconBg={Colors.borderMuted}
              iconColor={Colors.textSecondary}
              title="Terms & privacy"
              rightIcon="open-outline"
              onPress={() => Linking.openURL('https://rafflegood.com/terms')}
            />
          </OrgSection>
          <OrgModeRow />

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

  hero: {
    backgroundColor: PURPLE,
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.xxl,
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  heroTitle: {
    fontSize: Typography.size.xxl,
    fontFamily: Typography.fontFamily.sansSemiBold,
    color: '#fff',
  },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: 7,
  },
  editBtnText: {
    fontSize: Typography.size.sm,
    fontFamily: Typography.fontFamily.sansSemiBold,
    color: '#fff',
  },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  heroInfo: { flex: 1, gap: 5 },
  heroName: {
    fontSize: Typography.size.xl,
    fontFamily: Typography.fontFamily.sansSemiBold,
    color: '#fff',
  },
  heroBadges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 5,
  },
  einBadge: {
    backgroundColor: 'rgba(255,255,255,0.18)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.full,
  },
  einText: {
    fontSize: Typography.size.xs,
    fontFamily: Typography.fontFamily.sansMedium,
    color: '#fff',
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#9FE1CB',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.full,
  },
  verifiedText: {
    fontSize: Typography.size.xs,
    fontFamily: Typography.fontFamily.sansSemiBold,
    color: '#085041',
  },

  body: {
    backgroundColor: Colors.background,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    marginTop: -20,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.lg,
    gap: Spacing.xl,
  },

  impactRow: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderTopWidth: 0.5,
    borderBottomWidth: 0.5,
    borderColor: Colors.border,
    marginTop: -Spacing.xl,
  },
  impactTile: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.md,
  },
  impactTileBorder: {
    borderRightWidth: 0.5,
    borderRightColor: Colors.borderMuted,
  },
  impactVal: {
    fontSize: Typography.size.lg,
    fontFamily: Typography.fontFamily.sansSemiBold,
    color: Colors.textPrimary,
    marginBottom: 2,
  },
  impactLbl: {
    fontSize: 10,
    fontFamily: Typography.fontFamily.sans,
    color: Colors.textTertiary,
  },
});

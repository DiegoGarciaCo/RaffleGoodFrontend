import React, { useState, useCallback, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, ActivityIndicator, RefreshControl,
  Linking,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import {
  ProfileResponse, NotificationPreferences,
} from '../lib/definitions/profile/Profile';
import { ProfileAvatar } from '../components/profile/ProfileAvatar';
import { ProfileMenuRow } from '../components/profile/ProfileMenuRow';
import { ProfileToggleRow } from '../components/profile/ProfileToggleRow';
import { ProfileSection } from '../components/profile/ProfileSection';
import { Colors, Spacing, Radius, Typography } from '../theme/colors';
import { AuthActionRow } from '../components/profile/AuthActionRow';
import { SwitchToOrgRow } from '@/components/profile/SwitchToOrgRow';
import {
  getProfile, getMyTicketStats, updateUserNotificationPrefs,
  nullStr, nullInt,
} from '../lib/data';

// ─── Adapter: backend getProfile() → the screen's ProfileResponse shape ────────

async function loadProfile(): Promise<ProfileResponse> {
  const [p, ts] = await Promise.all([getProfile(), getMyTicketStats()]);
  const u: any = (p as any).user ?? {};
  const name = String(u.name ?? '').trim();
  const [first, ...rest] = name ? name.split(' ') : [''];
  const prefsRec: Record<string, boolean> = (p as any).notification_preferences?.prefs ?? {};

  return {
    user: {
      id: u.id,
      first_name: first ?? '',
      last_name: rest.join(' '),
      email: u.email ?? '',
      phone: null,
      avatar_url: null,
      member_since: u.created_at ?? new Date().toISOString(),
      role: 'participant',
    },
    payment_methods: ((p as any).payment_methods ?? []).map((m: any) => ({
      id: m.id,
      brand: nullStr(m.brand) ?? '',
      last4: nullStr(m.last4) ?? '',
      exp_month: nullInt(m.exp_month) ?? 0,
      exp_year: nullInt(m.exp_year) ?? 0,
      is_default: !!m.is_default,
    })),
    shipping_addresses: ((p as any).shipping_addresses ?? []).map((a: any) => ({
      id: a.id,
      line1: a.line1,
      line2: nullStr(a.line2),
      city: a.city,
      state: a.state,
      zip: a.zip,
      country: a.country,
      is_default: !!a.is_default,
    })),
    notification_prefs: {
      draw_results: prefsRec.draw_results ?? true,
      draw_reminders: prefsRec.draw_reminders ?? true,
      new_raffles_from_following: prefsRec.new_raffles_from_following ?? false,
      promotions: prefsRec.promotions ?? false,
    },
    stats: {
      total_tickets_purchased: ts.total_tickets_purchased ?? 0,
      total_raffles_entered: ts.total_raffles_entered ?? 0,
      total_spent: Number(ts.total_spent ?? '0') || 0,
      total_wins: ts.total_wins ?? 0,
    },
  };
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function memberSinceYear(iso: string): string {
  return new Date(iso).getFullYear().toString();
}
function formatCardBrand(brand: string): string {
  return brand.charAt(0).toUpperCase() + brand.slice(1);
}
function formatAddress(profile: ProfileResponse): string {
  const a = profile.shipping_addresses.find(x => x.is_default);
  if (!a) return 'Not set';
  return `${a.city}, ${a.state}`;
}

// ─── Screen ───────────────────────────────────────────────────────────────────

export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [profile, setProfile] = useState<ProfileResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [notifPrefs, setNotifPrefs] = useState<NotificationPreferences>({
    draw_results: true,
    draw_reminders: true,
    new_raffles_from_following: false,
    promotions: false,
  });

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const data = await loadProfile();
      setProfile(data);
      setNotifPrefs(data.notification_prefs);
    } catch {
      setProfile(null);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleNotifToggle = async (
    key: keyof NotificationPreferences,
    value: boolean,
  ) => {
    const prev = notifPrefs;
    const updated = { ...notifPrefs, [key]: value };
    setNotifPrefs(updated);
    try {
      await updateUserNotificationPrefs(updated as unknown as Record<string, boolean>);
    } catch {
      setNotifPrefs(prev); // revert on failure
    }
  };

  if (loading) {
    return (
      <View style={[styles.centered, { paddingTop: insets.top }]}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (!profile) return null;

  const { user, stats, payment_methods } = profile;
  const defaultCard = payment_methods.find(p => p.is_default);
  const cardLabel = defaultCard
    ? `${formatCardBrand(defaultCard.brand)} ···${defaultCard.last4}`
    : 'Add card';
  const memberYear = memberSinceYear(user.member_since);
  const addressLabel = formatAddress(profile);

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => { setRefreshing(true); load(true); }}
            tintColor={Colors.primary}
          />
        }
      >
        {/* ── Hero ── */}
        <View style={styles.hero}>
          <ProfileAvatar
            firstName={user.first_name}
            lastName={user.last_name}
            avatarUrl={user.avatar_url}
            size={68}
          />

          <View style={styles.heroInfo}>
            <Text style={styles.heroName}>{user.first_name} {user.last_name}</Text>
            <Text style={styles.heroEmail}>{user.email}</Text>

            <View style={styles.heroBadges}>
              <View style={styles.badge}>
                <Ionicons name="calendar-outline" size={11} color={Colors.primaryDark} />
                <Text style={styles.badgeText}>Member since {memberYear}</Text>
              </View>
              {stats.total_wins > 0 && (
                <View style={[styles.badge, styles.badgeWin]}>
                  <Ionicons name="trophy-outline" size={11} color={Colors.warning} />
                  <Text style={[styles.badgeText, styles.badgeWinText]}>
                    {stats.total_wins} win{stats.total_wins !== 1 ? 's' : ''}
                  </Text>
                </View>
              )}
            </View>
          </View>

          <TouchableOpacity style={styles.editBtn} onPress={() => router.push('/profile/edit' as any)} activeOpacity={0.75}>
            <Text style={styles.editBtnText}>Edit</Text>
          </TouchableOpacity>
        </View>

        {/* ── Stats bar ── */}
        <View style={styles.statsBar}>
          {[
            { value: stats.total_tickets_purchased.toLocaleString(), label: 'Tickets\nbought' },
            { value: stats.total_raffles_entered.toLocaleString(), label: 'Raffles\nentered' },
            { value: `$${stats.total_spent % 1 === 0 ? stats.total_spent : stats.total_spent.toFixed(2)}`, label: 'Total\nspent' },
            { value: stats.total_wins.toLocaleString(), label: 'Times\nwon' },
          ].map((s, i, arr) => (
            <View key={s.label} style={[styles.statCell, i < arr.length - 1 && styles.statCellBorder]}>
              <Text style={styles.statValue}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* ── Account ── */}
        <ProfileSection label="Account">
          <ProfileMenuRow icon="person-outline" iconBg={Colors.primaryBg} iconColor={Colors.primaryDark} title="Personal info" subtitle="Name, email, phone" onPress={() => router.push('/profile/personal-info' as any)} />
          <ProfileMenuRow icon="lock-closed-outline" iconBg={Colors.infoBg} iconColor={Colors.info} title="Password & security" subtitle="Change password, 2FA" onPress={() => router.push('/profile/security' as any)} />
          <ProfileMenuRow icon="card-outline" iconBg={Colors.warningBg} iconColor={Colors.warning} title="Payment methods" subtitle="Cards, billing history" rightLabel={cardLabel} onPress={() => router.push('/profile/payment-methods' as any)} />
          <ProfileMenuRow icon="location-outline" iconBg={Colors.primaryBg} iconColor={Colors.primaryDark} title="Prize delivery" subtitle="Shipping address for wins" rightLabel={addressLabel} isLast onPress={() => router.push('/profile/shipping-address' as any)} />
        </ProfileSection>

        {/* ── Notifications ── */}
        <ProfileSection label="Notifications">
          <ProfileToggleRow icon="trophy-outline" iconBg={Colors.primaryBg} iconColor={Colors.primaryDark} title="Draw results" subtitle="Win/loss notifications" value={notifPrefs.draw_results} onToggle={v => handleNotifToggle('draw_results', v)} />
          <ProfileToggleRow icon="time-outline" iconBg={Colors.warningBg} iconColor={Colors.warning} title="Draw reminders" subtitle="Alert before raffle closes" value={notifPrefs.draw_reminders} onToggle={v => handleNotifToggle('draw_reminders', v)} />
          <ProfileToggleRow icon="notifications-outline" iconBg={Colors.infoBg} iconColor={Colors.info} title="New raffles" subtitle="From orgs you follow" value={notifPrefs.new_raffles_from_following} onToggle={v => handleNotifToggle('new_raffles_from_following', v)} />
          <ProfileToggleRow icon="pricetag-outline" iconBg="#EEEDFE" iconColor="#534AB7" title="Promotions" subtitle="Deals and featured raffles" value={notifPrefs.promotions} isLast onToggle={v => handleNotifToggle('promotions', v)} />
        </ProfileSection>

        {/* ── Support ── */}
        <ProfileSection label="Support">
          <ProfileMenuRow icon="help-circle-outline" iconBg={Colors.infoBg} iconColor={Colors.info} title="Help center" subtitle="FAQs and guides" rightIcon="open-outline" onPress={() => Linking.openURL('https://help.rafflegood.com')} />
          <ProfileMenuRow icon="chatbubble-outline" iconBg={Colors.primaryBg} iconColor={Colors.primaryDark} title="Contact us" subtitle="Report an issue" onPress={() => router.push('/profile/contact' as any)} />
          <ProfileMenuRow icon="document-text-outline" iconBg={Colors.borderMuted} iconColor={Colors.textSecondary} title="Terms & privacy" rightIcon="open-outline" isLast onPress={() => Linking.openURL('https://rafflegood.com/terms')} />
        </ProfileSection>

        {/* ── Switch to organizer (members only) + sign out ── */}
        <SwitchToOrgRow />
        <AuthActionRow />

        <Text style={styles.version}>RaffleGood v1.0.0</Text>
      </ScrollView>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.background },
  scrollContent: { paddingBottom: 48 },
  hero: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.md,
    backgroundColor: Colors.surface, paddingHorizontal: Spacing.xl, paddingVertical: Spacing.lg,
    borderBottomWidth: 0.5, borderBottomColor: Colors.border,
  },
  heroInfo: { flex: 1, gap: 3 },
  heroName: { fontSize: Typography.size.xl, fontFamily: Typography.fontFamily.sansSemiBold, color: Colors.textPrimary },
  heroEmail: { fontSize: Typography.size.sm, fontFamily: Typography.fontFamily.sans, color: Colors.textTertiary },
  heroBadges: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs, marginTop: 4 },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: Colors.primaryBg, paddingHorizontal: 8, paddingVertical: 3, borderRadius: Radius.full },
  badgeText: { fontSize: Typography.size.xs, fontFamily: Typography.fontFamily.sansMedium, color: Colors.primaryDark },
  badgeWin: { backgroundColor: Colors.warningBg },
  badgeWinText: { color: Colors.warning },
  editBtn: { borderWidth: 0.5, borderColor: Colors.primary, borderRadius: Radius.full, paddingHorizontal: Spacing.md, paddingVertical: 6, flexShrink: 0 },
  editBtnText: { fontSize: Typography.size.sm, fontFamily: Typography.fontFamily.sansSemiBold, color: Colors.primary },
  statsBar: { flexDirection: 'row', backgroundColor: Colors.surface, borderBottomWidth: 0.5, borderBottomColor: Colors.border },
  statCell: { flex: 1, alignItems: 'center', paddingVertical: Spacing.md, paddingHorizontal: Spacing.xs },
  statCellBorder: { borderRightWidth: 0.5, borderRightColor: Colors.borderMuted },
  statValue: { fontSize: Typography.size.lg, fontFamily: Typography.fontFamily.sansSemiBold, color: Colors.textPrimary, marginBottom: 2 },
  statLabel: { fontSize: 9, fontFamily: Typography.fontFamily.sans, color: Colors.textTertiary, textAlign: 'center', lineHeight: 13 },
  version: { textAlign: 'center', fontSize: Typography.size.xs, fontFamily: Typography.fontFamily.sans, color: Colors.textTertiary, marginTop: Spacing.md, paddingBottom: Spacing.sm },
});

import React, { useState, useCallback, useEffect } from 'react';
import {
    View, Text, ScrollView, TouchableOpacity,
    StyleSheet, ActivityIndicator, RefreshControl,
    Alert, Linking,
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

// ─── Mock data ────────────────────────────────────────────────────────────────
// TODO: replace with GET /users/me/profile

async function fetchProfile(): Promise<ProfileResponse> {
    await new Promise(r => setTimeout(r, 500));
    return {
        user: {
            id: 'user-001',
            first_name: 'Jamie',
            last_name: 'Davidson',
            email: 'jamie@email.com',
            phone: '+1 (415) 555-0198',
            avatar_url: null,
            member_since: '2025-03-01T00:00:00Z',
            role: 'participant',
        },
        payment_methods: [
            {
                id: 'pm-001',
                brand: 'visa',
                last4: '4242',
                exp_month: 12,
                exp_year: 2027,
                is_default: true,
            },
        ],
        shipping_addresses: [
            {
                id: 'addr-001',
                line1: '123 Main St',
                line2: 'Apt 4B',
                city: 'San Francisco',
                state: 'CA',
                zip: '94102',
                country: 'US',
                is_default: true,
            },
        ],
        notification_prefs: {
            draw_results: true,
            draw_reminders: true,
            new_raffles_from_following: false,
            promotions: false,
        },
        stats: {
            total_tickets_purchased: 17,
            total_raffles_entered: 8,
            total_spent: 86,
            total_wins: 2,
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
            const data = await fetchProfile();
            setProfile(data);
            setNotifPrefs(data.notification_prefs);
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
        const updated = { ...notifPrefs, [key]: value };
        setNotifPrefs(updated);
        // TODO: PATCH /users/me/notification-preferences
    };

    const handleSignOut = () => {
        Alert.alert(
            'Sign out',
            'Are you sure you want to sign out?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Sign out',
                    style: 'destructive',
                    onPress: () => {
                        // TODO: call authClient.signOut() then redirect
                        router.replace('/auth/login' as any);
                    },
                },
            ],
        );
    };

    // ── Loading ──────────────────────────────────────────────────────────────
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
                        <Text style={styles.heroName}>
                            {user.first_name} {user.last_name}
                        </Text>
                        <Text style={styles.heroEmail}>{user.email}</Text>

                        <View style={styles.heroBadges}>
                            <View style={styles.badge}>
                                <Ionicons name="calendar-outline" size={11} color={Colors.primaryDark} />
                                <Text style={styles.badgeText}>
                                    Member since {memberYear}
                                </Text>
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

                    <TouchableOpacity
                        style={styles.editBtn}
                        onPress={() => router.push('/profile/edit' as any)}
                        activeOpacity={0.75}
                    >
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
                        <View
                            key={s.label}
                            style={[styles.statCell, i < arr.length - 1 && styles.statCellBorder]}
                        >
                            <Text style={styles.statValue}>{s.value}</Text>
                            <Text style={styles.statLabel}>{s.label}</Text>
                        </View>
                    ))}
                </View>

                {/* ── Account ── */}
                <ProfileSection label="Account">
                    <ProfileMenuRow
                        icon="person-outline"
                        iconBg={Colors.primaryBg}
                        iconColor={Colors.primaryDark}
                        title="Personal info"
                        subtitle="Name, email, phone"
                        onPress={() => router.push('/profile/personal-info' as any)}
                    />
                    <ProfileMenuRow
                        icon="lock-closed-outline"
                        iconBg={Colors.infoBg}
                        iconColor={Colors.info}
                        title="Password & security"
                        subtitle="Change password, 2FA"
                        onPress={() => router.push('/profile/security' as any)}
                    />
                    <ProfileMenuRow
                        icon="card-outline"
                        iconBg={Colors.warningBg}
                        iconColor={Colors.warning}
                        title="Payment methods"
                        subtitle="Cards, billing history"
                        rightLabel={cardLabel}
                        onPress={() => router.push('/profile/payment-methods' as any)}
                    />
                    <ProfileMenuRow
                        icon="location-outline"
                        iconBg={Colors.primaryBg}
                        iconColor={Colors.primaryDark}
                        title="Prize delivery"
                        subtitle="Shipping address for wins"
                        rightLabel={addressLabel}
                        isLast
                        onPress={() => router.push('/profile/shipping-address' as any)}
                    />
                </ProfileSection>

                {/* ── Notifications ── */}
                <ProfileSection label="Notifications">
                    <ProfileToggleRow
                        icon="trophy-outline"
                        iconBg={Colors.primaryBg}
                        iconColor={Colors.primaryDark}
                        title="Draw results"
                        subtitle="Win/loss notifications"
                        value={notifPrefs.draw_results}
                        onToggle={v => handleNotifToggle('draw_results', v)}
                    />
                    <ProfileToggleRow
                        icon="time-outline"
                        iconBg={Colors.warningBg}
                        iconColor={Colors.warning}
                        title="Draw reminders"
                        subtitle="Alert before raffle closes"
                        value={notifPrefs.draw_reminders}
                        onToggle={v => handleNotifToggle('draw_reminders', v)}
                    />
                    <ProfileToggleRow
                        icon="notifications-outline"
                        iconBg={Colors.infoBg}
                        iconColor={Colors.info}
                        title="New raffles"
                        subtitle="From orgs you follow"
                        value={notifPrefs.new_raffles_from_following}
                        onToggle={v => handleNotifToggle('new_raffles_from_following', v)}
                    />
                    <ProfileToggleRow
                        icon="pricetag-outline"
                        iconBg="#EEEDFE"
                        iconColor="#534AB7"
                        title="Promotions"
                        subtitle="Deals and featured raffles"
                        value={notifPrefs.promotions}
                        isLast
                        onToggle={v => handleNotifToggle('promotions', v)}
                    />
                </ProfileSection>

                {/* ── Support ── */}
                <ProfileSection label="Support">
                    <ProfileMenuRow
                        icon="help-circle-outline"
                        iconBg={Colors.infoBg}
                        iconColor={Colors.info}
                        title="Help center"
                        subtitle="FAQs and guides"
                        rightIcon="open-outline"
                        onPress={() => Linking.openURL('https://help.rafflegood.com')}
                    />
                    <ProfileMenuRow
                        icon="chatbubble-outline"
                        iconBg={Colors.primaryBg}
                        iconColor={Colors.primaryDark}
                        title="Contact us"
                        subtitle="Report an issue"
                        onPress={() => router.push('/profile/contact' as any)}
                    />
                    <ProfileMenuRow
                        icon="document-text-outline"
                        iconBg={Colors.borderMuted}
                        iconColor={Colors.textSecondary}
                        title="Terms & privacy"
                        rightIcon="open-outline"
                        isLast
                        onPress={() => Linking.openURL('https://rafflegood.com/terms')}
                    />
                </ProfileSection>

                {/* ── Sign out ── */}
                <TouchableOpacity
                    style={styles.signOutBtn}
                    onPress={handleSignOut}
                    activeOpacity={0.75}
                >
                    <Ionicons name="log-out-outline" size={18} color={Colors.danger} />
                    <Text style={styles.signOutText}>Sign out</Text>
                </TouchableOpacity>

                {/* Version */}
                <Text style={styles.version}>RaffleGood v1.0.0</Text>
            </ScrollView>
        </View>
    );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    centered: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: Colors.background,
    },
    scrollContent: {
        paddingBottom: 48,
    },

    // Hero
    hero: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.md,
        backgroundColor: Colors.surface,
        paddingHorizontal: Spacing.xl,
        paddingVertical: Spacing.lg,
        borderBottomWidth: 0.5,
        borderBottomColor: Colors.border,
    },
    heroInfo: {
        flex: 1,
        gap: 3,
    },
    heroName: {
        fontSize: Typography.size.xl,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textPrimary,
    },
    heroEmail: {
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textTertiary,
    },
    heroBadges: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: Spacing.xs,
        marginTop: 4,
    },
    badge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 3,
        backgroundColor: Colors.primaryBg,
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: Radius.full,
    },
    badgeText: {
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sansMedium,
        color: Colors.primaryDark,
    },
    badgeWin: {
        backgroundColor: Colors.warningBg,
    },
    badgeWinText: {
        color: Colors.warning,
    },
    editBtn: {
        borderWidth: 0.5,
        borderColor: Colors.primary,
        borderRadius: Radius.full,
        paddingHorizontal: Spacing.md,
        paddingVertical: 6,
        flexShrink: 0,
    },
    editBtnText: {
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.primary,
    },

    // Stats bar
    statsBar: {
        flexDirection: 'row',
        backgroundColor: Colors.surface,
        borderBottomWidth: 0.5,
        borderBottomColor: Colors.border,
    },
    statCell: {
        flex: 1,
        alignItems: 'center',
        paddingVertical: Spacing.md,
        paddingHorizontal: Spacing.xs,
    },
    statCellBorder: {
        borderRightWidth: 0.5,
        borderRightColor: Colors.borderMuted,
    },
    statValue: {
        fontSize: Typography.size.lg,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textPrimary,
        marginBottom: 2,
    },
    statLabel: {
        fontSize: 9,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textTertiary,
        textAlign: 'center',
        lineHeight: 13,
    },

    // Sign out
    signOutBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: Spacing.sm,
        marginHorizontal: Spacing.xl,
        marginTop: Spacing.xl,
        paddingVertical: Spacing.md,
        borderRadius: Radius.lg,
        borderWidth: 0.5,
        borderColor: Colors.dangerBg,
        backgroundColor: Colors.surface,
    },
    signOutText: {
        fontSize: Typography.size.base,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.danger,
    },

    // Version
    version: {
        textAlign: 'center',
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textTertiary,
        marginTop: Spacing.md,
        paddingBottom: Spacing.sm,
    },
});

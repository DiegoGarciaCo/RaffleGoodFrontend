import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { DashboardThisMonth } from '../../lib/definitions/nonprofit/Dashboard';
import { formatRaised, timeGreeting } from '../../utils/dashboardHelpers';
import { Spacing, Radius, Typography } from '../../theme/colors';

const PURPLE = '#534AB7';
const PURPLE_DARK = '#3C3489';

interface DashboardHeroProps {
    orgName: string;
    thisMonth: DashboardThisMonth;
    onNotifPress: () => void;
}

export const DashboardHero: React.FC<DashboardHeroProps> = ({
    orgName, thisMonth, onNotifPress,
}) => {
    const trending = thisMonth.raised_trend_pct >= 0;

    return (
        <View style={styles.hero}>
            {/* Top row */}
            <View style={styles.topRow}>
                <View>
                    <Text style={styles.greeting}>{timeGreeting()} 👋</Text>
                    <Text style={styles.orgName} numberOfLines={1}>{orgName}</Text>
                </View>
                <TouchableOpacity
                    style={styles.notifBtn}
                    onPress={onNotifPress}
                    activeOpacity={0.75}
                    accessibilityLabel="Notifications"
                >
                    <Ionicons name="notifications-outline" size={20} color="#fff" />
                </TouchableOpacity>
            </View>

            {/* Stat tiles */}
            <View style={styles.statsRow}>
                <View style={styles.statTile}>
                    <Text style={styles.statValue}>{formatRaised(thisMonth.raised)}</Text>
                    <Text style={styles.statLabel}>Raised this month</Text>
                    <View style={styles.trendRow}>
                        <Ionicons
                            name={trending ? 'trending-up' : 'trending-down'}
                            size={11}
                            color="#9FE1CB"
                        />
                        <Text style={styles.trendText}>
                            {trending ? '+' : ''}{thisMonth.raised_trend_pct}% vs last month
                        </Text>
                    </View>
                </View>

                <View style={styles.statTile}>
                    <Text style={styles.statValue}>{thisMonth.tickets_today.toLocaleString()}</Text>
                    <Text style={styles.statLabel}>Tickets sold today</Text>
                    <View style={styles.trendRow}>
                        <Ionicons name="pulse" size={11} color="#9FE1CB" />
                        <Text style={styles.trendText}>
                            +{thisMonth.tickets_last_hour} in last hour
                        </Text>
                    </View>
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    hero: {
        backgroundColor: PURPLE,
        paddingHorizontal: Spacing.xl,
        paddingTop: Spacing.md,
        paddingBottom: Spacing.xxl,
    },
    topRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: Spacing.lg,
    },
    greeting: {
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sans,
        color: 'rgba(255,255,255,0.7)',
        marginBottom: 2,
    },
    orgName: {
        fontSize: Typography.size.xl,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: '#fff',
    },
    notifBtn: {
        width: 34, height: 34,
        borderRadius: Radius.full,
        backgroundColor: 'rgba(255,255,255,0.15)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    statsRow: {
        flexDirection: 'row',
        gap: Spacing.sm,
    },
    statTile: {
        flex: 1,
        backgroundColor: 'rgba(255,255,255,0.12)',
        borderRadius: Radius.lg,
        padding: Spacing.md,
    },
    statValue: {
        fontSize: 22,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: '#fff',
        marginBottom: 2,
    },
    statLabel: {
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sans,
        color: 'rgba(255,255,255,0.65)',
        marginBottom: 5,
    },
    trendRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 3,
    },
    trendText: {
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sansMedium,
        color: '#9FE1CB',
    },
});

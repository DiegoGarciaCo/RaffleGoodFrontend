import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Colors, Spacing, Radius, Typography } from '../../theme/colors';

export type ExploreTab = 'raffles' | 'orgs';

interface ExploreToggleProps {
    active: ExploreTab;
    onSelect: (tab: ExploreTab) => void;
    raffleCount?: number;
    orgCount?: number;
}

export const ExploreToggle: React.FC<ExploreToggleProps> = ({
    active,
    onSelect,
    raffleCount,
    orgCount,
}) => {
    const tabs: { id: ExploreTab; label: string; count?: number }[] = [
        { id: 'raffles', label: 'Raffles', count: raffleCount },
        { id: 'orgs', label: 'Organizations', count: orgCount },
    ];

    return (
        <View style={styles.wrap}>
            {tabs.map((tab) => {
                const isActive = tab.id === active;
                return (
                    <TouchableOpacity
                        key={tab.id}
                        style={[styles.tab, isActive && styles.tabActive]}
                        onPress={() => onSelect(tab.id)}
                        activeOpacity={0.75}
                        accessibilityRole="tab"
                        accessibilityState={{ selected: isActive }}
                    >
                        <Text style={[styles.label, isActive && styles.labelActive]}>
                            {tab.label}
                        </Text>
                        {tab.count !== undefined && (
                            <View style={[styles.badge, isActive && styles.badgeActive]}>
                                <Text style={[styles.badgeText, isActive && styles.badgeTextActive]}>
                                    {tab.count > 999 ? '999+' : tab.count}
                                </Text>
                            </View>
                        )}
                    </TouchableOpacity>
                );
            })}
        </View>
    );
};

const styles = StyleSheet.create({
    wrap: {
        flexDirection: 'row',
        backgroundColor: Colors.background,
        borderRadius: Radius.md,
        padding: 3,
        marginHorizontal: Spacing.xl,
        marginBottom: Spacing.md,
    },
    tab: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 5,
        paddingVertical: 7,
        borderRadius: Radius.sm,
    },
    tabActive: {
        backgroundColor: Colors.surface,
        borderWidth: 0.5,
        borderColor: Colors.border,
    },
    label: {
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sansMedium,
        color: Colors.textTertiary,
    },
    labelActive: {
        color: Colors.textPrimary,
        fontFamily: Typography.fontFamily.sansSemiBold,
    },
    badge: {
        backgroundColor: Colors.borderMuted,
        borderRadius: Radius.full,
        paddingHorizontal: 6,
        paddingVertical: 1,
    },
    badgeActive: { backgroundColor: Colors.primaryBg },
    badgeText: {
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textTertiary,
    },
    badgeTextActive: { color: Colors.primaryDark },
});

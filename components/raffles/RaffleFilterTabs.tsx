import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { RaffleFilterTab } from '../../lib/definitions/nonprofit/ManagedRaffle';
import { Colors, Typography, Spacing } from '../../theme/colors';

const PURPLE = '#534AB7';

const TABS: { id: RaffleFilterTab; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'active', label: 'Active' },
    { id: 'drafts', label: 'Drafts' },
    { id: 'drawing', label: 'Drawing' },
    { id: 'completed', label: 'Completed' },
];

interface RaffleFilterTabsProps {
    active: RaffleFilterTab;
    onSelect: (tab: RaffleFilterTab) => void;
    drawingCount?: number;
}

export const RaffleFilterTabs: React.FC<RaffleFilterTabsProps> = ({
    active, onSelect, drawingCount = 0,
}) => (
    <View style={styles.wrap}>
        <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.row}
        >
            {TABS.map(tab => {
                const isActive = tab.id === active;
                const showDot = tab.id === 'drawing' && drawingCount > 0;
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
                        {showDot && <View style={styles.liveIndicator} />}
                    </TouchableOpacity>
                );
            })}
        </ScrollView>
    </View>
);

const styles = StyleSheet.create({
    wrap: {
        backgroundColor: Colors.surface,
        borderBottomWidth: 0.5,
        borderBottomColor: Colors.border,
    },
    row: {
        paddingHorizontal: Spacing.xl,
        flexDirection: 'row',
        gap: 4,
    },
    tab: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: Spacing.sm,
        paddingVertical: Spacing.md,
        borderBottomWidth: 2,
        borderBottomColor: 'transparent',
    },
    tabActive: {
        borderBottomColor: PURPLE,
    },
    label: {
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sansMedium,
        color: Colors.textTertiary,
    },
    labelActive: {
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: PURPLE,
    },
    liveIndicator: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: '#E24B4A',
    },
});

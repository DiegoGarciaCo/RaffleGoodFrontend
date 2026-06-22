import React, { useState } from 'react';
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
} from 'react-native';
import { Colors, Spacing, Radius, Typography } from '../../theme/colors';

export interface Category {
    id: string;
    label: string;
    emoji: string;
}

export const DEFAULT_CATEGORIES: Category[] = [
    { id: 'all', label: 'All', emoji: '' },
    { id: 'environment', label: 'Environment', emoji: '🌿' },
    { id: 'health', label: 'Health', emoji: '🏥' },
    { id: 'education', label: 'Education', emoji: '📚' },
    { id: 'animals', label: 'Animals', emoji: '🐾' },
    { id: 'community', label: 'Community', emoji: '🏘️' },
    { id: 'arts', label: 'Arts', emoji: '🎨' },
];

interface CategoryFilterProps {
    categories?: Category[];
    selectedId?: string;
    onSelect?: (id: string) => void;
}

export const CategoryFilter: React.FC<CategoryFilterProps> = ({
    categories = DEFAULT_CATEGORIES,
    selectedId,
    onSelect,
}) => {
    const [active, setActive] = useState(selectedId ?? 'all');

    const handlePress = (id: string) => {
        setActive(id);
        onSelect?.(id);
    };

    return (
        <View style={styles.wrapper}>
            <View style={styles.header}>
                <Text style={styles.sectionTitle}>Browse by cause</Text>
            </View>
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                {categories.map((cat) => {
                    const isActive = cat.id === active;
                    return (
                        <TouchableOpacity
                            key={cat.id}
                            style={[styles.pill, isActive && styles.pillActive]}
                            onPress={() => handlePress(cat.id)}
                            activeOpacity={0.75}
                            accessibilityRole="button"
                            accessibilityState={{ selected: isActive }}
                            accessibilityLabel={`Filter by ${cat.label}`}
                        >
                            {cat.emoji ? (
                                <Text style={styles.emoji}>{cat.emoji}</Text>
                            ) : null}
                            <Text style={[styles.pillLabel, isActive && styles.pillLabelActive]}>
                                {cat.label}
                            </Text>
                        </TouchableOpacity>
                    );
                })}
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    wrapper: {
        marginBottom: Spacing.md,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: Spacing.xl,
        marginBottom: Spacing.md,
    },
    sectionTitle: {
        fontSize: Typography.size.base,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textPrimary,
        letterSpacing: -0.1,
    },
    scrollContent: {
        paddingHorizontal: Spacing.xl,
        gap: Spacing.sm,
    },
    pill: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: Spacing.md,
        paddingVertical: 7,
        borderRadius: Radius.full,
        borderWidth: 0.5,
        borderColor: Colors.border,
        backgroundColor: Colors.surface,
        gap: 4,
    },
    pillActive: {
        backgroundColor: Colors.primary,
        borderColor: Colors.primary,
    },
    emoji: {
        fontSize: 12,
    },
    pillLabel: {
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sansMedium,
        color: Colors.textSecondary,
    },
    pillLabelActive: {
        color: Colors.white,
    },
});

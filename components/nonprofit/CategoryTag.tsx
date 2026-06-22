import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { getCategoryMeta } from '../../utils/nonprofitHelpers';
import { Radius, Typography } from '../../theme/colors';

interface CategoryTagProps {
    category: string;
    size?: 'sm' | 'md';
}

export const CategoryTag: React.FC<CategoryTagProps> = ({ category, size = 'sm' }) => {
    const meta = getCategoryMeta(category);
    const fontSize = size === 'sm' ? Typography.size.xs : Typography.size.sm;

    return (
        <View style={[styles.tag, { backgroundColor: meta.bg }]}>
            <Text style={[styles.label, { color: meta.text, fontSize }]}>
                {meta.emoji} {meta.label}
            </Text>
        </View>
    );
};

const styles = StyleSheet.create({
    tag: {
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: Radius.full,
    },
    label: {
        fontFamily: Typography.fontFamily.sansMedium,
    },
});

import React from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Radius, Typography } from '../../theme/colors';

interface SearchBarProps {
    placeholder?: string;
    onPress?: () => void;
}

/**
 * Tappable search bar — navigates to the full search screen on press.
 * Uses TouchableOpacity rather than a live TextInput so the home screen
 * stays a scroll-only view; actual search input lives on SearchScreen.
 */
export const SearchBar: React.FC<SearchBarProps> = ({
    placeholder = 'Search causes, organizations…',
    onPress,
}) => {
    return (
        <TouchableOpacity
            style={styles.container}
            onPress={onPress}
            activeOpacity={0.75}
            accessibilityRole="search"
            accessibilityLabel="Search raffles"
        >
            <Ionicons name="search-outline" size={18} color={Colors.textTertiary} />
            <Text style={styles.placeholder}>{placeholder}</Text>
            <View style={styles.filterIcon}>
                <Ionicons name="options-outline" size={16} color={Colors.textSecondary} />
            </View>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.background,
        borderWidth: 0.5,
        borderColor: Colors.border,
        borderRadius: Radius.lg,
        paddingVertical: Spacing.md,
        paddingLeft: Spacing.md,
        paddingRight: Spacing.sm,
        marginHorizontal: Spacing.xl,
        marginVertical: Spacing.md,
        gap: Spacing.sm,
    },
    placeholder: {
        flex: 1,
        fontSize: Typography.size.base,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textTertiary,
    },
    filterIcon: {
        width: 32,
        height: 32,
        borderRadius: Radius.sm,
        backgroundColor: Colors.surface,
        borderWidth: 0.5,
        borderColor: Colors.border,
        alignItems: 'center',
        justifyContent: 'center',
    },
});

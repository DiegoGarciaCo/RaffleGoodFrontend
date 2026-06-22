import React, { useState, useRef } from 'react';
import {
    View, TextInput, TouchableOpacity, StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Radius, Typography } from '../../theme/colors';

interface ExploreSearchBarProps {
    placeholder?: string;
    onChangeText: (text: string) => void;
    onFilterPress?: () => void;
}

export const ExploreSearchBar: React.FC<ExploreSearchBarProps> = ({
    placeholder = 'Search…',
    onChangeText,
    onFilterPress,
}) => {
    const [value, setValue] = useState('');
    const inputRef = useRef<TextInput>(null);

    const handleChange = (text: string) => {
        setValue(text);
        onChangeText(text);
    };

    const handleClear = () => {
        setValue('');
        onChangeText('');
        inputRef.current?.focus();
    };

    return (
        <View style={styles.row}>
            <View style={styles.inputWrap}>
                <Ionicons name="search-outline" size={17} color={Colors.textTertiary} style={styles.searchIcon} />
                <TextInput
                    ref={inputRef}
                    style={styles.input}
                    placeholder={placeholder}
                    placeholderTextColor={Colors.textTertiary}
                    value={value}
                    onChangeText={handleChange}
                    returnKeyType="search"
                    autoCorrect={false}
                    autoCapitalize="none"
                />
                {value.length > 0 && (
                    <TouchableOpacity onPress={handleClear} style={styles.clearBtn} accessibilityLabel="Clear search">
                        <Ionicons name="close-circle" size={16} color={Colors.textTertiary} />
                    </TouchableOpacity>
                )}
            </View>
            <TouchableOpacity
                style={styles.filterBtn}
                onPress={onFilterPress}
                activeOpacity={0.7}
                accessibilityLabel="Filters"
            >
                <Ionicons name="options-outline" size={18} color={Colors.textSecondary} />
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    row: {
        flexDirection: 'row',
        gap: Spacing.sm,
        paddingHorizontal: Spacing.xl,
        paddingVertical: Spacing.md,
    },
    inputWrap: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.background,
        borderWidth: 0.5,
        borderColor: Colors.border,
        borderRadius: Radius.lg,
        paddingHorizontal: Spacing.md,
        height: 40,
    },
    searchIcon: { marginRight: Spacing.sm },
    input: {
        flex: 1,
        fontSize: Typography.size.base,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textPrimary,
        height: 40,
    },
    clearBtn: { padding: 2, marginLeft: 4 },
    filterBtn: {
        width: 40, height: 40,
        backgroundColor: Colors.background,
        borderWidth: 0.5,
        borderColor: Colors.border,
        borderRadius: Radius.lg,
        alignItems: 'center',
        justifyContent: 'center',
    },
});

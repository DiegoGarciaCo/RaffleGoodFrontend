import React, { useState } from 'react';
import {
    View, Text, TouchableOpacity,
    Switch, StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Radius, Typography } from '../../theme/colors';

interface ProfileToggleRowProps {
    icon: keyof typeof Ionicons.glyphMap;
    iconBg: string;
    iconColor: string;
    title: string;
    subtitle?: string;
    value: boolean;
    isLast?: boolean;
    onToggle: (value: boolean) => void;
}

export const ProfileToggleRow: React.FC<ProfileToggleRowProps> = ({
    icon, iconBg, iconColor,
    title, subtitle,
    value, isLast = false,
    onToggle,
}) => {
    const [localValue, setLocalValue] = useState(value);

    const handleToggle = (v: boolean) => {
        setLocalValue(v);
        onToggle(v);
    };

    return (
        <View style={[styles.row, !isLast && styles.rowBorder]}>
            <View style={[styles.iconWrap, { backgroundColor: iconBg }]}>
                <Ionicons name={icon} size={18} color={iconColor} />
            </View>
            <View style={styles.text}>
                <Text style={styles.title}>{title}</Text>
                {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
            </View>
            <Switch
                value={localValue}
                onValueChange={handleToggle}
                trackColor={{ false: Colors.borderMuted, true: Colors.primary }}
                thumbColor={Colors.white}
                ios_backgroundColor={Colors.borderMuted}
                accessibilityLabel={title}
                accessibilityRole="switch"
                accessibilityState={{ checked: localValue }}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: Spacing.xl,
        paddingVertical: Spacing.md,
        backgroundColor: Colors.surface,
        gap: Spacing.md,
    },
    rowBorder: {
        borderBottomWidth: 0.5,
        borderBottomColor: Colors.borderMuted,
    },
    iconWrap: {
        width: 34,
        height: 34,
        borderRadius: Radius.sm,
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
    },
    text: { flex: 1, gap: 1 },
    title: {
        fontSize: Typography.size.base,
        fontFamily: Typography.fontFamily.sansMedium,
        color: Colors.textPrimary,
    },
    subtitle: {
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sans,
        color: Colors.textTertiary,
    },
});

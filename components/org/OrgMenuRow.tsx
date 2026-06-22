import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Radius, Typography } from '../../theme/colors';

interface OrgMenuRowProps {
    icon: keyof typeof Ionicons.glyphMap;
    iconBg: string;
    iconColor: string;
    title: string;
    titleColor?: string;
    subtitle?: string;
    rightLabel?: string;
    rightLabelColor?: string;
    rightIcon?: keyof typeof Ionicons.glyphMap;
    isLast?: boolean;
    onPress?: () => void;
}

export const OrgMenuRow: React.FC<OrgMenuRowProps> = ({
    icon, iconBg, iconColor,
    title, titleColor,
    subtitle,
    rightLabel, rightLabelColor,
    rightIcon = 'chevron-forward',
    isLast = false,
    onPress,
}) => (
    <TouchableOpacity
        style={[styles.row, !isLast && styles.rowBorder]}
        onPress={onPress}
        activeOpacity={onPress ? 0.7 : 1}
        accessibilityRole={onPress ? 'button' : undefined}
        accessibilityLabel={title}
    >
        <View style={[styles.iconWrap, { backgroundColor: iconBg }]}>
            <Ionicons name={icon} size={17} color={iconColor} />
        </View>
        <View style={styles.text}>
            <Text style={[styles.title, titleColor ? { color: titleColor } : undefined]}>
                {title}
            </Text>
            {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
        </View>
        <View style={styles.right}>
            {rightLabel && (
                <Text style={[styles.rightLabel, rightLabelColor ? { color: rightLabelColor } : undefined]}>
                    {rightLabel}
                </Text>
            )}
            {onPress && (
                <Ionicons name={rightIcon} size={14} color={Colors.textTertiary} />
            )}
        </View>
    </TouchableOpacity>
);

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
        width: 34, height: 34,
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
    right: { flexDirection: 'row', alignItems: 'center', gap: 5 },
    rightLabel: {
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textSecondary,
    },
});

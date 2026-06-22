import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { Colors, Spacing, Radius, Typography } from '../../theme/colors';

type BadgeVariant = 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'prize';

interface BadgeProps {
    label: string;
    variant?: BadgeVariant;
    icon?: React.ReactNode;
    style?: ViewStyle;
}

const variantStyles: Record<BadgeVariant, { bg: string; text: string; border: string }> = {
    success: { bg: Colors.successBg, text: Colors.primaryDark, border: Colors.primaryLight },
    warning: { bg: Colors.warningBg, text: Colors.warning, border: '#FAC775' },
    danger: { bg: Colors.dangerBg, text: Colors.danger, border: '#F7C1C1' },
    info: { bg: Colors.infoBg, text: Colors.info, border: '#B5D4F4' },
    neutral: { bg: Colors.background, text: Colors.textSecondary, border: Colors.border },
    prize: { bg: 'rgba(255,255,255,0.92)', text: Colors.primaryDark, border: 'transparent' },
};

export const Badge: React.FC<BadgeProps> = ({
    label,
    variant = 'neutral',
    icon,
    style,
}) => {
    const v = variantStyles[variant];
    return (
        <View
            style={[
                styles.badge,
                { backgroundColor: v.bg, borderColor: v.border },
                style,
            ]}
        >
            {icon && <View style={styles.iconWrap}>{icon}</View>}
            <Text style={[styles.label, { color: v.text }]}>{label}</Text>
        </View>
    );
};

const styles = StyleSheet.create({
    badge: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.xs,
        borderRadius: Radius.full,
        borderWidth: 0.5,
    },
    iconWrap: {
        marginRight: Spacing.xs,
    },
    label: {
        fontSize: Typography.size.sm,
        fontFamily: Typography.fontFamily.sansSemiBold,
        letterSpacing: 0.1,
    },
});

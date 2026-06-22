import React, { useState } from 'react';
import { View, Text, Switch, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Radius, Typography } from '../../theme/colors';

const PURPLE = '#534AB7';

interface OrgToggleRowProps {
    icon: keyof typeof Ionicons.glyphMap;
    iconBg: string;
    iconColor: string;
    title: string;
    subtitle?: string;
    value: boolean;
    isLast?: boolean;
    onToggle: (value: boolean) => void;
}

export const OrgToggleRow: React.FC<OrgToggleRowProps> = ({
    icon, iconBg, iconColor,
    title, subtitle,
    value, isLast = false,
    onToggle,
}) => {
    const [local, setLocal] = useState(value);

    const handle = (v: boolean) => {
        setLocal(v);
        onToggle(v);
    };

    return (
        <View style={[styles.row, !isLast && styles.rowBorder]}>
            <View style={[styles.iconWrap, { backgroundColor: iconBg }]}>
                <Ionicons name={icon} size={17} color={iconColor} />
            </View>
            <View style={styles.text}>
                <Text style={styles.title}>{title}</Text>
                {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
            </View>
            <Switch
                value={local}
                onValueChange={handle}
                trackColor={{ false: Colors.borderMuted, true: PURPLE }}
                thumbColor={Colors.white}
                ios_backgroundColor={Colors.borderMuted}
                accessibilityLabel={title}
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
});

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, Spacing, Typography } from '../../theme/colors';

interface OrgSectionProps {
    label: string;
    children: React.ReactNode;
}

export const OrgSection: React.FC<OrgSectionProps> = ({ label, children }) => (
    <View style={styles.section}>
        <Text style={styles.label}>{label}</Text>
        <View style={styles.card}>{children}</View>
    </View>
);

const styles = StyleSheet.create({
    section: { gap: Spacing.sm },
    label: {
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textTertiary,
        textTransform: 'uppercase',
        letterSpacing: 0.6,
        paddingHorizontal: Spacing.xl,
    },
    card: {
        borderTopWidth: 0.5,
        borderBottomWidth: 0.5,
        borderColor: Colors.border,
        overflow: 'hidden',
    },
});

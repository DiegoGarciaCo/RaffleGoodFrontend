import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, Spacing, Typography } from '../../theme/colors';

interface ProfileSectionProps {
    label: string;
    children: React.ReactNode;
}

export const ProfileSection: React.FC<ProfileSectionProps> = ({ label, children }) => (
    <View style={styles.section}>
        <Text style={styles.label}>{label}</Text>
        <View style={styles.card}>
            {children}
        </View>
    </View>
);

const styles = StyleSheet.create({
    section: {
        marginTop: Spacing.lg,
    },
    label: {
        fontSize: Typography.size.xs,
        fontFamily: Typography.fontFamily.sansSemiBold,
        color: Colors.textTertiary,
        textTransform: 'uppercase',
        letterSpacing: 0.6,
        paddingHorizontal: Spacing.xl,
        paddingBottom: Spacing.sm,
    },
    card: {
        borderTopWidth: 0.5,
        borderBottomWidth: 0.5,
        borderColor: Colors.border,
        overflow: 'hidden',
    },
});
